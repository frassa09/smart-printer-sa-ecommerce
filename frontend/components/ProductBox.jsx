import { Minus, Plus, UtensilsCrossed } from "lucide-react";
import { useState } from "react";
import { formatarMoeda } from "../src/utils/formatarMoeda";

// Cartão de um prato do cardápio
export const ProductBox = ({ qtdAtual, id, nome, descricao, preco, imagemUrl, enviarPedido }) => {
  // Se a foto não existir ou falhar, mostra um fundo com ícone em vez de imagem quebrada
  const [fotoFalhou, setFotoFalhou] = useState(false);
  const temFoto = imagemUrl && !fotoFalhou;

  const atualizarPedido = (qtd) => {
    enviarPedido({ id, nome, preco, qtd });
  };

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-xl border bg-papel transition-[border-color,box-shadow] duration-200 hover:shadow-[0_10px_24px_-14px_rgba(42,36,32,0.35)] ${
        qtdAtual > 0 ? "border-tijolo" : "border-linha hover:border-pessego-forte"
      }`}
    >
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-pessego">
        {temFoto ? (
          <img
            className="absolute inset-0 h-full w-full object-cover"
            src={imagemUrl}
            alt={nome}
            loading="lazy"
            onError={() => setFotoFalhou(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-tijolo/50">
            <UtensilsCrossed size={44} strokeWidth={1.5} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-5 p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xl leading-tight text-carvao text-balance">{nome}</h3>
            <code className="shrink-0 whitespace-nowrap text-lg text-tijolo">{formatarMoeda(preco)}</code>
          </div>
          {descricao && <p className="mt-2 text-sm leading-relaxed text-texto-suave">{descricao}</p>}
        </div>

        {qtdAtual > 0 ? (
          <div className="flex items-center justify-between rounded-lg bg-pessego p-1">
            <button
              onClick={() => atualizarPedido(qtdAtual - 1)}
              aria-label={`Tirar uma porção de ${nome}`}
              className="rounded-md p-2 text-tijolo transition-colors hover:bg-papel"
            >
              <Minus size={20} />
            </button>
            <code className="text-carvao">
              {qtdAtual} {qtdAtual === 1 ? "porção" : "porções"}
            </code>
            <button
              onClick={() => atualizarPedido(qtdAtual + 1)}
              aria-label={`Adicionar uma porção de ${nome}`}
              className="rounded-md p-2 text-tijolo transition-colors hover:bg-papel"
            >
              <Plus size={20} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => atualizarPedido(1)}
            className="flex items-center justify-center gap-2 rounded-lg border border-linha py-2.5 text-carvao transition-colors hover:border-tijolo hover:bg-pessego hover:text-tijolo"
          >
            <Plus size={18} />
            Adicionar ao pedido
          </button>
        )}
      </div>
    </article>
  );
};
