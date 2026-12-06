import { useState } from "react";
import { Check, Circle } from "lucide-react";
import { api } from "../src/services/api";
import { Modal } from "./Modal";

const estiloDoCampo =
  "w-full rounded-lg border border-linha bg-papel px-3.5 py-2.5 text-carvao placeholder:text-texto-suave/80 focus:border-tijolo focus:outline-none";

// As mesmas regras do backend (schema/auth.schema.js), mostradas enquanto a pessoa digita.
// Antes o cadastro só respondia "Dados inválidos" e ninguém sabia o que corrigir (issues #50 e #76).
const REGRAS_DA_SENHA = [
  { texto: "Pelo menos 8 caracteres", ok: (senha) => senha.length >= 8 },
  { texto: "Pelo menos 1 caractere especial (! @ # $ % ...)", ok: (senha) => /[\W_]/.test(senha) },
];

export function CadastroModal({ isOpen, onClose, onSwitchToLogin }) {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.name.trim().length < 3) {
      setError("O nome deve ter no mínimo 3 caracteres.");
      return;
    }
    const regraQueFalta = REGRAS_DA_SENHA.find((regra) => !regra.ok(formData.password));
    if (regraQueFalta) {
      setError(`A senha precisa ter: ${regraQueFalta.texto.toLowerCase()}.`);
      return;
    }

    setEnviando(true);
    try {
      await api.post("/auth/register", formData);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setFormData({ name: "", email: "", password: "" });
        onSwitchToLogin();
      }, 1500);
    } catch (err) {
      if (!err.response) {
        setError("Não foi possível falar com o servidor. Tente de novo em instantes.");
      } else {
        setError(err.response.data?.error || "Erro ao realizar cadastro.");
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} titulo="Criar conta">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl text-carvao">Criar conta</h1>
          <p className="mt-1 text-sm text-texto-suave">Leva menos de um minuto.</p>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-pessego px-3 py-2 text-sm text-tijolo-escuro">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="rounded-lg bg-oliva/10 px-3 py-2 text-sm text-oliva">
            Conta criada! Agora é só entrar.
          </p>
        )}

        <label className="flex flex-col gap-1.5 text-sm text-carvao">
          Nome completo
          <input
            type="text"
            name="name"
            autoComplete="name"
            required
            value={formData.name}
            onChange={handleChange}
            className={estiloDoCampo}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-carvao">
          E-mail
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={formData.email}
            onChange={handleChange}
            className={estiloDoCampo}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-carvao">
          Senha
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            aria-describedby="regras-da-senha"
            required
            value={formData.password}
            onChange={handleChange}
            className={estiloDoCampo}
          />
        </label>

        <ul id="regras-da-senha" className="-mt-1 flex flex-col gap-1 text-sm">
          {REGRAS_DA_SENHA.map((regra) => {
            const cumprida = regra.ok(formData.password);
            return (
              <li key={regra.texto} className={`flex items-center gap-2 ${cumprida ? "text-oliva" : "text-texto-suave"}`}>
                {cumprida ? <Check size={15} /> : <Circle size={15} />}
                {regra.texto}
              </li>
            );
          })}
        </ul>

        <button
          type="submit"
          disabled={enviando || success}
          className="mt-1 rounded-lg bg-tijolo py-3 text-lg text-papel transition-colors hover:bg-tijolo-escuro disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? "Criando conta..." : "Cadastrar"}
        </button>

        <p className="text-center text-sm text-texto-suave">
          Já tem conta?{" "}
          <button type="button" onClick={onSwitchToLogin} className="text-tijolo underline hover:text-tijolo-escuro">
            Faça login
          </button>
        </p>
      </form>
    </Modal>
  );
}
