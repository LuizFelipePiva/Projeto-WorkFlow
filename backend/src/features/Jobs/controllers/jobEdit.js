import db from "../../../shared/config/db.js";
import { normalizeRequirements } from "../utils/requirements.js";

export const editJob = async (req, res) => {
  const { id_vagas } = req.params;
  const userId = req.user.id;
  const formData = req.body?.formData ?? {};
  const {
    title,
    category,
    salary,
    location,
    description,
    data_final,
  } = formData;
  const requirements = normalizeRequirements(formData.requirements);

  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [jobs] = await connection.query(
      "SELECT id_vagas FROM vagas WHERE id_vagas = ? AND id_user = ? FOR UPDATE",
      [id_vagas, userId]
    );

    if (jobs.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Vaga nao encontrada" });
    }

    await connection.query(
      `UPDATE vagas
       SET title = ?,
           category = ?,
           salary = ?,
           location = ?,
           description = ?,
           data_final = ?
       WHERE id_vagas = ? AND id_user = ?`,
      [
        title,
        category,
        salary,
        location,
        description,
        data_final || null,
        id_vagas,
        userId,
      ]
    );

    await connection.query(
      "DELETE FROM vagas_requisitos WHERE id_vagas_vagas_requisitos = ?",
      [id_vagas]
    );

    for (const requirement of requirements) {
      await connection.query(
        `INSERT INTO vagas_requisitos
          (id_vagas_vagas_requisitos, requisito)
         VALUES (?, ?)`,
        [id_vagas, requirement]
      );
    }

    await connection.commit();
    return res.status(200).json({ message: "Vaga atualizada com sucesso" });
  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    console.error("Erro ao atualizar vaga:", error);
    return res.status(500).json({ message: "Erro ao atualizar vaga" });
  } finally {
    connection?.release();
  }
};
