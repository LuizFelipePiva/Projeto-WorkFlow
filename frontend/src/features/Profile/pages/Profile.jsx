import { useEffect, useState } from "react";
import { CheckCircle2, DollarSign, FileUser, Mail, Phone, Star, UserRound } from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";
import PageHeader from "../../../shared/components/PageHeader";
import api from "../../../services/api";
import { PatternFormat } from 'react-number-format';
import { RiBuilding2Fill } from "react-icons/ri";
import { LuUserRound } from "react-icons/lu";

const toSkillsArray = (value) => {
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

const toCoursesArray = (value) => {
  let courses = value;

  if (typeof courses === "string") {
    try {
      courses = JSON.parse(courses);
    } catch {
      courses = [];
    }
  }

  if (!Array.isArray(courses)) return [];

  return courses.filter(
    (course) => course && typeof course === "object" && !Array.isArray(course)
  );
};

export default function Profile({ profile, readOnly = false }) {

  const { user: loggedUser } = useOutletContext();
  const navigate = useNavigate();

  const user = profile ?? loggedUser;
  const isFreelancer = Number(user.user_type) === 0;
  const [ownDetails, setOwnDetails] = useState(null);

  useEffect(() => {
    if (profile) return;
    let active = true;

    api.get("/profile/me")
      .then(({ data }) => {
        if (active) setOwnDetails({ userId: loggedUser.id, data, error: "" });
      })
      .catch((error) => {
        if (active) setOwnDetails({
          userId: loggedUser.id,
          data: null,
          error: error.response?.data?.message || "Não foi possível carregar o currículo e as avaliações.",
        });
      });

    return () => { active = false; };
  }, [profile, loggedUser.id]);

  const currentDetails = ownDetails?.userId === loggedUser.id ? ownDetails : null;
  const professionalData = profile ?? currentDetails?.data ?? {};
  const detailsLoading = !profile && !currentDetails;
  const detailsError = profile ? "" : currentDetails?.error;
  const skills = toSkillsArray(professionalData.habilities);
  const courses = toCoursesArray(professionalData.cursos);
  const ratingCount = Number(professionalData.total_avaliacoes) || 0;
  const averageRating = Number(professionalData.media_avaliacoes);
  const hasRatings = ratingCount > 0 && Number.isFinite(averageRating) && averageRating >= 1 && averageRating <= 5;
  const formattedRating = averageRating.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const completedFreelancerCount = Number(professionalData.freelancers_contratados) || 0;
  const registeredJobCount = Number(professionalData.total_vagas_cadastradas) || 0;
  const completedJobCount = Number(professionalData.total_vagas_concluidas) || 0;
  const totalSpent = Number(professionalData.total_gasto_concluido);
  const formattedTotalSpent = (Number.isFinite(totalSpent) ? totalSpent : 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  console.log(professionalData);

  return (
    <div className="page-stack">

      <PageHeader
        eyebrow={readOnly ? "Perfil profissional" : "Sua conta"}
        title={readOnly ? `Perfil de ${user.name}` : "Meu perfil"}
        description={
          readOnly
            ? "Conheça a experiência e as habilidades deste profissional."
            : "Seu espaço no Workflow."
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-2 pb-6">
        <div className="space-y-6">
          <section className="surface overflow-hidden">
            <div className="h-24 bg-[#17233c]" />
            <div className="px-6 pb-7 sm:px-8">
              <div className="-mt-10 mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-3xl font-bold text-blue-700">
                {user.name?.charAt(0).toUpperCase() || <UserRound size={30} />}
              </div>
              <h2 className="break-words text-2xl font-bold text-slate-900">
                {user.name || "Meu perfil"}
              </h2>
              <span className="status-badge mt-3 bg-blue-50 text-blue-700">
                {isFreelancer ? "Freelancer" : "Contratante"}
              </span>
              <dl className="mt-7 space-y-5 border-t border-slate-100 pt-6">
                <div>
                  <dt className="mb-1 text-xs text-slate-400">Nome completo</dt>
                  <dd className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <UserRound size={16} className="shrink-0 text-slate-400" />
                    {user.name || "Não informado"}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-xs text-slate-400">E-mail</dt>
                  <dd className="flex items-start gap-2  text-sm font-medium text-slate-700">
                    <Mail size={16} className="mt-0.5 shrink-0 text-slate-400" />
                    {user.email || "Não informado"}
                  </dd>

                  <div className=" border-slate-100 pt-4">
                    <dt className="mb-2 text-xs font-semibold text-slate-400">Telefone para contato</dt>
                    <dd className="flex items-center gap-2 text-sm text-slate-700">
                      <Phone size={15} className="shrink-0 text-slate-400" aria-hidden="true" />
                      <p className="text-sm font-medium text-slate-700">
                        <PatternFormat
                          id="telefone"
                          format="+55 (##) #####-####"
                          mask="_"
                          value={professionalData.telefone || "Não informado"}
                          displayType="text"
                        />
                      </p>
                    </dd>
                    
                  </div>
              
                  <div className=" border-slate-100 pt-4">
                    {professionalData.cnpj ? (
                      <dt className="mb-2 text-xs font-semibold text-slate-400">CNPJ</dt>
                    ) : (
                      <dt className="mb-2 text-xs font-semibold text-slate-400">CPF</dt>
                    )}
                    
                    <dd className="flex items-center gap-2 text-sm text-slate-700">
                      {professionalData.cnpj ? (
                        <RiBuilding2Fill size={15} className="shrink-0 text-slate-400" aria-hidden="true" />
                      ) : (
                        <LuUserRound size={15} className="shrink-0 text-slate-400" aria-hidden="true" />
                      )}
                      <p className="text-sm font-medium text-slate-700">

                        {professionalData.cnpj ? (
                        <PatternFormat
                          id="cnpj"
                          format="##.###.###/####-##"
                          mask="_"
                          value={professionalData.cnpj || "Não informado"}
                          displayType="text"
                        />
                        ) : (
                          <PatternFormat
                          id="cpf"
                          format="###.###.###-##"
                          mask="_"
                          value={professionalData.cpf || "Não informado"}
                          displayType="text"
                        />
                        )}
                      </p>
                    </dd>
                    
                  </div>
                  <div className="mt-5 space-y-5 border-t border-slate-100"></div>
                </div>
              </dl>
            </div>
          </section>

          {isFreelancer && !detailsLoading && !detailsError && (
            <section className="surface p-6" aria-labelledby="profile-rating-title">
              <h2 id="profile-rating-title" className="mb-4 text-lg font-bold text-slate-800">Avaliações recebidas</h2>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold tabular-nums text-slate-800">{hasRatings ? formattedRating : "—"}</span>
                  <span className="text-sm text-slate-400">/ 5</span>
                </div>
                <div>
                  <div className="flex gap-1" role="img" aria-label={hasRatings ? `Média de ${formattedRating} de 5 estrelas` : "Sem avaliações"}>
                    {[1, 2, 3, 4, 5].map((value) => {
                      const fillPercentage = hasRatings ? Math.round(Math.min(Math.max(averageRating - value + 1, 0), 1) * 100) : 0;
                      return (
                        <span key={value} className="relative inline-flex" aria-hidden="true">
                          <Star size={23} className="text-slate-200" />
                          <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fillPercentage}%` }}>
                            <Star size={23} className="fill-amber-400 text-amber-400" />
                          </span>
                        </span>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">{hasRatings ? `${ratingCount} ${ratingCount === 1 ? "avaliação" : "avaliações"} em projetos concluídos` : "Sem avaliações ainda."}</p>
                </div>
              </div>
            </section>
          )}
        </div>

        <div className="space-y-5">
          {!isFreelancer && (
            <section className="surface p-6" aria-labelledby="contractor-history-title">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <DollarSign size={21} aria-hidden="true" />
                </span>
                <div>
                  <h2 id="contractor-history-title" className="text-lg font-bold text-slate-800">Resumo do contratante</h2>
                  <p className="mt-1 text-xs text-slate-500">Freelancers e valores consideram apenas projetos concluídos.</p>
                </div>
              </div>
              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <UserRound size={16} aria-hidden="true" />
                    Freelancers diferentes contratados
                  </dt>
                  <dd className="mt-3 text-2xl font-bold tabular-nums text-slate-800">
                    {detailsLoading || detailsError ? "—" : completedFreelancerCount}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <DollarSign size={16} aria-hidden="true" />
                    Valor total gasto
                  </dt>
                  <dd className="mt-3 break-words text-2xl font-bold tabular-nums text-slate-800">
                    {detailsLoading || detailsError ? "—" : formattedTotalSpent}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <FileUser size={16} aria-hidden="true" />
                    Vagas cadastradas
                  </dt>
                  <dd className="mt-3 text-2xl font-bold tabular-nums text-slate-800">
                    {detailsLoading || detailsError ? "—" : registeredJobCount}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    Vagas concluídas
                  </dt>
                  <dd className="mt-3 text-2xl font-bold tabular-nums text-slate-800">
                    {detailsLoading || detailsError ? "—" : completedJobCount}
                  </dd>
                </div>
              </dl>
            </section>
          )}

          {isFreelancer && (
            detailsLoading ? (
              <section role="status" className="surface p-6 text-sm text-slate-500">
                Carregando currículo e avaliações...
              </section>
            ) : detailsError ? (
              <section role="alert" className="surface p-6 text-sm text-rose-600">
                {detailsError}
              </section>
            ) : (
              <>
                <section className="surface p-6" aria-labelledby="profile-curriculum-title">
                  <div className="mb-6 flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <FileUser size={21} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 id="profile-curriculum-title" className="text-lg font-bold text-slate-800">Currículo profissional</h2>
                      <p className="mt-1 text-xs text-slate-500">Experiência, habilidades e contato.</p>
                    </div>
                  </div>
                  <dl className="space-y-5">
                    <div>
                      <dt className="mb-2 text-xs font-semibold text-slate-400">Área de atuação</dt>
                      <dd className="text-sm font-medium text-slate-700">{professionalData.category?.trim() || "Categoria não informada."}</dd>
                    </div>
                    <div>
                      <dt className="mb-2 text-xs font-semibold text-slate-400">Sobre o profissional</dt>
                      <dd className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">{professionalData.description?.trim() || "Descrição profissional não informada."}</dd>
                    </div>
                    <div>
                      <dt className="mb-2 text-xs font-semibold text-slate-400">Habilidades</dt>
                      <dd>
                        {skills.length > 0 ? (
                          <ul className="flex flex-wrap gap-2" aria-label="Habilidades do profissional">
                            {skills.map((skill) => (
                              <li
                                key={skill}
                                className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700"
                              >
                                {skill}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-600">Habilidades não informadas.</p>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="mb-2 text-xs font-semibold text-slate-400">Cursos e certificações</dt>
                      <dd>
                        {courses.length > 0 ? (
                          <ul className="space-y-2">
                            {courses.map((course, index) => (
                              <li
                                key={`${course.nome || "curso"}-${index}`}
                                className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                              >
                                <span className="font-medium">{course.nome || "Curso sem nome"}</span>
                                {course.duracao != null && course.duracao !== "" && (
                                  <span className="text-slate-500"> · {course.duracao} horas</span>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-600">Nenhum curso informado.</p>
                        )}
                      </dd>
                    </div>
                  </dl>
                  {!readOnly && (
                    <button className="border p-4 flex justify-center items-center gap-3 mt-6 w-full rounded-lg text-sm font-medium text-blue-700 hover:bg-blue-50"
                      onClick={() => navigate(`/curriculum`)}>
                      Editar currículo
                      <FileUser />
                    </button>
                  )}

                </section>
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
