import { Link } from "react-router-dom";
import { CalendarCheck } from "lucide-react";

// Mostra, dentro da faixa do cardápio, para qual reserva o pedido vai
export const ReservaAlert = ({ reservas, reservaSelecionada, onTrocarReserva }) => {
  // Sem reserva não dá para fazer pedido antecipado
  if (!reservaSelecionada) {
    return (
      <p className="mt-5 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-tijolo-escuro/60 px-4 py-2.5 text-pessego">
        Para pedir antes de chegar, você precisa de uma reserva.
        <Link to="/" className="text-papel underline hover:text-pessego">
          Reservar mesa
        </Link>
      </p>
    );
  }

  return (
    <div className="mt-5 inline-flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-tijolo-escuro/60 px-4 py-2.5 text-pessego">
      <CalendarCheck size={18} className="text-papel" />
      <span>
        Seu pedido vai para a reserva de <span className="text-papel">{textoDaReserva(reservaSelecionada)}</span>
      </span>

      {/* Só mostra a escolha se o cliente tiver mais de uma reserva */}
      {reservas.length > 1 && (
        <select
          aria-label="Escolher reserva"
          value={reservaSelecionada.id}
          onChange={(e) => onTrocarReserva(Number(e.target.value))}
          className="rounded-md border border-pessego/40 bg-papel px-2 py-1 text-sm text-carvao"
        >
          {reservas.map((reserva) => (
            <option key={reserva.id} value={reserva.id}>
              {textoDaReserva(reserva)}
            </option>
          ))}
        </select>
      )}
    </div>
  );
};

// Ex: 'sex., 04/12 às 19:00 · Mesa 3'
const textoDaReserva = (reserva) => {
  const data = new Date(reserva.data);
  const dia = data.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
  const hora = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${dia} às ${hora} · Mesa ${reserva.mesa}`;
};
