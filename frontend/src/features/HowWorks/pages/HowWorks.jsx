import { createElement, useState } from "react";
import { ArrowRight, BriefcaseBusiness, CheckCircle2, FileUser, MessagesSquare, Search, Send, Star, Users } from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";
import PageHeader from "../../../shared/components/PageHeader";

const journeys = {
  freelancer: [
    { icon: FileUser, title: "Apresente seu talento", text: "Preencha seu currículo com sua área de atuação, experiência, habilidades e contato." },
    { icon: Search, title: "Encontre a oportunidade", text: "Explore as vagas disponíveis e filtre por categoria para encontrar seu próximo projeto." },
    { icon: Send, title: "Candidate-se e converse", text: "Envie sua candidatura, acompanhe o status e converse com o contratante pelo chat." },
    { icon: Star, title: "Construa seu histórico", text: "Depois da entrega, acompanhe os projetos concluídos e as avaliações recebidas." },
  ],
  contratante: [
    { icon: BriefcaseBusiness, title: "Publique seu projeto", text: "Descreva sua vaga, os requisitos, a remuneração e o prazo para candidaturas." },
    { icon: Users, title: "Conheça os candidatos", text: "Veja quem se candidatou e analise o currículo e as habilidades de cada profissional." },
    { icon: MessagesSquare, title: "Converse e escolha", text: "Use o chat para alinhar os detalhes do projeto e aprove o candidato selecionado." },
    { icon: CheckCircle2, title: "Conclua e avalie", text: "Ao finalizar o projeto, marque a vaga como concluída e avalie o trabalho entregue." },
  ],
};

export default function HowWorks() {
  const { isFreelancer } = useOutletContext();
  const [role, setRole] = useState(isFreelancer ? "freelancer" : "contratante");
  const navigate = useNavigate();
  return (
    <div className="page-stack pb-6">
      <PageHeader eyebrow="Conheça a plataforma" title="Boas conexões. Grandes possibilidades." description="O Workflow aproxima freelancers e contratantes e acompanha cada etapa de um projeto. Veja como começar." />
      <div className="inline-flex max-w-full gap-1 rounded-xl border border-slate-200 bg-white p-1.5" role="group" aria-label="Escolha o tipo de conta para ver o passo a passo">
        {[{ value: "freelancer", label: "Para freelancers" }, { value: "contratante", label: "Para contratantes" }].map(({ value, label }) => <button
          key={value}
          type="button"
          aria-pressed={role === value}
          onClick={() => setRole(value)}
          className={`rounded-lg px-4 py-2.5 text-sm font-semibold ${role === value ? "bg-blue-600 text-white shadow-sm" : "text-slate-500 hover:bg-slate-50"}`}
        >
          {label}
        </button>)}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-4">
        {journeys[role].map(({ icon, title, text }, index) => <article key={title} className="surface p-6">
          <div className="mb-7 flex items-center justify-between">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              {createElement(icon, { size: 23, "aria-hidden": true })}
            </span>
            <span className="text-3xl font-light text-slate-200">0{index + 1}</span>
          </div>
          <h2 className="text-lg font-bold text-slate-800">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            {text}
          </p>
        </article>)}
      </div>
      <section className="hero-panel flex flex-wrap items-center justify-between gap-5">
        <div>
          <p className="mb-2 text-xs font-semibold text-indigo-300">DA IDEIA À REALIZAÇÃO</p>
          <h2 className="text-xl font-bold">Tudo pronto para o próximo passo?</h2>
          <p className="mt-2 text-sm text-slate-300">
            {isFreelancer ? "Seu talento pode ser exatamente o que um projeto precisa." : "Seu próximo projeto pode começar com uma boa conexão."}
          </p>
        </div>
        <button type="button" onClick={() => navigate(isFreelancer ? "/dashboard" : "/jobs/create")} className="btn-primary">
          {isFreelancer ? "Explorar oportunidades" : "Publicar uma vaga"}
          <ArrowRight size={17} />
        </button>
      </section>
      <section className="surface p-6 sm:p-8"><p className="eyebrow mb-2">Dúvidas frequentes</p><h2 className="mb-5 text-xl font-bold">Bom saber antes de começar</h2>{[
        { question: "Onde acompanho minhas candidaturas?", answer: "No menu Minhas candidaturas, você encontra as vagas em que se inscreveu e os status Pendente, Aprovado ou Recusado. Projetos finalizados aparecem em Projetos concluídos." },
        { question: "Como funciona a conversa entre participantes?", answer: "O contratante pode abrir uma conversa pela lista de candidatos da vaga. Depois disso, os dois participantes acessam o histórico pelo menu Mensagens." },
        { question: "Como recebo avisos sobre novas mensagens?", answer: "O sino no topo da tela reúne as notificações de novas mensagens. Você pode abrir a conversa por ele e marcar os avisos como lidos." },
      ].map(({ question, answer }) => <details key={question} className="group border-t border-slate-100 py-4">
          <summary className="cursor-pointer text-sm font-semibold text-slate-700 marker:text-blue-500">
            {question}
          </summary>
          <p className="mt-3 max-w-3xl pl-4 text-sm leading-relaxed text-slate-500">
            {answer}
          </p>
        </details>)}</section>
    </div>
  );
}
