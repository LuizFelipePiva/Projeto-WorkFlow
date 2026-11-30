import { createElement, useState } from "react";
import { ArrowRight, BriefcaseBusiness, Eye, EyeOff, LoaderCircle, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../../services/api";
import AuthLayout from "../../../shared/components/AuthLayout";
import { PatternFormat } from 'react-number-format';

export default function Register() {
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [accountType, setAccountType] = useState("freelancer");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (password !== confirmPassword) { toast.error("As senhas não coincidem"); return; }
    setIsSubmitting(true);
    try {
      const response = await api.post("/auth/register", { name, email, password, cpf, cnpj, telefone, accountType, confirmPassword });
      toast.success(response.data?.message || "Registro realizado com sucesso");
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro no registro");
    } finally { setIsSubmitting(false); }
  };

  return (
    <AuthLayout>
      <p className="eyebrow mb-3 text-blue-600">Faça parte do Workflow</p>
      <h1 className="text-3xl font-bold text-slate-900">Vamos construir algo?</h1>
      <p className="mt-3 text-sm text-slate-500">Crie sua conta e conecte-se a novas possibilidades.</p>
      <form onSubmit={handleRegister} className="mt-7 space-y-4">
        <fieldset>
          <legend className="field-label">Como você quer começar?</legend>
          <div className="grid grid-cols-2 gap-3">
            {[{ value: "freelancer", label: "Sou freelancer", description: "Quero encontrar projetos", icon: UserRound }, { value: "contratante", label: "Sou contratante", description: "Quero encontrar talentos", icon: BriefcaseBusiness }].map(({ value, label, description, icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setAccountType(value)}
                aria-pressed={accountType === value}
                className={`rounded-xl border p-3 text-left ${accountType === value ? "border-blue-400 bg-blue-50 text-blue-700 ring-1 ring-blue-400" : "border-slate-200 bg-white text-slate-500 hover:border-blue-200"}`}
              >
                {createElement(icon, { size: 19, className: "mb-2" })}
                <span className="block text-xs font-bold">
                  {label}
                </span>
                <span className="mt-1 block text-[11px]">
                  {description}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="register-name" className="field-label">Nome completo</label>
          <input
            id="register-name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Como podemos chamar você?"
            className="field"
          />
        </div>
        {accountType === "freelancer" && (
          <div>
            <label htmlFor="cpf" className="field-label">CPF</label>
            <PatternFormat
              format="###.###.###-##"
              mask="_"
              id="cpf"
              type="text"
              required
              autoComplete="cpf"
              value={cpf}
              onChange={(event) => setCpf(event.target.value)}
              className="field"
              placeholder="123.456.789-00"
            />
          </div>
        )}

        {accountType === "contratante" && (
          <div>
            <label htmlFor="cnpj" className="field-label">CNPJ</label>
            <PatternFormat
              format="##.###.###/####-##"
              mask="_"
              id="cnpj"
              type="text"
              required
              autoComplete="cnpj"
              value={cnpj}
              valueIsNumericString
              onValueChange={({ value }) => setCnpj(value)}
              className="field"
              placeholder="00.000.000/0000-00"
            />
          </div>
        )}

        <div>
          <label htmlFor="telefone" className="field-label">Telefone</label>
          <PatternFormat
            format={"+55 (##) #####-####"}
            mask="_"
            allowEmptyFormatting
            id="telefone"
            type="tel"
            required
            autoComplete="tel"
            value={telefone}
            valueIsNumericString
            onValueChange={({ value }) => setTelefone(value)}
            className="field"
            placeholder="+55 (00) 0000-0000"
          />
        </div>

        <div>
          <label htmlFor="register-email" className="field-label">E-mail</label>
          <input
            id="register-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="seu@email.com"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="register-password" className="field-label">Senha</label>
          <div className="relative">
            <input
              id="register-password"
              type={mostrarSenha ? "text" : "password"}
              required
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Crie sua senha"
              className="field pr-12"
            />
            <button
              type="button"
              onClick={() => setMostrarSenha(!mostrarSenha)}
              aria-label={mostrarSenha ? "Ocultar senhas" : "Mostrar senhas"}
              className="icon-button absolute right-1 top-1"
            >
              {mostrarSenha ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="register-confirm" className="field-label">Confirmar senha</label>
          <div className="relative">
            <input
              id="register-confirm"
              type={mostrarSenha ? "text" : "password"}
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Digite a senha novamente"
              className="field"
            />
            <button
              type="button"
              onClick={() => setMostrarSenha(!mostrarSenha)}
              aria-label={mostrarSenha ? "Ocultar senhas" : "Mostrar senhas"}
              className="icon-button absolute right-1 top-1"
            >
              {!mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full !py-3.5">
          {isSubmitting ? <LoaderCircle size={18} className="animate-spin" /> : null}
          {isSubmitting ? "Criando conta..." : "Criar minha conta"}
          {!isSubmitting && <ArrowRight size={18} />}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">Já tem uma conta? <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-800">Fazer login</Link></p>
    </AuthLayout>
  );
}
