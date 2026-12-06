import { useState } from "react";
import { api } from "../src/services/api";
import { Modal } from "./Modal";

const estiloDoCampo =
  "w-full rounded-lg border border-linha bg-papel px-3.5 py-2.5 text-carvao placeholder:text-texto-suave/80 focus:border-tijolo focus:outline-none";

export function LoginModal({ isOpen, onClose, onSwitchToRegister }) {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);

    try {
      const response = await api.post("/auth/login", formData);
      const { token, user } = response.data;

      localStorage.setItem("@Restaurante:token", token);
      localStorage.setItem("@Restaurante:user", JSON.stringify(user));
      window.dispatchEvent(new Event("auth-change"));

      setFormData({ email: "", password: "" });
      onClose(); // continua na mesma tela em que o cliente estava
    } catch (err) {
      if (!err.response) {
        setError("Não foi possível falar com o servidor. Tente de novo em instantes.");
      } else {
        setError(err.response.data?.error || "E-mail ou senha incorretos.");
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} titulo="Entrar">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl text-carvao">Entrar</h1>
          <p className="mt-1 text-sm text-texto-suave">Acesse para reservar sua mesa e adiantar o pedido.</p>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-pessego px-3 py-2 text-sm text-tijolo-escuro">
            {error}
          </p>
        )}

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
            autoComplete="current-password"
            required
            value={formData.password}
            onChange={handleChange}
            className={estiloDoCampo}
          />
        </label>

        <button
          type="submit"
          disabled={enviando}
          className="mt-1 rounded-lg bg-tijolo py-3 text-lg text-papel transition-colors hover:bg-tijolo-escuro disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? "Entrando..." : "Entrar"}
        </button>

        <p className="text-center text-sm text-texto-suave">
          Não tem conta?{" "}
          <button type="button" onClick={onSwitchToRegister} className="text-tijolo underline hover:text-tijolo-escuro">
            Cadastre-se
          </button>
        </p>
      </form>
    </Modal>
  );
}
