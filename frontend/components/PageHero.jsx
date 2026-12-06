import { Link } from "react-router-dom";

// Os dois passos do cliente. Mostrar o caminho deixa claro como reservar
// (issues #30, #33, #35, #38 e #55: "não sei onde faço a reserva").
const PASSOS = [
  { id: "reserva", rota: "/", titulo: "Escolha o dia", texto: "Reserve sua mesa" },
  { id: "cardapio", rota: "/cardapio", titulo: "Monte seu pedido", texto: "Adiante os pratos" },
];

// Faixa colorida no topo das telas do cliente (issues #29, #48 e #54: "site muito branco")
export const PageHero = ({ titulo, subtitulo, passoAtual, children }) => {
  return (
    <section className="bg-tijolo text-papel">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-4xl text-balance sm:text-5xl">{titulo}</h1>
          {subtitulo && <p className="mt-3 text-lg text-pessego">{subtitulo}</p>}
          {children}
        </div>

        {passoAtual && (
          <ol className="grid grid-cols-2 gap-3 lg:flex" aria-label="Como funciona">
            {PASSOS.map((passo, indice) => {
              const atual = passo.id === passoAtual;
              return (
                <li key={passo.id}>
                  <Link
                    to={passo.rota}
                    aria-current={atual ? "step" : undefined}
                    className={`flex h-full items-center gap-3 rounded-xl px-3 py-3 sm:px-4 lg:min-w-44 transition-colors ${
                      atual ? "bg-papel text-carvao" : "bg-tijolo-escuro/60 text-pessego hover:bg-tijolo-escuro"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${
                        atual ? "bg-tijolo text-papel" : "border border-pessego/60"
                      }`}
                    >
                      {indice + 1}
                    </span>
                    <span className="flex flex-col leading-tight">
                      <span>{passo.titulo}</span>
                      <span className={`text-xs ${atual ? "text-texto-suave" : "text-pessego/80"}`}>{passo.texto}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
};
