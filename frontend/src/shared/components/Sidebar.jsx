import { createElement, useEffect, useState } from "react";
import { BriefcaseBusiness, CircleHelp, FileUser, LayoutDashboard, LogOut, MessagesSquare, Pin, PinOff, Plus, Send, Trophy, UserRound } from "lucide-react";
import { NavLink } from "react-router-dom";
import Brand from "./Brand";

const navClass = ({ isActive }) => `flex items-center gap-3 overflow-hidden rounded-xl px-3 py-3 text-sm font-medium transition-colors ${isActive ? "bg-blue-600 text-white shadow-lg shadow-indigo-950/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`;

const SIDEBAR_STORAGE_KEY = "workflow.sidebarPinned";

export default function Sidebar({ user, isFreelancer, onLogout }) {
  const [isPinned, setIsPinned] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isPinned));
    } catch (e) {
      throw new Error(e);
    }
  }, [isPinned]);

  const labelClass = `whitespace-nowrap transition-opacity duration-200 motion-reduce:transition-none ${isPinned
    ? "opacity-100"
    : "opacity-0 group-hover/sidebar:opacity-100 group-has-[:focus-visible]/sidebar:opacity-100"
  }`;

  const expandedClass = isPinned
    ? "block"
    : "hidden group-hover/sidebar:block group-has-[:focus-visible]/sidebar:block";

  const links = [
    { to: "/dashboard", label: "Visão geral", icon: LayoutDashboard },
    ...(isFreelancer ? [
      { to: "/curriculum", label: "Meu currículo", icon: FileUser },
      { to: "/vagas-aplicadas", label: "Minhas candidaturas", icon: Send },
      { to: "/projetos-concluidos", label: "Projetos concluídos", icon: Trophy },
    ] : [
      { to: "/jobs", label: "Minhas vagas", icon: BriefcaseBusiness },
      { to: "/jobs/create", label: "Publicar vaga", icon: Plus },
    ]),
    { to: "/chat", label: "Mensagens", icon: MessagesSquare },
  ];

  return (
    <aside className={`group/sidebar flex h-full min-h-0 shrink-0 flex-col overflow-hidden border-r border-white/5 bg-[#121b32] px-2 py-5 transition-[width] duration-300 ease-in-out motion-reduce:transition-none ${isPinned ? "w-64" : "w-[72px] hover:w-64 has-[:focus-visible]:w-64"}`}>
      <div className="mb-8 flex h-10 shrink-0 items-center gap-2">
        <NavLink to="/dashboard" aria-label="Workflow, visão geral" className="min-w-0 flex-1 overflow-hidden">
          <span className={isPinned ? "hidden" : "block group-hover/sidebar:hidden group-has-[:focus-visible]/sidebar:hidden"}>
            <Brand compact />
          </span>
          <span className={expandedClass}>
            <Brand />
          </span>
        </NavLink>
        <button
          type="button"
          onClick={() => setIsPinned((current) => !current)}
          aria-pressed={isPinned}
          aria-controls="sidebar-menu"
          aria-label={isPinned ? "Desafixar menu e abrir ao passar o mouse" : "Manter menu sempre aberto"}
          title={isPinned ? "Desafixar menu" : "Fixar menu aberto"}
          className={`h-8 w-8 shrink-0 rounded-lg hover:bg-white/10 ${expandedClass} ${isPinned ? "bg-white/10 text-indigo-300" : "text-slate-400 hover:text-white"}`}
        >
          {isPinned ? <Pin size={18} className="mx-auto" aria-hidden="true" /> : <PinOff size={18} className="mx-auto" aria-hidden="true" />}
        </button>
      </div>
      <p className={`eyebrow mb-4 px-3 text-slate-500 ${labelClass}`}>Seu espaço de trabalho</p>
      <nav id="sidebar-menu" aria-label="Menu principal" className="min-h-0 flex-1 space-y-2 overflow-x-hidden overflow-y-auto">
        {links.map(({ to, label, icon }) => (
          <NavLink
          key={to}
          to={to}
          end
          aria-label={label}
          title={label}
          className={navClass}
        >
            {createElement(icon, { size: 20, className: "shrink-0", "aria-hidden": true })}
            <span className={`shrink-0 ${labelClass}`}>
            {label}
          </span>
          </NavLink>
        ))}
      </nav>
      <div className="mt-6 shrink-0 space-y-2 border-t border-white/10 pt-4">
        <NavLink
          to="/como-funciona"
          aria-label="Como funciona"
          title="Como funciona"
          className={navClass}
        >
          <CircleHelp size={20} className="shrink-0" />
          <span className={`shrink-0 ${labelClass}`}>Como funciona</span>
        </NavLink>
        <NavLink
          to="/perfil"
          aria-label="Meu perfil"
          title="Meu perfil"
          className={navClass}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-400/15 text-xs font-bold text-indigo-200">
            {user.name?.charAt(0).toUpperCase() || <UserRound size={16} />}
          </span>
          <span className={`min-w-0 flex-1 ${labelClass}`}>
            <span className="block truncate text-xs font-semibold text-white">
              {user.name || "Meu perfil"}
            </span>
            <span className="mt-1 block text-[11px] text-slate-400">
              {isFreelancer ? "Freelancer" : "Contratante"}
            </span>
          </span>
        </NavLink>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Sair da conta"
          title="Sair da conta"
          className="flex w-full items-center gap-3 overflow-hidden rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut size={20} className="shrink-0" />
          <span className={`shrink-0 ${labelClass}`}>Sair da conta</span>
        </button>
      </div>
    </aside>
  );
}
