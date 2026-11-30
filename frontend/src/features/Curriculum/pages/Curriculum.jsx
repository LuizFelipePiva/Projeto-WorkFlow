import { useEffect, useId, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import { FaPlus, FaTrashAlt } from "react-icons/fa";

import { useNavigate } from "react-router-dom";


import api from "../../../services/api";
import PageHeader from "../../../shared/components/PageHeader";
import ModalSkills from "../../../shared/components/ModalSkills"

const toSkillsArray = (value) => {
  const skills = Array.isArray(value)
    ? value
    : typeof value === "string" ? value.split(/[,;\n]/) : [];

  return [...new Set(
    skills.filter((skill) => typeof skill === "string").map((skill) => skill.trim()).filter(Boolean),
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

  return courses
    .filter((course) => course && typeof course === "object" && !Array.isArray(course))
    .map((course) => ({
      nome: typeof course.nome === "string" ? course.nome : "",
      duracao: course.duracao == null ? "" : String(course.duracao),
    }));
};

const emptyProfile = {
  category: "",
  description: "",
  habilities: [],
  cursos: [],
  telefone: "",
};


export default function Curriculum() {
  const { isFreelancer } = useOutletContext();
  const [formData, setFormData] = useState(emptyProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const formId = useId();

  const [showModalSkills, setShowModalSkills] = useState(false);
  const [skillsError, setSkillsError] = useState("");
  const selectedSkills = formData.habilities;

  const closeSkillsModal = () => {
    setShowModalSkills(false);
  };

  const saveSkills = (skills) => {
    const skillsArray = toSkillsArray(skills);

    if (skillsArray.length === 0) {
      setSkillsError("Selecione pelo menos uma habilidade.");
      return;
    }

    setFormData((previous) => ({
      ...previous,
      habilities: skillsArray,
    }));
    setSkillsError("");
    closeSkillsModal();
  };

  const handleCursoChange = (index, campo, valor) => {
    setFormData((previous) => ({
      ...previous,
      cursos: previous.cursos.map((curso, cursoIndex) =>
        cursoIndex === index ? { ...curso, [campo]: valor } : curso
      ),
    }));
  };

  const adicionarCurso = () => {
    setFormData((previous) => ({
      ...previous,
      cursos: [...previous.cursos, { nome: "", duracao: "" }],
    }));
  };

  const removerCurso = (index) => {
    setFormData((previous) => ({
      ...previous,
      cursos: previous.cursos.filter((_, cursoIndex) => cursoIndex !== index),
    }));
  };

  useEffect(() => {
    if (!isFreelancer) return;
    const loadProfile = async () => {
      try {
        const response = await api.get("/profile/freelancer");

        if (response.data) {
          setFormData({
            category: response.data.category ?? "",
            description: response.data.description ?? "",
            habilities: toSkillsArray(response.data.habilities),
            cursos: toCoursesArray(response.data.cursos),
            telefone: response.data.telefone ?? "",
          });
        }
      } catch (error) {
        
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [isFreelancer]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.habilities.length === 0) {
      setSkillsError("Selecione pelo menos uma habilidade.");
      setShowModalSkills(true);
      return;
    }

    try {

      setIsSubmitting(true);
      const response = await api.put("/profile/freelancer", {
        ...formData,
        habilities: formData.habilities,
        cursos: formData.cursos
          .filter((curso) => curso.nome.trim() || curso.duracao !== "")
          .map((curso) => ({
            nome: curso.nome.trim(),
            duracao: curso.duracao === "" ? null : Number(curso.duracao),
          })),
      });
      toast.success(response.data?.message || "Currículo salvo com sucesso");
      navigate("/dashboard");

    } catch (error) {

      toast.error(error.response?.data?.message || "Erro ao salvar currículo");

    } finally {

      setIsSubmitting(false);

    }
  };

  if (!isFreelancer) {
    return (
      <div className="bg-white rounded-xl shadow p-6">
        <p className="text-gray-600">Currículo disponível apenas para freelancers.</p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="p-6">Carregando currículo...</div>;
  }

  return (
    <>
      <div className="page-stack mx-auto max-w-4xl pb-6">
        <PageHeader eyebrow="Apresente seu talento" title="Meu currículo" description="Conte sua história profissional. Estas informações ajudam os contratantes a conhecer você." />
        <div className="surface p-5 sm:p-8">

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor={`${formId}-category`} className="field-label">
                Categoria
              </label>
              <select
                required
                name="category"
                id={`${formId}-category`}
                value={formData.category}
                onChange={handleChange}
                className="field"
              >
                <option value="">Selecione</option>
                <option>Desenvolvimento Frontend</option>
                <option>Desenvolvimento Backend</option>
                <option>Desenvolvimento Full Stack</option>
                <option>Desenvolvimento Mobile</option>
                <option>Desenvolvimento Desktop</option>
                <option>Desenvolvimento de API</option>
                <option>Inteligência Artificial e Machine Learning</option>
                <option>Banco de Dados</option>
                <option>Manutenção de Software</option>
                <option>Segurança</option>
                <option>Automação de Processos</option>
              </select>
            </div>

            <div>
              <label htmlFor={`${formId}-description`} className="field-label">
                Descrição
              </label>
              <textarea
                required
                rows="5"
                name="description"
                id={`${formId}-description`}
                value={formData.description}
                onChange={handleChange}
                placeholder="Conte um pouco sobre sua experiência profissional..."
                className="field"
              />
            </div>

            <div>
              <label htmlFor={`${formId}-habilities`} className="field-label">
                Habilidades <span className="font-normal text-slate-500">(obrigatório)</span>
              </label>
              <button
                id={`${formId}-habilities`}
                type="button"
                onClick={() => setShowModalSkills(true)}
                aria-haspopup="dialog"
                aria-invalid={Boolean(skillsError)}
                aria-describedby={selectedSkills.length === 0 ? `${formId}-skills-help` : undefined}
                className="btn-secondary"
              >
                <FaPlus aria-hidden="true" />
                {selectedSkills.length > 0 ? "Editar habilidades" : "Selecionar habilidades"}
              </button>
              {selectedSkills.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-2" aria-label="Habilidades selecionadas">

                  {selectedSkills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              ) : (
                <p
                  id={`${formId}-skills-help`}
                  role={skillsError ? "alert" : undefined}
                  className={`mt-2 text-sm ${skillsError ? "text-red-600" : "text-slate-500"}`}
                >
                  {skillsError || "Selecione pelo menos uma habilidade."}
                </p>
              )}
            </div>

            <div>
              <label htmlFor={`${formId}-cursos`} className="field-label">
                Cursos e certificações
              </label>
              <div className="flex flex-col gap-3">
                {formData.cursos.map((curso, index) => (
                  <div className="flex gap-3" key={index}>
                    <input
                      type="text"
                      value={curso.nome}
                      onChange={(e) => handleCursoChange(index, "nome", e.target.value)}
                      placeholder={`Curso ou certificação ${index + 1}`}
                      className="field min-w-0 flex-[4]"
                    />

                    <input
                      type="number"
                      value={curso.duracao}
                      onChange={(e) => handleCursoChange(index, "duracao", e.target.value)}
                      placeholder="Duração (em horas)"
                      className="field min-w-0 flex-1"
                    />

                    <button type="button" onClick={() => removerCurso(index)} className="p-4 border rounded-xl text-red-400 border-red-400 bg-red-50 hover:bg-red-200 hover:text-red-600">
                      <FaTrashAlt />
                    </button>
                  </div>
                ))}

                <button type="button" onClick={adicionarCurso} className="btn-secondary">
                  <FaPlus /> Adicionar curso
                </button>

              </div>

            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
              >
                {isSubmitting ? "Salvando..." : "Salvar currículo"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {showModalSkills && (
        <ModalSkills
          isOpen={showModalSkills}
          onClose={closeSkillsModal}
          onSave={saveSkills}
          selectedSkills={selectedSkills}
          title="Selecione suas habilidades"
        />
      )}
    </>
  );
}
