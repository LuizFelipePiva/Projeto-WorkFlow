import { useState } from "react";
import { IoMdClose } from "react-icons/io";
import { toast } from "react-toastify";
import api from "../../../services/api";
import Modal from "../../../shared/components/Modal.jsx";

export default function ForgotPasswordModal({ isOpen, onClose, title, email }) {
  const [emailInput, setEmailInput] = useState(email || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      await api.post("/auth/forgot-password", { email: emailInput });
      toast.success("Solicitação de redefinição processada.");
      setRequestSent(true);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Não foi possível processar o pedido. Tente novamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      contentClassName="max-w-3xl max-h-[90vh] overflow-y-auto"
    >
      <div className="shrink-0 px-5 pt-5 sm:px-7 sm:pt-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold text-slate-800 sm:text-2xl">
            {title || "Esqueci minha senha"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="icon-button rounded-full bg-slate-100"
            aria-label="Fechar"
          >
            <IoMdClose size={22} aria-hidden="true" />
          </button>
        </div>

        {requestSent ? (
          <p className="text-center text-slate-600" role="status">
            Se esse endereço estiver cadastrado, você receberá um link para
            redefinir a senha. Verifique sua caixa de entrada.
          </p>
        ) : (
          <form onSubmit={handleForgotPassword}>
            <label htmlFor="forgot-password-email" className="field-label">
              E-mail
            </label>
            <input
              id="forgot-password-email"
              type="email"
              autoComplete="email"
              placeholder="seu@email.com"
              value={emailInput}
              required
              onChange={(event) => setEmailInput(event.target.value)}
              className="field"
            />

            {errorMessage && (
              <p className="mt-3 text-sm text-red-600" role="alert">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary mt-4 w-full !py-3.5"
            >
              {isSubmitting ? "Enviando..." : "Enviar e-mail de recuperação"}
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
}
