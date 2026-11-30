import db from "../../../shared/config/db.js";
import { normalizeRequirements } from "../utils/requirements.js";

export const createJob = async (req, res) => {
  const formData = req.body?.formData ?? {};
  const {
    title,
    category,
    salary,
    location,
    description,
    requirements: rawRequirements,
    data_final,
  } = formData;
  const requirements = normalizeRequirements(rawRequirements);

  if (requirements.length === 0) {
    return res.status(400).json({
      message: "Selecione pelo menos um requisito para a vaga.",
    });
  }

  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [result] = await connection.query(
      `INSERT INTO vagas
        (id_user, title, category, salary, location, data_final, description, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        title,
        category,
        salary,
        location,
        data_final || null,
        description,
        new Date(),
      ]
    );

    for (const requirement of requirements) {
      await connection.query(
        `INSERT INTO vagas_requisitos
          (id_vagas_vagas_requisitos, requisito)
         VALUES (?, ?)`,
        [result.insertId, requirement]
      );
    }

    await connection.commit();

    return res.status(201).json({
      message: "Vaga criada com sucesso",
      job: { id_vagas: result.insertId },
      requirements,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    console.error("Erro ao criar vaga:", error);
    return res.status(500).json({ message: "Erro ao criar vaga" });
  } finally {
    connection?.release();
  }
};
