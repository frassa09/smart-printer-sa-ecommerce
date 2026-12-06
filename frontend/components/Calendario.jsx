import { useState, useEffect } from "react";
import { CalendarDays, Check, Clock } from "lucide-react";
import { api } from "../src/services/api";
import { formatarDataISO } from "../src/utils/formatarData";

// Dias em que o restaurante abre. "somarDias" é quantos dias depois da sexta ele cai.
const DIAS_ABERTOS = [
  { nome: "Sexta-feira", sigla: "SEX", horario: "19h00 às 23h30", somarDias: 0 },
  { nome: "Sábado", sigla: "SÁB", horario: "19h00 às 23h30", somarDias: 1 },
  { nome: "Domingo", sigla: "DOM", horario: "12h30 às 22h00", somarDias: 2 },
];

export const Calendario = ({ diaSelecionado, onSelecionarDia }) => {
  // 0 = este fim de semana, 1 = próximo fim de semana
  const [semanaSelecionada, setSemanaSelecionada] = useState(0);
  // Guarda as vagas de cada dia, ex: { '2024-10-18': 4, '2024-10-19': 5 }
  const [vagas, setVagas] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const dias = montarDiasDoFimDeSemana(semanaSelecionada);
  const diasDaOutraSemana = montarDiasDoFimDeSemana(semanaSelecionada === 0 ? 1 : 0);

  // Sempre que trocar a semana, busca no backend quantas mesas sobram em cada dia
  useEffect(() => {
    const buscarVagas = async () => {
      setLoading(true);
      setError("");
      const resultado = {};

      try {
        for (const dia of montarDiasDoFimDeSemana(semanaSelecionada)) {
          const res = await api.get(`/reservas/disponibilidade/${dia.data}`);
          resultado[dia.data] = res.data.mesasDisponiveis;
        }
        setVagas(resultado);
      } catch (err) {
        console.error("Erro ao buscar disponibilidade:", err);
        setError("Não foi possível carregar as vagas. Verifique se o servidor está rodando.");
      } finally {
        setLoading(false);
      }
    };

    buscarVagas();
  }, [semanaSelecionada]);

  const diasAbertos = dias.filter((dia) => !dia.passou && vagas[dia.data] > 0).length;

  return (
    <section aria-label="Escolha do dia" className="rounded-xl border border-linha bg-papel p-6">
      {/* Título + botões para trocar de fim de semana */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl text-carvao">Escolha o dia</h2>
          <p className="mt-1 flex items-center gap-2 text-sm text-texto-suave">
            <CalendarDays size={15} className="text-tijolo" />
            {semanaSelecionada === 0 ? "Este fim de semana" : "Próximo fim de semana"} · {dias[0].mesAno} ·{" "}
            {diasAbertos} {diasAbertos === 1 ? "dia aberto" : "dias abertos"}
          </p>
        </div>
        <div role="group" aria-label="Fim de semana" className="flex rounded-full bg-creme p-1 text-sm">
          {[0, 1].map((semana) => {
            const diasDoBotao = semana === semanaSelecionada ? dias : diasDaOutraSemana;
            const ativo = semanaSelecionada === semana;
            return (
              <button
                key={semana}
                aria-pressed={ativo}
                onClick={() => setSemanaSelecionada(semana)}
                className={`rounded-full px-4 py-1.5 transition-colors ${
                  ativo ? "bg-papel text-tijolo shadow-[0_1px_3px_rgba(42,36,32,0.15)]" : "text-texto-suave hover:text-carvao"
                }`}
              >
                <code>
                  {diasDoBotao[0].diaMes} – {diasDoBotao[2].diaMes}
                </code>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-pessego px-3 py-2 text-sm text-tijolo-escuro">
          {error}
        </p>
      )}

      {/* Lista com sexta, sábado e domingo */}
      <div className="mt-6 flex flex-col gap-3">
        {dias.map((dia) => {
          const vagasDoDia = vagas[dia.data];
          const selecionado = diaSelecionado?.data === dia.data;
          // Sem número de vagas (ex: erro ao buscar), o dia também fica bloqueado
          const indisponivel = loading || dia.passou || vagasDoDia === undefined || vagasDoDia === 0;

          let estiloDoCard = "border-linha hover:border-pessego-forte";
          if (selecionado) estiloDoCard = "border-tijolo bg-pessego/50";
          if (indisponivel && !selecionado) estiloDoCard = "border-linha opacity-55";

          return (
            <button
              key={dia.data}
              type="button"
              disabled={indisponivel}
              aria-pressed={selecionado}
              onClick={() => onSelecionarDia(dia)}
              className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed ${estiloDoCard}`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex w-14 shrink-0 flex-col items-center rounded-lg py-1.5 ${
                    selecionado ? "bg-tijolo text-papel" : "bg-creme text-carvao"
                  }`}
                >
                  <span className="text-xs">{dia.sigla}</span>
                  <span className="text-2xl leading-none">{dia.diaDoMes}</span>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xl text-carvao">{dia.nome}</p>
                    {!dia.passou && vagasDoDia > 0 && vagasDoDia <= 5 && (
                      <span className="rounded-full bg-pessego-forte px-2 py-0.5 text-xs text-tijolo-escuro">Poucas vagas</span>
                    )}
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-texto-suave">
                    <Clock size={14} />
                    <code>{dia.horario}</code>
                    <span className="text-tijolo">· {textoDasVagas(dia, vagasDoDia, loading, error)}</span>
                  </p>
                </div>
              </div>

              {selecionado ? (
                <Check size={28} className="shrink-0 rounded-full bg-tijolo p-1 text-papel" aria-hidden="true" />
              ) : (
                !indisponivel && <span className="shrink-0 text-sm text-tijolo">Escolher</span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};

// Texto que aparece ao lado do horário de cada dia
const textoDasVagas = (dia, vagasDoDia, loading, error) => {
  if (dia.passou) return "Encerrado";
  if (error) return "vagas indisponíveis";
  if (loading || vagasDoDia === undefined) return "carregando...";
  if (vagasDoDia === 0) return "Esgotado";
  return `${vagasDoDia} mesas disponíveis`;
};

// Monta os 3 dias (sexta, sábado e domingo) de um fim de semana
// indiceSemana: 0 = este fim de semana, 1 = o próximo
const montarDiasDoFimDeSemana = (indiceSemana) => {
  const sexta = getProximasDuasSextas()[indiceSemana];
  const hoje = formatarDataISO(new Date());

  return DIAS_ABERTOS.map((diaAberto) => {
    const data = new Date(sexta);
    data.setDate(sexta.getDate() + diaAberto.somarDias);

    return {
      ...diaAberto,
      data: formatarDataISO(data), // '2024-10-18'
      diaDoMes: data.getDate(), // 18
      mes: data.toLocaleDateString("pt-BR", { month: "long" }), // 'outubro'
      mesAno: data.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }), // 'outubro de 2024'
      diaMes: data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), // '18/10'
      passou: formatarDataISO(data) < hoje, // dá pra comparar texto porque o formato é AAAA-MM-DD
    };
  });
};

const getProximasDuasSextas = () => {
  const hoje = new Date();
  const diaSemana = hoje.getDay();

  let diasParaSexta = (5 - diaSemana + 7) % 7;

  // Se hoje é sábado ou domingo, o fim de semana atual ainda está aberto,
  // então voltamos para a sexta que acabou de passar
  if (diaSemana === 6) diasParaSexta = -1;
  if (diaSemana === 0) diasParaSexta = -2;

  const primeiraSexta = new Date(hoje);
  primeiraSexta.setDate(hoje.getDate() + diasParaSexta);

  const segundaSexta = new Date(primeiraSexta);
  segundaSexta.setDate(primeiraSexta.getDate() + 7);

  return [primeiraSexta, segundaSexta];
};
