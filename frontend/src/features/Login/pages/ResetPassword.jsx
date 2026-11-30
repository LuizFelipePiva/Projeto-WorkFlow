import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../../../services/api";
import AuthLayout from "../../../shared/components/AuthLayout";
import { Eye, EyeOff } from "lucide-react";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("As senhas não coincidem.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post("/auth/reset-password", { token, password });
      setIsComplete(true);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
        "Não foi possível redefinir a senha. Solicite um novo link."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <p className="eyebrow mb-3 text-blue-600">Recuperação de acesso</p>
      <h1 className="text-3xl font-bold text-slate-900">Criar nova senha</h1>

      {!token ? (
        <div className="mt-6 space-y-4">
          <p className="text-sm text-red-600">
            O link está incompleto ou inválido. Solicite uma nova redefinição.
          </p>
          <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-800">
            Voltar ao login
          </Link>
        </div>
      ) : isComplete ? (
        <div className="mt-6 space-y-4">
          <p className="text-sm text-slate-600">
            Sua senha foi alterada. Agora você pode entrar com a nova senha.
          </p>
          <Link to="/login" className="btn-primary inline-flex !py-3.5">
            Ir para o login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="reset-password" className="field-label">
              Nova senha
            </label>
            <div className="relative">
              <input
                id="reset-password"
                type={mostrarSenha ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Digite a nova senha"
                className="field"
              />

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

          <div>
            <label htmlFor="reset-password-confirm" className="field-label">
              Confirmar nova senha
            </label>

            <div className="relative">
              <input
                id="reset-password-confirm"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Digite a senha novamente"
                className="field"
              />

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

          {errorMessage && (
            <p className="text-sm text-red-600" role="alert">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full !py-3.5"
          >
            {isSubmitting ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
