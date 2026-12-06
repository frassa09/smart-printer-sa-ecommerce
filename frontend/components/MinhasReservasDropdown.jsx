import { useEffect, useRef, useState } from "react";
import { Calendar, ChevronDown, Clock } from "lucide-react";
import { api } from "../src/services/api";

// Texto e cor de cada status que vem do backend
const STATUS = {
  CONFIRMED: { texto: "Confirmada", cor: "text-oliva" },
  CANCELLED: { texto: "Cancelada", cor: "text-tijolo" },
  COMPLETED: { texto: "Concluída", cor: "text-texto-suave" },
};

export const MinhasReservasDropdown = () => {
  const [aberto, setAberto] = useState(false);
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const caixaRef = useRef(null);

  // Fecha ao clicar fora ou apertar Esc
  useEffect(() => {
    if (!aberto) return;
    const clicouFora = (e) => caixaRef.current && !caixaRef.current.contains(e.target) && setAberto(false);
    const apertouEsc = (e) => e.key === "Escape" && setAberto(false);
    document.addEventListener("mousedown", clicouFora);
    document.addEventListener("keydown", apertouEsc);
    return () => {
      document.removeEventListener("mousedown", clicouFora);
      document.removeEventListener("keydown", apertouEsc);
    };
  }, [aberto]);

  const fetchReservas = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/reservas/minhas");
      setReservas(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Erro ao carregar reservas:", err);
      setError(err.response?.data?.error || "Erro ao carregar suas reservas.");
    } finally {
      setLoading(false);
    }
  };

  const handleAbrirFechar = () => {
    // Busca as reservas toda vez que o menu abre, para mostrar sempre a lista atualizada
    if (!aberto) {
      fetchReservas();
    }
    setAberto(!aberto);
  };

  const handleCancelar = async (id) => {
    if (!confirm("Tem certeza que deseja cancelar esta reserva?")) return;

    try {
      await api.patch(`/reservas/${id}/cancelar`);
      fetchReservas();
    } catch (err) {
      alert(err.response?.data?.error || "Erro ao cancelar reserva.");
    }
  };

  return (
    <div className="relative" ref={caixaRef}>
      <button
        onClick={handleAbrirFechar}
        aria-expanded={aberto}
        aria-label="Minhas reservas"
        className="flex items-center gap-2 rounded-full px-3 py-2 text-carvao transition-colors hover:bg-pessego hover:text-tijolo"
      >
        <Calendar size={18} />
        <span className="hidden xl:inline">Minhas reservas</span>
        <ChevronDown size={16} className={aberto ? "rotate-180 transition-transform" : "transition-transform"} />
      </button>

      {aberto && (
        <div className="absolute right-0 top-12 z-10 w-[min(24rem,calc(100vw-3rem))] rounded-xl border border-linha bg-papel p-4 shadow-[0_18px_40px_-16px_rgba(42,36,32,0.35)] animate-fade-in">

          {loading && <p className="text-sm text-texto-suave">Carregando...</p>}

          {error && <p className="text-sm text-tijolo">{error}</p>}

          {!loading && !error && reservas.length === 0 && (
            <p className="text-sm text-texto-suave">Você ainda não fez nenhuma reserva.</p>
          )}

          {!loading && !error && (
            <ul className="flex flex-col max-h-96 overflow-y-auto divide-y divide-linha">
              {reservas.map((reserva) => {
                const data = new Date(reserva.data);
                const status = STATUS[reserva.status];
                // Só dá pra cancelar reserva confirmada que ainda não aconteceu
                const podeCancelar = reserva.status === "CONFIRMED" && data > new Date();

                return (
                  <li key={reserva.id} className="flex flex-row justify-between items-center py-3">
                    <div>
                      <p className="text-carvao first-letter:uppercase">
                        {data.toLocaleDateString("pt-BR", {
                          weekday: "long",
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-texto-suave">
                        <Clock size={12} />
                        <code>
                          {data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} · Mesa{" "}
                          {reserva.mesa}
                        </code>
                        <code className={status?.cor}>· {status?.texto ?? reserva.status}</code>
                      </div>
                    </div>

                    {podeCancelar && (
                      <button
                        onClick={() => handleCancelar(reserva.id)}
                        className="rounded-md border border-linha px-3 py-1.5 text-xs text-tijolo transition-colors hover:bg-pessego"
                      >
                        Cancelar
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
