import db from "../../../shared/config/db.js";

export const deleteJob = async (req, res) => {
  const { id_vagas } = req.params;
  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [jobs] = await connection.query(
      "SELECT id_vagas FROM vagas WHERE id_vagas = ? AND id_user = ? FOR UPDATE",
      [id_vagas, req.user.id]
    );

    if (jobs.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Vaga nao encontrada" });
    }

    await connection.query(
      `DELETE m FROM mensagem m
       INNER JOIN conversa c ON c.id_conversa = m.id_conversa_mensagem
       WHERE c.id_vaga_conversa = ?`,
      [id_vagas]
    );

    await connection.query(
      "DELETE FROM conversa WHERE id_vaga_conversa = ?",
      [id_vagas]
    );

    await connection.query(
      "DELETE FROM vagas_aplicadas WHERE id_vagas = ?",
      [id_vagas]
    );

    await connection.query(
      "DELETE FROM vagas_requisitos WHERE id_vagas_vagas_requisitos = ?",
      [id_vagas]
    );

    const [result] = await connection.query(
      "DELETE FROM vagas WHERE id_vagas = ? AND id_user = ?",
      [id_vagas, req.user.id]
    );

    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Vaga nao encontrada" });
    }

    await connection.commit();
    return res.json({ message: "Vaga excluida com sucesso" });
  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    console.error("Erro ao excluir vaga:", error);
    return res.status(500).json({ message: "Erro ao excluir vaga" });
  } finally {
    connection?.release();
  }
};
