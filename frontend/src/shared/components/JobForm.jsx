import { useEffect, useId, useState } from "react";
import { Briefcase, DollarSign, MapPin, Plus } from "lucide-react";
import ModalSkills from "./ModalSkills";

const formatDateForInput = (date) => {
  if (!date) return "";

  return String(date).split("T")[0];
};

const parseRequirements = (requirements) => {
  let values = requirements;

  if (typeof values === "string") {
    try {
      const parsed = JSON.parse(values);
      values = Array.isArray(parsed) ? parsed : values.split(/[,;\n]/);
    } catch {
      values = values.split(/[,;\n]/);
    }
  }

  if (!Array.isArray(values)) values = [];

  return [...new Set(
    values
      .filter((value) => typeof value === "string")
      .map((value) => value.trim())
      .filter(Boolean)
  )];
};

const normalizeJobData = (job = {}) => ({
  title: job.title ?? "",
  category: job.category ?? "",
  salary: job.salary ?? "",
  location: job.location ?? "",
  data_final: formatDateForInput(job.data_final),
  description: job.description ?? "",
  requirements: parseRequirements(job.requirements).join(", "),
});

export default function JobForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = "Salvar",
  cancelLabel = "Cancelar",
  isSubmitting = false,
  useSkillsModal = false,
}) {
  const [formData, setFormData] = useState(() => normalizeJobData(initialData));
  const [selectedSkills, setSelectedSkills] = useState(() =>
    parseRequirements(normalizeJobData(initialData).requirements)
  );
  const [isSkillsModalOpen, setIsSkillsModalOpen] = useState(false);
  const [skillsError, setSkillsError] = useState("");
  const formId = useId();

  useEffect(() => {
    const normalizedData = normalizeJobData(initialData);
    setFormData(normalizedData);
    setSelectedSkills(parseRequirements(normalizedData.requirements));
    setSkillsError("");
  }, [initialData]);

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (useSkillsModal && selectedSkills.length === 0) {
      setSkillsError("Selecione pelo menos uma habilidade para a vaga.");
      setIsSkillsModalOpen(true);
      return;
    }

    await onSubmit({
      ...formData,
      requirements: useSkillsModal
        ? selectedSkills
        : formData.requirements,
    });
  };

  const saveSkills = (skills) => {
    const cleanSkills = [...new Set(
      skills.filter((skill) => typeof skill === "string").map((skill) => skill.trim()).filter(Boolean)
    )];

    setSelectedSkills(cleanSkills);
    setFormData((previous) => ({
      ...previous,
      requirements: cleanSkills.join(", "),
    }));
    setSkillsError("");
    setIsSkillsModalOpen(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor={`${formId}-title`} className="field-label">
          Título da vaga
        </label>

        <div className="relative">
          <Briefcase
            size={18}
            className="absolute left-3 top-3.5 text-gray-400"
          />

          <input
            required
            type="text"
            name="title"
            id={`${formId}-title`}
            value={formData.title}
            onChange={handleChange}
            placeholder="Ex: Desenvolvedor Front-end React"
            className="field !pl-10"
          />
        </div>
      </div>

      <div>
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
            <option>Desenvolvimento de APIs</option>
            <option>Inteligência Artificial e Machine Learning</option>
            <option>Banco de Dados</option>
            <option>Manutenção de Software</option>
            <option>Segurança</option>
            <option>Automação de Processos</option>
          </select>
        </div>

      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`${formId}-salary`} className="field-label">
            Salário
          </label>

          <div className="relative">
            <DollarSign
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <span className="absolute left-10 top-1/2 -translate-y-1/2 text-gray-500">
              R$
            </span>

            <input
              required
              type="number"
              name="salary"
              id={`${formId}-salary`}
              value={formData.salary}
              onChange={handleChange}
              placeholder="Ex: 3000"
              className="field !pl-16"
            />
          </div>
        </div>

        <div>
          <label htmlFor={`${formId}-location`} className="field-label">
            Localização
          </label>

          <div className="relative">
            <MapPin
              size={18}
              className="absolute left-3 top-3.5 text-gray-400"
            />

            <input
              required
              type="text"
              name="location"
              id={`${formId}-location`}
              value={formData.location}
              onChange={handleChange}
              placeholder="Ex: São Paulo - SP"
              className="field !pl-10"
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor={`${formId}-deadline`} className="field-label">
          Prazo para candidatura
        </label>

        <input
          type="date"
          name="data_final"
          id={`${formId}-deadline`}
          value={formData.data_final}
          onChange={handleChange}
          className="field"
        />
      </div>

      <div>
        <label htmlFor={`${formId}-description`} className="field-label">
          Descrição da vaga
        </label>

        <textarea
          required
          rows="5"
          name="description"
          id={`${formId}-description`}
          value={formData.description}
          onChange={handleChange}
          placeholder="Descreva as atividades da vaga..."
          className="field"
        />
      </div>

      {useSkillsModal ? (
        <div>
          <label htmlFor={`${formId}-requirements`} className="field-label">
            Requisitos e habilidades necessárias
          </label>
          <button
            id={`${formId}-requirements`}
            type="button"
            onClick={() => setIsSkillsModalOpen(true)}
            aria-haspopup="dialog"
            aria-invalid={Boolean(skillsError)}
            aria-describedby={selectedSkills.length === 0 ? `${formId}-skills-help` : undefined}
            className="btn-secondary"
          >
            <Plus size={16} aria-hidden="true" />
            {selectedSkills.length > 0 ? "Editar habilidades" : "Selecionar habilidades"}
          </button>

          {selectedSkills.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Habilidades selecionadas para a vaga">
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
              {skillsError || "Selecione as habilidades exigidas para esta vaga."}
            </p>
          )}
        </div>
      ) : (
        <div>
          <label htmlFor={`${formId}-requirements`} className="field-label">
            Requisitos
          </label>

          <textarea
            required
            rows="4"
            name="requirements"
            id={`${formId}-requirements`}
            value={formData.requirements}
            onChange={handleChange}
            placeholder="Ex: React, Node.js, Git..."
            className="field"
          />
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="btn-secondary"
        >
          {cancelLabel}
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary"
        >
          {isSubmitting ? "Salvando..." : submitLabel}
        </button>
      </div>

      {useSkillsModal && isSkillsModalOpen && (
        <ModalSkills
          isOpen={isSkillsModalOpen}
          onClose={() => setIsSkillsModalOpen(false)}
          onSave={saveSkills}
          selectedSkills={selectedSkills}
          title="Selecione as habilidades da vaga"
          description="Escolha as habilidades que o profissional precisa ter para este projeto."
        />
      )}
    </form>
  );
}
