import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../../services/api";
import AuthLayout from "../../../shared/components/AuthLayout";

import ForgotPasswordModal from "../components/ForgotPasswordModal";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openForgotPasswordModal, setOpenForgotPasswordModal] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const response = await api.post("/auth/login", { email, password });
      toast.success(response.data?.message || "Bem-vindo ao Workflow!");
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao fazer login");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <p className="eyebrow mb-3 text-blue-600">Bem-vindo de volta</p>
      <h1 className="text-3xl font-bold text-slate-900">Seu próximo projeto espera.</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-500">Entre na sua conta e continue de onde parou.</p>
      <form onSubmit={handleLogin} className="mt-8 space-y-5">
        <div>
          <label htmlFor="login-email" className="field-label">E-mail</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="seu@email.com"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="login-password" className="field-label">Senha</label>
          <div className="relative">
            <input
              id="login-password"
              type={mostrarSenha ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Digite sua senha"
              className="field pr-12"
            />

            <button
              type="button"
              className="text-sm text-blue-600 hover:text-blue-800 "
              onClick={() => setOpenForgotPasswordModal(true)}
            >
              Esqueci minha senha
            </button>


            <button
              type="button"
              onClick={() => setMostrarSenha(!mostrarSenha)}
              aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
              className="icon-button absolute right-1 top-1"
            >
              {mostrarSenha ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full !py-3.5">
          {isSubmitting ? <LoaderCircle size={18} className="animate-spin" /> : null}
          {isSubmitting ? "Entrando..." : "Entrar na minha conta"}
          {!isSubmitting && <ArrowRight size={18} />}
        </button>
      </form>
      <p className="mt-7 border-t border-slate-200 pt-6 text-center text-sm text-slate-500">Ainda não tem uma conta? <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-800">Cadastre-se</Link></p>

      {openForgotPasswordModal && (
        <ForgotPasswordModal
          isOpen={openForgotPasswordModal}
          onClose={() => setOpenForgotPasswordModal(false)}
          email={email}
          title = "Esqueci minha senha"
        />
      )}


    </AuthLayout>
  );
}
