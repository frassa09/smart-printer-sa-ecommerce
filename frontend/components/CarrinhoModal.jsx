import { useState } from "react";
import { Link } from "react-router-dom";
import { CircleCheck, Minus, Plus, ReceiptText, Trash2 } from "lucide-react";
import { formatarMoeda } from "../src/utils/formatarMoeda";
import { abrirLogin } from "../src/utils/eventos";

// Painel "Itens Pré-Selecionados" ao lado do cardápio
export default function CarrinhoModal({
  qtd = 0,
  itens,
  valorTotal,
  atualizarPedido,
  confirmarPedido,
  logado,
  temReserva,
}) {
  const [observacoes, setObservacoes] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleConfirmar = async () => {
    setEnviando(true);
    // confirmarPedido devolve true se deu certo, aí limpamos as observações
    const deuCerto = await confirmarPedido(observacoes);
    if (deuCerto) setObservacoes("");
    setEnviando(false);
  };

  // O que falta para conseguir fechar o pedido (issues #16, #23, #24, #31, #34 e #53:
  // o botão parecia "não fazer nada" porque ninguém dizia que faltava login ou reserva)
  let pendencia = null;
  if (!logado) {
    pendencia = (
      <p className="text-sm text-texto-suave">
        Para fechar o pedido,{" "}
        <button onClick={abrirLogin} className="text-tijolo underline hover:text-tijolo-escuro">
          entre na sua conta
        </button>
        .
      </p>
    );
  } else if (!temReserva) {
    pendencia = (
      <p className="text-sm text-texto-suave">
        O pedido antecipado fica pronto na sua reserva.{" "}
        <Link to="/" className="text-tijolo underline hover:text-tijolo-escuro">
          Reserve uma mesa
        </Link>{" "}
        para continuar.
      </p>
    );
  }

  return (
    <aside
      aria-label="Itens pré-selecionados"
      className="flex max-h-[calc(100dvh-8rem)] flex-col rounded-xl border border-linha bg-papel shadow-[0_10px_30px_-18px_rgba(42,36,32,0.4)] lg:sticky lg:top-28"
    >
      <div className="flex items-center justify-between gap-3 border-b border-linha p-5">
        <div className="flex items-center gap-2">
          <ReceiptText color="#a23e18" size={26} />
          <h2 className="text-2xl text-carvao">Seu pedido</h2>
        </div>
        <code className="rounded-full bg-pessego-forte px-3 py-1 text-sm text-tijolo-escuro">
          {qtd} {qtd === 1 ? "item" : "itens"}
        </code>
      </div>

      {itens.length === 0 ? (
        <p className="px-5 py-8 text-center text-texto-suave">
          Seu pedido está vazio. Toque em <span className="text-carvao">Adicionar ao pedido</span> nos pratos que quiser.
        </p>
      ) : (
        // Só a lista rola, não a página inteira (issue #58)
        <ul className="min-h-0 flex-1 divide-y divide-linha overflow-y-auto overscroll-contain px-5">
          {itens.map((item) => (
            <li key={item.id} className="animate-fade-in py-4">
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-lg leading-tight text-carvao">{item.nome}</p>
                  <code className="text-sm text-texto-suave">{formatarMoeda(item.preco)} cada</code>
                </div>
                <code className="shrink-0 text-lg text-carvao">
                  {formatarMoeda(Number(item.preco) * Number(item.qtd))}
                </code>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-1 rounded-lg border border-linha p-0.5">
                  <button
                    onClick={() => atualizarPedido(item.id, item.qtd - 1)}
                    aria-label={`Tirar uma porção de ${item.nome}`}
                    className="rounded-md p-1.5 text-tijolo transition-colors hover:bg-pessego"
                  >
                    <Minus size={16} />
                  </button>
                  <code className="w-7 text-center text-carvao">{item.qtd}</code>
                  <button
                    onClick={() => atualizarPedido(item.id, item.qtd + 1)}
                    aria-label={`Adicionar uma porção de ${item.nome}`}
                    className="rounded-md p-1.5 text-tijolo transition-colors hover:bg-pessego"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                {/* Tira o prato inteiro de uma vez (issues #13 e #27) */}
                <button
                  onClick={() => atualizarPedido(item.id, 0)}
                  className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-texto-suave transition-colors hover:bg-pessego hover:text-tijolo"
                >
                  <Trash2 size={15} />
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {qtd > 0 && (
        <div className="flex flex-col gap-4 border-t border-linha p-5">
          <label className="flex flex-col gap-1.5 text-sm text-carvao">
            Observações do pedido
            <textarea
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              maxLength={500}
              rows={2}
              placeholder="Ex: sem cebola no risoto"
              className="resize-none rounded-lg border border-linha bg-creme p-2.5 text-sm placeholder:text-texto-suave/80 focus:border-tijolo focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-between">
            <p className="text-xl text-carvao">Total</p>
            <code className="text-2xl text-tijolo">{formatarMoeda(valorTotal)}</code>
          </div>

          {pendencia}

          <button
            onClick={handleConfirmar}
            disabled={enviando || Boolean(pendencia)}
            className="flex h-12 items-center justify-center gap-3 rounded-lg bg-tijolo text-lg text-papel transition-colors hover:bg-tijolo-escuro disabled:cursor-not-allowed disabled:opacity-50"
          >
            {enviando ? "Enviando..." : "Confirmar pedido"}
            <CircleCheck size={20} />
          </button>
        </div>
      )}
    </aside>
  );
}
