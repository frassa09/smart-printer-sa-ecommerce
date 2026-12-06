import { useState, useEffect, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import { Header } from "../../components/Header";
import { Footer } from "../../components/Footer";
import { PageHero } from "../../components/PageHero";
import { ReservaAlert } from "../../components/ReservaAlert";
import { ProductBox } from "../../components/ProductBox";
import CarrinhoModal from "../../components/CarrinhoModal";
import { api } from "../services/api";

const CATEGORIES = [
  { id: "todos", label: "Todos" },
  { id: "ENTRADA", label: "Entradas" },
  { id: "PRATO_PRINCIPAL", label: "Pratos Principais" },
  { id: "SOBREMESA", label: "Sobremesas" },
];

// Soma em centavos para não aparecer "R$ 116.69999999" (issue #28)
const calcularTotal = (itens) =>
  itens.reduce((totalEmCentavos, item) => totalEmCentavos + Math.round(Number(item.preco) * 100) * item.qtd, 0) / 100;

const estaLogado = () => Boolean(localStorage.getItem("@Restaurante:token"));

export const Cardapio = () => {
  // Reservas futuras e confirmadas do cliente (o pedido antecipado vai para uma delas)
  const [reservas, setReservas] = useState([]);
  const [reservaSelecionadaId, setReservaSelecionadaId] = useState(null);
  const [categorySelected, setCategorySelected] = useState("todos");
  const [cardapioItems, setCardapioItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erroCardapio, setErroCardapio] = useState(false);
  const [logado, setLogado] = useState(estaLogado);

  // Itens escolhidos: [{ id, nome, preco, qtd }]
  const [itensPedido, setItensPedido] = useState([]);
  const valorTotal = calcularTotal(itensPedido);

  // Define a quantidade de um prato no pedido. Quantidade 0 tira o prato.
  const definirQuantidade = (prato, qtd) => {
    setItensPedido((atuais) => {
      if (qtd <= 0) return atuais.filter((item) => item.id !== prato.id);
      const existe = atuais.some((item) => item.id === prato.id);
      return existe
        ? atuais.map((item) => (item.id === prato.id ? { ...item, qtd } : item))
        : [...atuais, { ...prato, qtd }];
    });
  };

  const receberPedido = (pedido) => definirQuantidade(pedido, pedido.qtd);
  const alterarQtdItemPedido = (idItem, qtd) => definirQuantidade({ id: idItem }, qtd);

  // Só muda o estado quando a resposta chega (o "carregando" inicial já começa true)
  const buscarCardapio = useCallback(() => {
    api
      .get("/cardapio")
      .then((res) => {
        if (Array.isArray(res.data)) {
          setCardapioItems(res.data);
        } else {
          setCardapioItems([]);
          setErroCardapio(true);
        }
      })
      .catch(() => {
        setCardapioItems([]);
        setErroCardapio(true);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    buscarCardapio();
  }, [buscarCardapio]);

  const tentarDeNovo = () => {
    setLoading(true);
    setErroCardapio(false);
    buscarCardapio();
  };

  // Busca as reservas do cliente. Roda ao abrir a página e de novo quando ele faz login/logout.
  useEffect(() => {
    const carregarReservas = () => {
      setLogado(estaLogado());
      if (!estaLogado()) {
        setReservas([]);
        return;
      }
      api
        .get("/reservas/minhas")
        .then((res) => {
          const agora = new Date();
          const proximas = res.data
            .filter((reserva) => reserva.status === "CONFIRMED" && new Date(reserva.data) > agora)
            .sort((a, b) => new Date(a.data) - new Date(b.data)); // a mais próxima primeiro
          setReservas(proximas);
        })
        .catch(() => setReservas([]));
    };

    carregarReservas();
    window.addEventListener("auth-change", carregarReservas);
    return () => window.removeEventListener("auth-change", carregarReservas);
  }, []);

  // Se o cliente não escolheu nenhuma, usa a reserva mais próxima
  const reservaSelecionada = reservas.find((reserva) => reserva.id === reservaSelecionadaId) || reservas[0];

  // Envia o pedido para o backend. Devolve true se deu certo (o carrinho usa isso para limpar as observações)
  const confirmarPedido = async (observacoes) => {
    if (!reservaSelecionada) return false;

    try {
      const res = await api.post("/pedidos", {
        reservationId: reservaSelecionada.id,
        itens: itensPedido.map((item) => ({ menuItemId: item.id, quantidade: item.qtd })),
        observacoes,
      });

      setItensPedido([]); // esvazia o carrinho
      alert(`Pedido #${res.data.pedido.id} confirmado! Ele estará pronto na sua reserva.`);
      return true;
    } catch (err) {
      alert(err.response?.data?.error || "Não foi possível confirmar o pedido. Tente de novo.");
      return false;
    }
  };

  const filteredItems =
    categorySelected === "todos"
      ? cardapioItems
      : cardapioItems.filter((item) => item.category === categorySelected);

  return (
    <div className="flex min-h-screen w-full flex-col bg-creme">
      <Header qtdItens={itensPedido.length} valor={valorTotal} />

      <PageHero
        titulo="Cardápio antecipado"
        subtitulo="Escolha seus pratos agora e eles ficam prontos quando você chegar."
        passoAtual="cardapio"
      >
        {logado && (
          <ReservaAlert
            reservas={reservas}
            reservaSelecionada={reservaSelecionada}
            onTrocarReserva={setReservaSelecionadaId}
          />
        )}
      </PageHero>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 pb-16 pt-8">
        {/* Abas de categoria */}
        <div role="tablist" aria-label="Categorias" className="flex flex-wrap gap-2 border-b border-linha pb-4">
          {CATEGORIES.map((cat) => {
            const ativa = categorySelected === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={ativa}
                onClick={() => setCategorySelected(cat.id)}
                className={`rounded-full px-4 py-2 transition-colors ${
                  ativa ? "bg-carvao text-papel" : "bg-papel text-carvao hover:bg-pessego hover:text-tijolo"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          {/* Grade de pratos */}
          <section aria-label="Pratos" aria-busy={loading}>
            {loading ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="h-96 animate-pulse rounded-xl bg-papel" />
                ))}
              </div>
            ) : erroCardapio ? (
              // Backend fora do ar: explica e deixa tentar de novo (issues #64, #65 e #77)
              <div className="rounded-xl border border-linha bg-papel px-6 py-12 text-center">
                <p className="text-2xl text-carvao">Não foi possível carregar o cardápio</p>
                <p className="mx-auto mt-2 max-w-md text-texto-suave">
                  O servidor não respondeu. Confira sua conexão e tente de novo em instantes.
                </p>
                <button
                  onClick={tentarDeNovo}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-tijolo px-5 py-2.5 text-papel transition-colors hover:bg-tijolo-escuro"
                >
                  <RefreshCw size={18} />
                  Tentar de novo
                </button>
              </div>
            ) : filteredItems.length > 0 ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-6">
                {filteredItems.map((item) => {
                  const itemNoPedido = itensPedido.find((i) => i.id === item.id);
                  return (
                    <ProductBox
                      key={item.id}
                      qtdAtual={itemNoPedido ? itemNoPedido.qtd : 0}
                      id={item.id}
                      nome={item.title}
                      descricao={item.description}
                      preco={item.price}
                      imagemUrl={item.imageUrl}
                      enviarPedido={receberPedido}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-linha px-6 py-12 text-center">
                <p className="text-2xl text-carvao">Nenhum prato aqui por enquanto</p>
                <p className="mt-2 text-texto-suave">Veja as outras categorias do cardápio.</p>
              </div>
            )}
          </section>

          <CarrinhoModal
            qtd={itensPedido.length}
            itens={itensPedido}
            valorTotal={valorTotal}
            atualizarPedido={alterarQtdItemPedido}
            confirmarPedido={confirmarPedido}
            logado={logado}
            temReserva={Boolean(reservaSelecionada)}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
};
