import db from "../../../shared/config/db.js";

const normalizeSkills = (value) => {
  const skills = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[,;\n]/)
      : [];

  return [...new Set(
    skills
      .filter((skill) => typeof skill === "string")
      .map((skill) => skill.trim())
      .filter(Boolean)
  )];
};

const normalizeCourses = (value) => {
  if (!Array.isArray(value)) {
    return { error: "Envie os cursos como um array." };
  }

  const cursos = [];

  for (const curso of value) {
    if (!curso || typeof curso !== "object" || Array.isArray(curso)) {
      return { error: "Cada curso deve ser um objeto válido." };
    }

    const nome = typeof curso.nome === "string" ? curso.nome.trim() : "";
    const duracao =
      curso.duracao === "" || curso.duracao == null
        ? null
        : Number(curso.duracao);

    if (duracao !== null && (!Number.isInteger(duracao) || duracao < 0)) {
      return { error: "A duração de um curso é inválida." };
    }

    if (nome) cursos.push({ nome, duracao });
  }

  return { cursos };
};

const replaceFreelancerCourses = async (connection, userId, cursos) => {
  await connection.query(
    `DELETE FROM perfil_freelancer_curso
     WHERE id_user_perfil_freelancer_curso = ?`,
    [userId]
  );

  for (const curso of cursos) {
    await connection.query(
      `INSERT INTO perfil_freelancer_curso
        (nome_curso, qtd_horas_curso, id_user_perfil_freelancer_curso)
       VALUES (?, ?, ?)`,
      [curso.nome, curso.duracao, userId]
    );
  }
};

const replaceFreelancerSkills = async (connection, userId, habilities) => {
  await connection.query(
    `DELETE FROM perfil_freelancer_habilidades
     WHERE id_user_perfil_freelancer_habilidades = ?`,
    [userId]
  );

  for (const habilidade of habilities) {
    await connection.query(
      `INSERT INTO perfil_freelancer_habilidades
        (habilidade, id_user_perfil_freelancer_habilidades)
       VALUES (?, ?)`,
      [habilidade, userId]
    );
  }
};

export const getFreelancerProfile = async (req, res) => {
  try {
    const [profiles] = await db.query(
      `SELECT user_id,
              category,
              descricao AS description,
              telefone
       FROM perfil_freelancer
       WHERE user_id = ?`,
      [req.user.id]
    );

    const profile = profiles[0];
    if (!profile) return res.status(200).json(null);

    const [cursos] = await db.query(
      `SELECT nome_curso AS nome, qtd_horas_curso AS duracao
       FROM perfil_freelancer_curso
       WHERE id_user_perfil_freelancer_curso = ?`,
      [req.user.id]
    );

    const [skillRows] = await db.query(
      `SELECT habilidade
       FROM perfil_freelancer_habilidades
       WHERE id_user_perfil_freelancer_habilidades = ?`,
      [req.user.id]
    );

    const storedSkills = normalizeSkills(skillRows.map((row) => row.habilidade));

    return res.status(200).json({
      ...profile,
      habilities: storedSkills,
      cursos,
    });
  } catch (error) {
    console.error("Erro ao buscar curriculo:", error);
    return res.status(500).json({ message: "Erro ao buscar curriculo" });
  }
};

export const saveFreelancerProfile = async (req, res) => {
  const { category, description, habilities, telefone } = req.body;
  const normalizedSkills = normalizeSkills(habilities);
  const normalized = normalizeCourses(req.body?.cursos);

  if (normalizedSkills.length === 0) {
    return res.status(400).json({ message: "Selecione pelo menos uma habilidade." });
  }

  if (normalizedSkills.some((skill) => skill.length > 100)) {
    return res.status(400).json({ message: "Cada habilidade deve ter até 100 caracteres." });
  }

  if (normalized.error) {
    return res.status(400).json({ message: normalized.error });
  }

  let connection;
  let transactionStarted = false;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    await connection.query(
      `INSERT INTO perfil_freelancer
        (user_id, category, descricao, telefone)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        category = VALUES(category),
        descricao = VALUES(descricao),
        telefone = VALUES(telefone)`,
      [req.user.id, category, description, telefone]
    );

    await replaceFreelancerCourses(connection, req.user.id, normalized.cursos);
    await replaceFreelancerSkills(connection, req.user.id, normalizedSkills);
    await connection.commit();
    transactionStarted = false;

    return res.status(200).json({ message: "Curriculo salvo com sucesso" });
  } catch (error) {
    if (connection && transactionStarted) {
      try {
        await connection.rollback();
      } catch {
        // A conexao pode ja ter encerrado a transacao.
      }
    }

    console.error("Erro ao salvar curriculo:", error);
    return res.status(500).json({ message: "Erro ao salvar curriculo" });
  } finally {
    connection?.release();
  }
};
