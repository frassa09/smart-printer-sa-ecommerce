import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CircleCheck, Clock, LogIn, ShieldAlert } from "lucide-react";
import { api } from "../src/services/api";
import { formatarDataPorExtenso } from "../src/utils/formatarData";
import { abrirLogin } from "../src/utils/eventos";

const ITENS_INCLUSOS = [
  "Recepção e boas-vindas do chef",
  "Mesa garantida durante todo o serviço",
  "Sem taxa de reserva antecipada",
];

const estaLogado = () => Boolean(localStorage.getItem("@Restaurante:token"));

export const ConfirmarReservaModal = ({ diaSelecionado }) => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [logado, setLogado] = useState(estaLogado);
  const navigate = useNavigate();

  // Atualiza o botão assim que a pessoa entra ou sai da conta
  useEffect(() => {
    const atualizar = () => setLogado(estaLogado());
    window.addEventListener("auth-change", atualizar);
    return () => window.removeEventListener("auth-change", atualizar);
  }, []);

  const handleConfirmar = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/reservas", { data: diaSelecionado.data });
      alert(`Reserva confirmada! Sua mesa é a número ${res.data.reserva.mesa}.`);
      navigate("/cardapio");
    } catch (err) {
      setError(err.response?.data?.error || "Não foi possível confirmar a reserva. Tente de novo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside
      aria-label="Resumo da reserva"
      className="flex flex-col rounded-xl border border-linha bg-papel p-6 shadow-[0_10px_30px_-18px_rgba(42,36,32,0.4)] lg:sticky lg:top-28"
    >
      <h2 className="text-2xl text-carvao">Sua reserva</h2>
      <p className="mt-1 text-sm text-texto-suave">
        A mesa fica com você e seus convidados durante toda a noite, sem pressa de turno.
      </p>

      {/* Resumo do dia escolhido */}
      <div className="mt-5 rounded-lg bg-pessego p-4">
        {diaSelecionado ? (
          <>
            <p className="text-xl text-carvao first-letter:uppercase">{formatarDataPorExtenso(diaSelecionado.data)}</p>
            <p className="mt-1 flex items-center gap-2 text-sm text-tijolo-escuro">
              <Clock size={14} />
              Atendimento: {diaSelecionado.horario}
            </p>
          </>
        ) : (
          <p className="text-tijolo-escuro">Escolha um dia no calendário para continuar.</p>
        )}
      </div>

      <p className="mt-5 text-sm text-carvao">Incluso na reserva</p>
      <ul className="mt-2 flex flex-col gap-2">
        {ITENS_INCLUSOS.map((item) => (
          <li key={item} className="flex items-center gap-2 text-sm text-texto-suave">
            <CircleCheck size={16} className="shrink-0 text-oliva" />
            {item}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex gap-2 rounded-lg bg-creme p-3 text-sm text-texto-suave">
        <ShieldAlert size={18} className="shrink-0 text-tijolo" />
        <p>
          <span className="text-carvao">Tolerância de 15 minutos.</span> Cancelamento gratuito até 24h antes.
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-pessego px-3 py-2 text-sm text-tijolo-escuro">
          {error}
        </p>
      )}

      {/* Sem login o botão já leva para o login, em vez de dar erro depois */}
      {logado ? (
        <button
          onClick={handleConfirmar}
          disabled={!diaSelecionado || loading}
          className="mt-5 flex h-12 items-center justify-center gap-3 rounded-lg bg-tijolo text-lg text-papel transition-colors hover:bg-tijolo-escuro disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Reservando..." : "Reservar e escolher pratos"}
          <ArrowRight size={20} />
        </button>
      ) : (
        <button
          onClick={abrirLogin}
          className="mt-5 flex h-12 items-center justify-center gap-3 rounded-lg bg-tijolo text-lg text-papel transition-colors hover:bg-tijolo-escuro"
        >
          <LogIn size={20} />
          Entrar para reservar
        </button>
      )}
    </aside>
  );
};
