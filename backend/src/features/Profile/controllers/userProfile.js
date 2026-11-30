import db from "../../../shared/config/db.js";

export const getOwnProfile = async (req, res) => {
  try {
    const [profiles] = await db.query(
      `SELECT u.id AS user_id,
              u.name,
              u.email,
              u.user_type,
              pf.category,
              pf.descricao AS description,
              u.cnpj,
              u.telefone,
              u.cpf,
              CASE WHEN u.user_type = 1 THEN (
                SELECT COUNT(DISTINCT v.usuario_selecionado)
                FROM vagas v
                WHERE v.id_user = u.id
                  AND COALESCE(v.flag_status, 0) = 1
                  AND v.usuario_selecionado IS NOT NULL
              ) ELSE 0 END AS freelancers_contratados,
              CASE WHEN u.user_type = 1 THEN (
                SELECT COALESCE(SUM(v.salary), 0)
                FROM vagas v
                WHERE v.id_user = u.id
                  AND COALESCE(v.flag_status, 0) = 1
                  AND v.usuario_selecionado IS NOT NULL
              ) ELSE 0 END AS total_gasto_concluido,
              CASE WHEN u.user_type = 1 THEN (
                SELECT COUNT(*)
                FROM vagas v
                WHERE v.id_user = u.id
              ) ELSE 0 END AS total_vagas_cadastradas,
              CASE WHEN u.user_type = 1 THEN (
                SELECT COUNT(*)
                FROM vagas v
                WHERE v.id_user = u.id
                  AND COALESCE(v.flag_status, 0) = 1
              ) ELSE 0 END AS total_vagas_concluidas,
              (
                SELECT ROUND(AVG(v.nota_avaliacao), 1)
                FROM vagas v
                WHERE v.usuario_selecionado = u.id
                  AND COALESCE(v.flag_status, 0) = 1
                  AND v.nota_avaliacao IS NOT NULL
              ) AS media_avaliacoes,
              (
                SELECT COUNT(*)
                FROM vagas v
                WHERE v.usuario_selecionado = u.id
                  AND COALESCE(v.flag_status, 0) = 1
                  AND v.nota_avaliacao IS NOT NULL
              ) AS total_avaliacoes
       FROM users u
       LEFT JOIN perfil_freelancer pf ON pf.user_id = u.id
       WHERE u.id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (!profiles.length) {
      return res.status(404).json({ message: "Perfil não encontrado." });
    }

    const userId = profiles[0].user_id;
    const [[skillRows], [courses]] = await Promise.all([
      db.query(
        `SELECT habilidade
         FROM perfil_freelancer_habilidades
         WHERE id_user_perfil_freelancer_habilidades = ?`,
        [userId]
      ),
      db.query(
        `SELECT nome_curso AS nome, qtd_horas_curso AS duracao
         FROM perfil_freelancer_curso
         WHERE id_user_perfil_freelancer_curso = ?`,
        [userId]
      ),
    ]);

    return res.status(200).json({
      ...profiles[0],
      habilities: skillRows.map((row) => row.habilidade).filter(Boolean),
      cursos: courses,
    });
  } catch (error) {
    console.error("Erro ao buscar perfil:", error);
    return res.status(500).json({ message: "Erro ao carregar currículo e avaliações." });
  }
};

export const updateOwnContractorCnpj = async (req, res) => {
  if (Number(req.user.user_type) !== 1) {
    return res.status(403).json({ message: "Somente contratantes podem atualizar o CNPJ." });
  }

  const cnpj = typeof req.body?.cnpj === "string"
    ? req.body.cnpj.replace(/\D/g, "")
    : "";

  if (cnpj.length !== 14) {
    return res.status(400).json({ message: "Informe um CNPJ válido com 14 dígitos." });
  }

  try {
    await db.query(
      "UPDATE users SET cnpj = ? WHERE id = ? AND user_type = 1",
      [cnpj, req.user.id]
    );

    return res.status(200).json({ message: "CNPJ atualizado com sucesso." });
  } catch (error) {
    console.error("Erro ao atualizar CNPJ:", error);
    return res.status(500).json({ message: "Erro ao atualizar CNPJ." });
  }
};
