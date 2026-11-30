import crypto from "node:crypto";
import bcrypt from "bcrypt";
import db from "../../../shared/config/db.js";
import mailer from "../../../shared/config/mailer.js";

export async function requestPasswordReset(req, res) {
  const email = String(req.body?.email ?? "").trim();

  if (!email) {
    return res.status(400).json({ message: "Informe um e-mail." });
  }

  try {
    const [users] = await db.query(
      "SELECT id, email FROM users WHERE email = ?",
      [email]
    );

    if (users.length > 0) {
      const user = users[0];
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

      // Um novo pedido invalida os links anteriores desse usuário.
      await db.query(
        "DELETE FROM password_resets WHERE user_id_password_reset = ?",
        [user.id]
      );

      await db.query(
        `INSERT INTO password_resets
          (user_id_password_reset, token_hash, expires_at, created_at)
         VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE), UTC_TIMESTAMP())`,
        [user.id, tokenHash]
      );

      const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173")
        .replace(/\/+$/, "");
      const resetUrl =
        `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;

      try {
        await mailer.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: user.email,
          subject: "Redefinição de senha",
          text: `Acesse este link para redefinir sua senha: ${resetUrl}\nEle expira em 15 minutos.`,
          html: `
            <p>Recebemos um pedido para redefinir sua senha.</p>
            <p><a href="${resetUrl}">Criar uma nova senha</a></p>
            <p>O link expira em 15 minutos.</p>
          `,
        });
      } catch (mailError) {
        console.error("Falha ao enviar e-mail de redefinição:", mailError);
        await db.query(
          "DELETE FROM password_resets WHERE token_hash = ?",
          [tokenHash]
        );
      }
    }

    // A mesma resposta evita revelar se o endereço está cadastrado.
    return res.status(200).json({
      message: "Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha.",
    });
  } catch (error) {
    console.error("Erro ao solicitar redefinição:", error);
    return res.status(500).json({ message: "Não foi possível processar o pedido." });
  }
}

export async function resetPassword(req, res) {
  const token = String(req.body?.token ?? "");
  const password = String(req.body?.password ?? "");

  if (!token || password.length < 8) {
    return res.status(400).json({
      message: "Link inválido ou senha com menos de 8 caracteres.",
    });
  }

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [resets] = await connection.query(
      `SELECT idpassword_resets, user_id_password_reset
       FROM password_resets
       WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP()
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );

    if (resets.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        message: "Link inválido ou expirado. Solicite uma nova redefinição.",
      });
    }

    const userId = resets[0].user_id_password_reset;
    const passwordHash = await bcrypt.hash(password, 10);

    await connection.query(
      "UPDATE users SET password = ? WHERE id = ?",
      [passwordHash, userId]
    );

    await connection.query(
      "DELETE FROM password_resets WHERE user_id_password_reset = ?",
      [userId]
    );

    await connection.commit();

    return res.status(200).json({ message: "Senha redefinida com sucesso." });
  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    console.error("Erro ao redefinir senha:", error);
    return res.status(500).json({
      message: "Não foi possível redefinir a senha. Tente novamente.",
    });
  } finally {
    connection?.release();
  }
}
