import { useState } from "react";
import { Header } from "../../components/Header";
import { Footer } from "../../components/Footer";
import { PageHero } from "../../components/PageHero";
import { Calendario } from "../../components/Calendario";
import { ConfirmarReservaModal } from "../../components/ConfirmarReservaModal";

export const Reservas = () => {
  // O dia fica aqui (no "pai") porque o Calendario escolhe o dia
  // e o ConfirmarReservaModal precisa saber qual foi escolhido
  const [diaSelecionado, setDiaSelecionado] = useState(null);

  return (
    <div className="flex min-h-screen w-full flex-col bg-creme">
      <Header />

      <PageHero
        titulo="Reserve sua mesa"
        subtitulo="Atendimento intimista, com vagas limitadas, só na sexta, no sábado e no domingo."
        passoAtual="reserva"
      />

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-start gap-8 px-6 pb-16 pt-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Calendario diaSelecionado={diaSelecionado} onSelecionarDia={setDiaSelecionado} />
        <ConfirmarReservaModal diaSelecionado={diaSelecionado} />
      </main>

      <Footer />
    </div>
  );
};
