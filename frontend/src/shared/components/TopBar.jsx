import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, matchPath } from "react-router-dom";
import { Bell, CheckCheck, ChevronRight, CircleHelp, X } from "lucide-react";


export default function Topbar({
  notificationCenter,
  user,
  profileName = ""
}) {
  const { items, totalNaoLidas, connected, isLoading, error, refresh, markRead, markAllRead } = notificationCenter;
  const unreadNotifications = items.filter((notification) => !notification.lida);
  const [isOpen, setIsOpen] = useState(false);
  const [pendingId, setPendingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const containerRef = useRef(null);
  const panelRef = useRef(null);
  const bellRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const defaultPageName = {
    "/dashboard": "Visão geral", "/curriculum": "Meu currículo",
    "/vagas-aplicadas": "Minhas candidaturas", "/projetos-concluidos": "Projetos concluídos",
    "/jobs": "Minhas vagas", "/jobs/create": "Publicar vaga", "/chat": "Mensagens",
    "/perfil": "Meu perfil", "/como-funciona": "Como funciona",
  }[pathname] || "Seu espaço";

  const candidateProfileRoute = matchPath(
    "/jobs/:jobId/candidatos/:userId/perfil",
    pathname
  );
  const pageName = candidateProfileRoute
    ? (profileName ? `Perfil de ${profileName}` : "Perfil do candidato")
    : defaultPageName;

  useEffect(() => {
    if (!isOpen) return;
    panelRef.current?.focus();
    const onPointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        bellRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const openNotification = async (notification) => {
    if (pendingId !== null || !connected) return;
    setPendingId(notification.id);
    setActionError("");
    try {
      const saved = await markRead(notification.id);
      if (saved.link?.startsWith("/") && !saved.link.startsWith("//")) navigate(saved.link);
      setIsOpen(false);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setPendingId(null);
    }
  };

  const readAll = async () => {
    if (pendingId !== null || !connected) return;
    setPendingId("all");
    setActionError("");
    try {
      await markAllRead();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setPendingId(null);
    }
  };

  return (
    <header className="relative z-30 flex h-[76px] shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-4 sm:px-6 lg:px-8">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:rounded-lg focus:bg-white focus:p-3">Ir para o conteúdo</a>
      <div className="flex min-w-0 items-center gap-3 text-sm">
        <span className="hidden text-slate-400 sm:block">Espaço de trabalho</span>
        <ChevronRight size={14} className="hidden text-slate-300 sm:block" aria-hidden="true" />
        <span className="truncate font-semibold text-slate-700">
          {pageName}
        </span>
      </div>

      <div ref={containerRef} className="relative flex shrink-0 items-center gap-1 sm:gap-3">
        <button
          type="button"
          className="icon-button"
          aria-label="Como funciona"
          title="Como funciona"
          onClick={() => navigate("/como-funciona")}
        >
          <CircleHelp size={20} aria-hidden="true" />
        </button>
        <button
          ref={bellRef}
          type="button"
          aria-label={`Notificações: ${totalNaoLidas} não lidas`}
          aria-expanded={isOpen}
          aria-controls={isOpen ? "notification-panel" : undefined}
          aria-haspopup="dialog"
          onClick={() => {
            setActionError("");
            setIsOpen((current) => !current);
            if (!isOpen) refresh();
          }}
          className="icon-button relative"
        >
          <Bell size={20} aria-hidden="true" />
          {totalNaoLidas > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-semibold border-2 border-white">
              {totalNaoLidas > 99 ? "99+" : totalNaoLidas}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => navigate("/perfil")}
          aria-label="Abrir meu perfil"
          className="ml-1 hidden items-center gap-3 border-l border-slate-200 pl-5 sm:flex"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
            {user?.name?.charAt(0).toUpperCase() || "W"}
          </span>
          <span className="hidden max-w-32 truncate text-sm font-semibold text-slate-700 xl:block">
            {user?.name?.split(" ")[0]}
          </span>
        </button>
        {isOpen && (
          <div
            ref={panelRef}
            id="notification-panel"
            role="dialog"
            aria-labelledby="notification-title"
            tabIndex={-1}
            className="absolute right-0 top-14 w-96 max-w-[calc(100vw-6rem)] rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden focus:outline-none"
          >
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
              <div>
                <h2 id="notification-title" className="font-semibold text-gray-900">Notificações</h2>
                <p className="text-xs text-gray-500">{totalNaoLidas} não lidas</p>
              </div>
              <button
                type="button"
                aria-label="Fechar notificações"
                onClick={() => { setIsOpen(false); bellRef.current?.focus(); }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {totalNaoLidas > 0 && (
              <button
                type="button"
                onClick={readAll}
                disabled={!connected || pendingId !== null}
                className="flex w-full items-center gap-2 px-4 py-3 text-sm text-blue-700 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCheck size={17} aria-hidden="true" />
                {pendingId === "all" ? "Marcando..." : "Marcar todas como lidas"}
              </button>
            )}

            {(error || actionError) && (
              <div role="alert" className="m-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                <p>
                  {actionError || error}
                </p>
                {connected && (
                  <button type="button" onClick={() => { setActionError(""); refresh(); }} className="mt-2 font-medium underline">
                    Atualizar lista
                  </button>
                )}
              </div>
            )}

            <div className="max-h-[60vh] overflow-y-auto" aria-busy={isLoading}>
              {isLoading && unreadNotifications.length === 0 && <p className="p-6 text-sm text-gray-500">Carregando notificações...</p>}
              {!isLoading && !error && unreadNotifications.length === 0 && <p className="p-6 text-center text-sm text-gray-500">Nenhuma notificação não lida.</p>}
              {unreadNotifications.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() => openNotification(notification)}
                  disabled={!connected || pendingId !== null}
                  className="flex w-full items-start gap-3 border-t border-gray-100 px-4 py-3 text-left transition-colors disabled:opacity-60 disabled:cursor-not-allowed bg-blue-50 hover:bg-blue-100"
                >
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block break-words text-sm text-gray-800 font-semibold">
                      {notification.titulo}
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      {new Date(notification.criada_em).toLocaleString("pt-BR")}
                      {" · Não lida"}
                    </span>
                    {pendingId === notification.id && <span className="block text-xs text-blue-600 mt-1">Abrindo...</span>}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
