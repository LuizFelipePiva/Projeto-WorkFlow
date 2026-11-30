import { ArrowUpRight, BriefcaseBusiness, CalendarDays, CheckCircle2, MapPin, Pencil, Star, Trash2, Users } from "lucide-react";
import { IoMdClose } from "react-icons/io";
import { getJobStatus } from "../utils/jobStatus";

const formatDisplayDate = (date) => {
  if (!date) return "";
  const [year, month, day] = String(date).split("T")[0].split("-");
  return year && month && day ? `${day}/${month}/${year}` : new Date(date).toLocaleDateString("pt-BR");
};

const normalizeRequirements = (requirements) => {
  let items = requirements;

  if (typeof items === "string") {
    try {
      const parsed = JSON.parse(items);
      items = Array.isArray(parsed) ? parsed : items.split(/[,;\n]/);
    } catch {
      items = items.split(/[,;\n]/);
    }
  }

  if (!Array.isArray(items)) return [];

  return [...new Set(
    items
      .filter((item) => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean)
  )];
};


export default function JobCard({ job, onEdit, onDelete, onAction, onRemoveAplication, onShowCandidates, onComplete, actionLabel = "Aplicar", showInProgressStatus = true }) {
  const statusClass = {
    Pendente: "bg-amber-50 text-amber-700",
    Aprovado: "bg-emerald-50 text-emerald-700",
    Recusado: "bg-rose-50 text-rose-700",
  }[job.flag_pendencia] || "bg-slate-100 text-slate-600";
  const { isCompleted, isExpired, isInProgress } = getJobStatus(job);
  const salary = job.salary != null && job.salary !== "" && Number.isFinite(Number(job.salary))
    ? Number(job.salary).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 2 })
    : "A combinar";
  const hasActions = onEdit || onDelete || onAction || onRemoveAplication || onShowCandidates || onComplete;
  const requirements = normalizeRequirements(job.requirements);

  return (
    <article className="surface flex h-full min-w-0 flex-col p-5 transition-shadow hover:shadow-md sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
          <BriefcaseBusiness size={21} aria-hidden="true" />
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">

          {isExpired && <span className={`status-badge bg-red-100 text-red-600`}>
            <IoMdClose size={15} />Expirado
          </span>}

          {(showInProgressStatus && isInProgress) && <span className={`status-badge bg-yellow-100 text-yellow-700`}>
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            Em andamento
          </span>}

          {isCompleted && <span className="status-badge bg-emerald-50 text-emerald-700">
            <CheckCircle2 size={12} />Concluído
          </span>}
        </div>
      </div>
      {job.category && <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-blue-600">
        {job.category}
      </p>}
      <h3 className="break-words text-lg font-bold leading-snug text-slate-800">
        {job.title}
      </h3>
      <p className="mb-5 mt-3 line-clamp-3 text-sm leading-relaxed text-slate-500">
        {job.description}
      </p>
      {requirements.length > 0 && (
        <section className="mb-5" aria-label="Requisitos da vaga">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Requisitos
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {requirements.slice(0, 4).map((requirement) => (
              <li
                key={requirement}
                className="max-w-full break-words rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
              >
                {requirement}
              </li>
            ))}
            {requirements.length > 4 && (
              <li className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                +{requirements.length - 4} mais
              </li>
            )}
          </ul>
        </section>
      )}
      <div className="mt-auto space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-500">
        {job.location && <p className="flex items-start gap-2">
          <MapPin size={15} className="shrink-0 text-slate-400" aria-hidden="true" />
          <span className="break-words">
            {job.location}
          </span>
        </p>}
        {job.data_final && <p className="flex items-center gap-2">
          <CalendarDays size={15} className="shrink-0 text-slate-400" aria-hidden="true" />
          <span>Inscrições até {formatDisplayDate(job.data_final)}</span>
        </p>}
        <div className="flex flex-wrap items-end justify-between gap-3 pt-2">
          <div>
            <p className="mb-1 text-[11px] text-slate-400">Remuneração</p>
            <p className="text-lg font-bold tracking-tight text-slate-800">
              {salary}
            </p>
          </div>
          {isCompleted && job.nota_avaliacao != null && <span className="flex items-center gap-1 text-sm font-semibold text-amber-600"><Star size={15} className="fill-amber-400 text-amber-400" />{Number(job.nota_avaliacao).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} / 5</span>}
        </div>
        {job.user_name && <p className="pt-1 text-[11px] text-slate-400">Publicado por <span className="font-medium text-slate-500">
          {job.user_name}
        </span></p>}
      </div>
      {hasActions && (
        <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
          {!isCompleted && (
            <div>
              {(onShowCandidates && isInProgress) && <button type="button" className="btn-primary w-full !py-2.5" onClick={() => onShowCandidates(job)}><Users size={16} />Ver candidatos</button>}
            </div>
          )}

          {onComplete && <button type="button" className="btn-secondary w-full !border-emerald-200 !text-emerald-700 hover:!bg-emerald-50" onClick={() => onComplete(job)}><CheckCircle2 size={16} />Concluir projeto</button>}
          {(onEdit || onDelete) &&
            <div className="flex gap-2">
              {(onEdit && !isCompleted) && <button type="button" className="btn-secondary flex-1 !py-2" onClick={() => onEdit(job)}><Pencil size={14} />Editar</button>}

              {(onDelete) && <button type="button" className="btn-secondary flex-1 !py-2 !text-rose-600 hover:!border-rose-200 hover:!bg-rose-50" onClick={() => onDelete(job)}><Trash2 size={14} />Excluir</button>}

            </div>}
          {onAction && <button type="button" className="btn-primary w-full !py-2.5" onClick={() => onAction(job)}>
            {actionLabel}
            <ArrowUpRight size={17} />
          </button>}
          {onRemoveAplication && <button type="button" className="btn-secondary w-full !py-2.5" onClick={() => onRemoveAplication(job)}>Remover candidatura</button>}
        </div>
      )}
    </article>
  );
}
