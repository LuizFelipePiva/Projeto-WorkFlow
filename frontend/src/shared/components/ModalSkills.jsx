import { useId, useState } from "react";
import { IoMdClose } from "react-icons/io";
import { Search } from "lucide-react";
import Modal from "../components/Modal.jsx";
import Skills from "../utils/skills.json";

const categories = [...new Set(Skills.skills.map((skill) => skill.category))];

const normalizeSearch = (value) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");

export default function ModalSkills({
  isOpen,
  onClose,
  onSave,
  selectedSkills = [],
  title = "Selecione suas habilidades",
  description = "Selecione pelo menos uma habilidade para completar seu perfil.",
}) {
  
  const [draftSkills, setDraftSkills] = useState(() => [...selectedSkills]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Todos");
  const titleId = useId();
  const query = normalizeSearch(search.trim());

  const visibleGroups = categories
    .filter((category) => activeCategory === "Todos" || category === activeCategory)
    .map((category) => ({
      category,
      skills: Skills.skills.filter(
        (skill) => skill.category === category && normalizeSearch(skill.name).includes(query),
      ),
    }))
    .filter((group) => group.skills.length > 0);

  const toggleSkill = (name) => {
    setDraftSkills((previous) =>
      previous.includes(name)
        ? previous.filter((skill) => skill !== name)
        : [...previous, name],
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabelledBy={titleId}
      contentClassName="flex max-w-3xl flex-col !overflow-hidden !p-0"
    >
      <div
        className="flex min-h-0 flex-col"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            onClose();
          }
        }}
      >
        <div className="shrink-0 px-5 pt-5 sm:px-7 sm:pt-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id={titleId} className="text-xl font-semibold text-slate-800 sm:text-2xl">
                {title}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{description}</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar seleção de habilidades"
              className="icon-button rounded-full bg-slate-100"
            >
              <IoMdClose size={22} aria-hidden="true" />
            </button>
          </div>

          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              autoFocus
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Buscar habilidades"
              placeholder="Qual habilidade você está buscando?"
              className="field !bg-white !pl-10"
            />
          </div>

          <div
            className="scrollbar-soft mt-4 flex gap-2 overflow-x-auto border-b border-slate-200 pb-4"
            role="group"
            aria-label="Filtrar habilidades por categoria"
          >
            {["Todos", ...categories].map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
                className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${
                  activeCategory === category
                    ? "bg-blue-600 text-white"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="scrollbar-soft min-h-0 max-h-[45dvh] space-y-6 overflow-y-auto px-5 py-5 sm:px-7">
          {visibleGroups.length > 0 ? (
            visibleGroups.map(({ category, skills }, index) => (
              <section key={category} aria-labelledby={`${titleId}-category-${index}`}>
                <h3
                  id={`${titleId}-category-${index}`}
                  className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700"
                >
                  {category}
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                    {skills.length}
                  </span>
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {skills.map(({ name }) => {
                    const isSelected = draftSkills.includes(name);

                    return (
                      <label
                        key={name}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
                          isSelected
                            ? "border-blue-300 bg-blue-50 text-blue-800"
                            : "border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSkill(name)}
                          className="h-4 w-4 shrink-0 accent-blue-600"
                        />
                        <span className="text-sm font-medium">{name}</span>
                      </label>
                    );
                  })}
                </div>
              </section>
            ))
          ) : (
            <div className="py-10 text-center" role="status">
              <Search size={28} className="mx-auto mb-3 text-slate-300" aria-hidden="true" />
              <p className="font-medium text-slate-700">Nenhuma habilidade encontrada</p>
              <p className="mt-1 text-sm text-slate-500">
                Tente outro termo ou selecione outra categoria.
              </p>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-7">
          <p className="text-sm font-medium text-slate-600" aria-live="polite" aria-atomic="true">
            Selecionadas <span className="font-semibold text-blue-600">({draftSkills.length})</span>
          </p>

          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={() => setDraftSkills([])}
              disabled={draftSkills.length === 0}
              className="btn-secondary"
            >
              Limpar
            </button>
            <button
              type="button"
              onClick={() => onSave(draftSkills)}
              disabled={draftSkills.length === 0}
              className="btn-primary"
            >
              Salvar
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
