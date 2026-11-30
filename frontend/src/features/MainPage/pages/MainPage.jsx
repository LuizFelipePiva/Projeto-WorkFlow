import { createElement, useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowRight, BriefcaseBusiness, Layers3, Plus, Search, SlidersHorizontal } from "lucide-react";
import api from "../../../services/api";
import ApplyJobModal from "../components/ApplyJobModal";
import JobCard from "../../../shared/components/JobCard";
import EmptyState from "../../../shared/components/EmptyState";

export default function MainPage() {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const navigate = useNavigate();
  const { user, isFreelancer } = useOutletContext();
  const categoryOptions = [...new Set(jobs.map((job) => job.category).filter(Boolean))];
  const filteredJobs = jobs.filter((job) =>
    (!searchTerm.trim() || String(job.title ?? "").toLowerCase().includes(searchTerm.toLowerCase().trim())) &&
    (!selectedCategory || job.category === selectedCategory)
  );

  useEffect(() => {
    let disposed = false;
    const loadJobs = async () => {
      try {
        const response = await api.get("/jobs/allJobs");
        if (!disposed) setJobs(response.data);
      } catch (err) {
        if (!disposed) setError(err.response?.data?.message || "Não foi possível carregar as vagas. Tente novamente mais tarde.");
      } finally { if (!disposed) setIsLoading(false); }
    };
    loadJobs();
    return () => { disposed = true; };
  }, []);

  const closeApplyModal = () => { setShowApplyModal(false); setSelectedJob(null); };
  const handleApply = async () => {
    if (!selectedJob) return;
    try {
      setIsApplying(true);
      const response = await api.post(`/jobs/${selectedJob.id_vagas}/apply`);
      toast.success(response.data?.message || "Candidatura realizada com sucesso");
      closeApplyModal();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao se candidatar para a vaga");
      closeApplyModal();
    } finally { setIsApplying(false); }
  };
  const clearFilters = () => { setSearchTerm(""); setSelectedCategory(""); };
  const stats = [
    { label: "Oportunidades disponíveis", value: jobs.length, icon: BriefcaseBusiness, color: "bg-blue-50 text-blue-600" },
    { label: "Áreas de atuação", value: categoryOptions.length, icon: Layers3, color: "bg-amber-50 text-amber-600" },
  ];

  return (
    <div className="page-stack pb-6">
      <section className="hero-panel">
        <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border-[40px] border-white/[0.03]" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-300">Seu próximo passo começa aqui</p>
            <h1 className="text-2xl font-bold sm:text-3xl">Olá, {user.name?.split(" ")[0] || "bem-vindo"}<span className="text-indigo-300">.</span></h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              {isFreelancer ? "Explore oportunidades, mostre seu talento e encontre seu próximo projeto." : "Conecte seu próximo projeto ao talento certo. Vamos começar?"}
            </p>
          </div>
          <button type="button" onClick={() => navigate(isFreelancer ? "/curriculum" : "/jobs/create")} className="btn-primary shrink-0 !bg-white !text-slate-900 hover:!bg-indigo-50">
            {isFreelancer ? "Atualizar meu currículo" : "Publicar uma vaga"}
            {isFreelancer ? <ArrowRight size={17} /> : <Plus size={17} />}
          </button>
        </div>
      </section>
      <div className="grid gap-3 sm:grid-cols-2 lg:gap-5">
        {stats.map(({ label, value, icon, color }) => <div key={label} className="surface flex items-center gap-4 p-5">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}>
            {createElement(icon, { size: 21, "aria-hidden": true })}
          </span>
          <div>
            <p className="text-2xl font-bold tabular-nums text-slate-800">
              {isLoading || error ? "—" : value}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {label}
            </p>
          </div>
        </div>)}
      </div>
      <section aria-labelledby="opportunities-title" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow mb-2">Explore possibilidades</p>
            <h2 id="opportunities-title" className="text-xl font-bold text-slate-900">Encontre seu próximo projeto</h2>
          </div>
          <span className="text-xs text-slate-500">
            {!isLoading && !error && `${filteredJobs.length} ${filteredJobs.length === 1 ? "oportunidade encontrada" : "oportunidades encontradas"}`}
          </span>
        </div>
        <div className="surface flex flex-col gap-3 p-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              aria-label="Buscar vagas pelo título"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Qual projeto você está buscando?"
              className="field !border-transparent !bg-transparent !pl-10"
            />
          </div>
          <div className="flex items-center gap-2 pb">
            <SlidersHorizontal size={16} className="ml-2 shrink-0 text-slate-400" aria-hidden="true" />
            <select
              aria-label="Categoria da vaga"
              className="field sm:!w-56"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              <option value="">Todas as categorias</option>
              {categoryOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>
        </div>
        {isLoading ? <div role="status" className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          <span className="sr-only">Carregando oportunidades...</span>
          {[1, 2, 3].map((id) => <div key={id} className="surface animate-pulse p-6" aria-hidden="true">
            <div className="mb-6 h-11 w-11 rounded-xl bg-slate-100" />
            <div className="h-5 w-3/4 rounded bg-slate-100" />
            <div className="mt-4 h-16 rounded bg-slate-50" />
            <div className="mt-6 h-10 rounded bg-slate-100" />
          </div>)}
        </div> : error ? <div role="alert" className="surface p-6 text-sm text-rose-600">
          {error}
        </div> : filteredJobs.length === 0 ? <EmptyState title="Nenhuma oportunidade por aqui ainda" description={searchTerm || selectedCategory ? "Tente outro termo ou ajuste os filtros para encontrar mais projetos." : "Novas vagas aparecerão aqui assim que forem publicadas."}>
          {(searchTerm || selectedCategory) && <button type="button" onClick={clearFilters} className="btn-secondary">Limpar filtros</button>}
        </EmptyState> : <div className="job-grid">
          {filteredJobs.map((job) => <JobCard
            key={job.id_vagas}
            job={job}
            showInProgressStatus={false}
            onAction={isFreelancer ? (item) => { setSelectedJob(item); setShowApplyModal(true); } : undefined}
            actionLabel="Quero me candidatar"
          />)}
        </div>}
      </section>
      <ApplyJobModal
        isOpen={showApplyModal}
        job={selectedJob}
        onClose={closeApplyModal}
        onConfirm={handleApply}
        isApplying={isApplying}
      />
    </div>
  );
}
