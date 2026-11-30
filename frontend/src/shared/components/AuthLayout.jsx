import { ArrowUpRight, BriefcaseBusiness, Check, MessagesSquare } from "lucide-react";
import Brand from "./Brand";

export default function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-story">
        <Brand />
        <div className="my-12 max-w-lg">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-indigo-300">Talentos e oportunidades</p>
          <h2 className="text-4xl font-semibold leading-[1.15] xl:text-5xl">Grandes projetos<br />começam com<br /><span className="text-indigo-300">boas conexões.</span></h2>
          <p className="mt-6 max-w-sm text-base leading-relaxed text-slate-300">Encontre a oportunidade certa ou o talento que seu próximo projeto precisa.</p>
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-400/15 text-indigo-300">
                <BriefcaseBusiness size={23} />
              </span>
              <div>
                <p className="font-semibold">Do primeiro contato à entrega</p>
                <p className="mt-1 text-xs text-slate-400">Cada etapa em um só lugar</p>
              </div>
              <ArrowUpRight size={22} className="ml-auto text-indigo-300" />
            </div>
            <div className="mt-6 flex items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs text-slate-300">
              <span className="flex items-center gap-2"><Check size={15} className="text-emerald-300" /> Candidaturas</span>
              <span className="flex items-center gap-2"><MessagesSquare size={15} className="text-indigo-300" /> Chat</span>
              <span className="flex items-center gap-2"><Check size={15} className="text-emerald-300" /> Projetos</span>
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-400">Workflow · Conectando pessoas, construindo possibilidades.</p>
      </aside>
      <main className="auth-form-area">
        <div className="w-full max-w-[420px]">
          <div className="mb-9 lg:hidden">
            <Brand />
          </div>
          {children}
          <p className="mt-8 text-center text-xs text-slate-400">Seu próximo passo profissional começa aqui.</p>
        </div>
      </main>
    </div>
  );
}
