import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../services/api";
import Sidebar from "./Sidebar";
import Topbar from "./TopBar";
import { chatSocket } from "../../services/chatSocket";
import useNotifications from "../../features/Notifications/hooks/useNotifications";

const USER_TYPES = {
  FREELANCER: 0,
  CONTRATANTE: 1,
};

const SESSION_EXPIRED_TOAST_ID = "session-expired";

export default function PrivateLayout() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const [profileName, setProfileName] = useState("");

  const notificationCenter = useNotifications(user?.id);

  useEffect(() => {
    let isActive = true;
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return () => {
        isActive = false;
      };
    }

    const loadUser = async () => {
      try {
        const response = await api.get("/auth/me");
        if (isActive) setUser(response.data.user || response.data);
      } catch (err) {
        if (!isActive) return;

        localStorage.removeItem("token");
        toast.error(err.response?.data?.message || "Sessao expirada", {
          toastId: SESSION_EXPIRED_TOAST_ID,
        });
        navigate("/login");
      }
    };

    loadUser();

    return () => {
      isActive = false;
    };
  }, [navigate]);



  useEffect(() => {
    if (!user) return;
    const expireSession = () => {
      chatSocket.disconnect();
      localStorage.removeItem("token");
      toast.error("Sessão expirada. Entre novamente.", {
        toastId: SESSION_EXPIRED_TOAST_ID,
      });
      navigate("/login", { replace: true });
    };
    const onConnectError = (error) => {
      if (error.data?.code === "AUTH_ERROR") expireSession();
    };
    chatSocket.on("chat:session:expired", expireSession);
    chatSocket.on("connect_error", onConnectError);
    chatSocket.connect();
    return () => {
      chatSocket.off("chat:session:expired", expireSession);
      chatSocket.off("connect_error", onConnectError);
      chatSocket.disconnect();
    };
  }, [user, navigate]);

  const handleLogout = () => {
    chatSocket.disconnect();
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (!user) {
    return <div role="status" className="flex min-h-dvh items-center justify-center text-sm text-slate-500"><span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" aria-hidden="true" />Preparando seu espaço de trabalho...</div>;
  }

  const isFreelancer = user.user_type === USER_TYPES.FREELANCER;

  return (
    <div className="flex h-dvh overflow-hidden bg-[#f5f6fa]">
      <Sidebar
        user={user}
        isFreelancer={isFreelancer}
        onLogout={handleLogout}
      />

      <div className="min-h-0 min-w-0 flex-1 flex flex-col">
        <Topbar
          notificationCenter={notificationCenter}
          user={user}
          profileName={profileName}
        />

        <main id="main-content" tabIndex={-1} className="min-h-0 flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto h-full max-w-[1440px]">
            <Outlet
              context={{
                user,
                isFreelancer,
                setProfileName
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
