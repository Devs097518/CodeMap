// frontend/src/app/(client)/dashboard/user/roadmap/[id]/page.tsx
"use client";

import { useState, useEffect, useId, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code,
  Database,
  Info,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { adicionarMeta, buscarRoadmap, removerMeta, Roadmap } from "@/service/roadmap-service";
import { listarTopicosComProgresso, TopicoComProgresso } from "@/service/topico-service";
import { alternarProgressoTopico, alternarProgressoSubitem } from "@/service/progresso-service";
import RecursosBadge from "@/components/RecursoModal";

const COR_BG_PAGINA = "#fdf6e2";
const COR_BG_HEADER = "#fbf1ce";
const COR_BORDA = "#ecdfad";
const COR_LINHA = "#d8c98f";
const COR_ACCENT = "#0C0F4F";

// Lavanda: faixa de título e contorno da área de subtópicos, subtópico selecionado
const COR_LAVANDA_BG = "#f4f2ff";
const COR_LAVANDA_BORDA = "#cfc9f7";
const COR_SELECAO = "#8f89e0";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const semAcento = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const doisDigitos = (n: number) => String(n).padStart(2, "0");

// Ícone da trilha, escolhido pelas palavras do título e das labels
function IconeDaTrilha({ texto }: { texto: string }) {
  const t = semAcento(texto);
  if (/java\s?script|\bjs\b|typescript|node|react/.test(t)) {
    return <span className="text-2xl font-extrabold">JS</span>;
  }
  if (/seguran|cyber|cripto|hack/.test(t)) return <ShieldCheck size={30} />;
  if (/banco|dados|sql|postgres|mongo/.test(t)) return <Database size={30} />;
  if (/logica|program|html|css|web|front|back|algoritm|python/.test(t)) return <Code size={30} />;
  return <BookOpen size={30} />;
}

function mensagemMotivacional(percentual: number) {
  if (percentual >= 100) return "Trilha concluída! Você chegou ao fim, parabéns!";
  if (percentual >= 50) return "Você já passou da metade. Continue assim!";
  if (percentual > 0) return "Pequenos avanços também são progresso!";
  return "Todo grande caminho começa com o primeiro passo!";
}

// Quantos cards cabem por página do carrossel, conforme a largura da tela
function useSubtopicosPorPagina() {
  const [quantidade, setQuantidade] = useState(3);

  useEffect(() => {
    const calcular = () => {
      const largura = window.innerWidth;
      setQuantidade(largura >= 768 ? 3 : largura >= 480 ? 2 : 1);
    };
    calcular();
    window.addEventListener("resize", calcular);
    return () => window.removeEventListener("resize", calcular);
  }, []);

  return quantidade;
}

// ---------------------------------------------------------------------------
// Navbar
// ---------------------------------------------------------------------------

function Navbar() {
  return (
    <header
      className="sticky top-0 z-20 border-b"
      style={{ backgroundColor: COR_BG_HEADER, borderColor: COR_BORDA }}
    >
      <div className="max-w-7xl 2xl:max-w-[90rem] mx-auto flex items-center px-4 sm:px-6 lg:px-8 py-4">
        <Link
          href="/dashboard/user/inicio"
          className="flex items-center gap-2 text-lg hover:gap-3 transition-all"
          style={{ color: COR_ACCENT }}
        >
          <ArrowLeft size={18} />
          voltar ao início
        </Link>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// Carrossel de subtópicos + card de conteúdo do subtópico selecionado
// ---------------------------------------------------------------------------

type Subitem = TopicoComProgresso["subitens"][number];

function BadgeStatus({ estudado }: { estudado: boolean }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
        estudado ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-700"
      }`}
    >
      {estudado && <Check size={12} />}
      {estudado ? "Concluído" : "Disponível"}
    </span>
  );
}

function CarrosselSubtopicos({
  subitens,
  onToggle,
}: {
  subitens: Subitem[];
  onToggle: (id_subitem: number, estudado: boolean) => void;
}) {
  const tituloId = useId();
  const porPagina = useSubtopicosPorPagina();
  const total = subitens.length;
  const concluidos = subitens.filter((s) => s.estudado).length;
  const percentual = total > 0 ? Math.round((concluidos / total) * 100) : 0;

  // Começa no primeiro subtópico ainda não estudado (ou no primeiro, se tudo estiver concluído)
  const [selecionadoId, setSelecionadoId] = useState<number | null>(
    () => (subitens.find((s) => !s.estudado) ?? subitens[0])?.id_subitem ?? null
  );
  // Âncora da página: o carrossel sempre mostra a página que contém este índice
  const [ancora, setAncora] = useState(() => {
    const idx = subitens.findIndex((s) => !s.estudado);
    return idx >= 0 ? idx : 0;
  });

  const selecionado = subitens.find((s) => s.id_subitem === selecionadoId) ?? subitens[0];
  const idxSelecionado = subitens.indexOf(selecionado);

  const inicio = Math.floor(Math.min(ancora, Math.max(total - 1, 0)) / porPagina) * porPagina;
  const fim = Math.min(inicio + porPagina, total);
  const visiveis = subitens.slice(inicio, fim);
  const temPaginacao = total > porPagina;

  return (
    <section
      aria-labelledby={tituloId}
      className="overflow-hidden rounded-xl border bg-white shadow-sm"
      style={{ borderColor: COR_LAVANDA_BORDA }}
    >
      {/* Faixa de título: marca onde começam os subtópicos */}
      <div className="px-4 py-3" style={{ backgroundColor: COR_LAVANDA_BG }}>
        <div className="flex items-center justify-between gap-3">
          <h3 id={tituloId} className="text-sm font-semibold" style={{ color: COR_ACCENT }}>
            Subtópicos da etapa
          </h3>
          <span className="text-xs font-medium text-gray-700">
            {concluidos}/{total} concluídos
          </span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <div
            role="progressbar"
            aria-label="Progresso dos subtópicos da etapa"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentual}
            className="h-1.5 flex-1 overflow-hidden rounded-full"
            style={{ backgroundColor: COR_LAVANDA_BORDA }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${percentual}%`, backgroundColor: COR_ACCENT }}
            />
          </div>
          <span className="w-9 text-right text-xs font-medium text-gray-700">{percentual}%</span>
        </div>
      </div>

      <div className="space-y-4 p-4">
        {/* Conteúdo do subtópico selecionado */}
        <article
          aria-live="polite"
          aria-labelledby={`subtopico-titulo-${selecionado.id_subitem}`}
          className="rounded-lg border border-l-4 bg-white p-4"
          style={{ borderColor: COR_LAVANDA_BORDA, borderLeftColor: COR_SELECAO }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-sky-800">
              Subtópico {doisDigitos(idxSelecionado + 1)}
            </span>
            <BadgeStatus estudado={selecionado.estudado} />
          </div>

          <h4
            id={`subtopico-titulo-${selecionado.id_subitem}`}
            className="mt-3 text-lg font-semibold leading-snug text-gray-900"
          >
            {selecionado.titulo}
          </h4>
          {selecionado.descricao && (
            <p className="mt-2 max-w-3xl whitespace-pre-line text-[15px] leading-relaxed text-gray-700">
              {selecionado.descricao}
            </p>
          )}

          <div className="mt-4 border-t pt-3" style={{ borderColor: COR_LAVANDA_BORDA }}>
            <h5 className="mb-1.5 text-sm font-semibold text-gray-900">Recursos de aprendizagem</h5>
            {/* key força o recarregamento dos recursos ao trocar de subtópico */}
            <RecursosBadge
              key={`recursos-${selecionado.id_subitem}`}
              tipo="subitem"
              id={selecionado.id_subitem}
              readOnly
            />
          </div>
        </article>

        {/* Seletor de subtópicos */}
        <div>
          <div
            role="group"
            aria-label="Escolher subtópico"
            className="grid gap-2.5"
            style={{ gridTemplateColumns: `repeat(${porPagina}, minmax(0, 1fr))` }}
          >
            {visiveis.map((sub, i) => {
              const idx = inicio + i;
              const ativo = sub.id_subitem === selecionado.id_subitem;

              return (
                <div key={sub.id_subitem} className="relative">
                  <button
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => setSelecionadoId(sub.id_subitem)}
                    className={`flex h-full min-h-[5.5rem] w-full flex-col rounded-lg border p-3 pr-11 text-left transition-colors hover:border-[#8f89e0] ${
                      ativo ? "ring-1 ring-[#8f89e0]" : ""
                    }`}
                    style={{
                      backgroundColor: ativo ? COR_LAVANDA_BG : "#ffffff",
                      borderColor: ativo ? COR_SELECAO : "#e4e1f5",
                    }}
                  >
                    <span className="text-xs font-medium text-gray-600">{doisDigitos(idx + 1)}</span>
                    <span className="mt-1 text-sm font-semibold leading-snug text-gray-900">
                      {sub.titulo}
                    </span>
                  </button>

                  {/* Botão de concluir fora do botão de seleção, para não aninhar elementos clicáveis */}
                  <button
                    type="button"
                    aria-pressed={sub.estudado}
                    aria-label={
                      sub.estudado
                        ? `Marcar "${sub.titulo}" como não estudado`
                        : `Marcar "${sub.titulo}" como estudado`
                    }
                    title={sub.estudado ? "Marcar como não estudado" : "Marcar como estudado"}
                    onClick={() => onToggle(sub.id_subitem, !sub.estudado)}
                    className="absolute right-2.5 top-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 transition-colors"
                    style={{
                      backgroundColor: sub.estudado ? COR_ACCENT : "#ffffff",
                      borderColor: sub.estudado ? COR_ACCENT : "#9ca3af",
                    }}
                  >
                    {sub.estudado && <Check size={14} className="text-white" />}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Navegação do carrossel */}
          {temPaginacao && (
            <div className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setAncora(Math.max(0, inicio - porPagina))}
                disabled={inicio === 0}
                className="inline-flex items-center gap-1 rounded-full border bg-white px-3 py-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                style={{ borderColor: COR_LAVANDA_BORDA }}
              >
                <ChevronLeft size={16} />
                Anterior
              </button>

              <span className="text-xs text-gray-600" aria-live="polite">
                {fim - inicio > 1 ? `${inicio + 1}–${fim}` : inicio + 1} de {total} subtópicos
              </span>

              <button
                type="button"
                onClick={() => setAncora(inicio + porPagina)}
                disabled={fim >= total}
                className="inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-medium text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
                style={{ backgroundColor: COR_ACCENT }}
              >
                Próximos
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Página
// ---------------------------------------------------------------------------

export default function RoadmapDetalheClientPage() {
  const params = useParams();
  const roadmapId = Number(params.id);

  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [topicos, setTopicos] = useState<TopicoComProgresso[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [metaAtualizando, setMetaAtualizando] = useState(false);

  // Etapas abertas (a etapa atual abre sozinha na primeira carga)
  const [abertas, setAbertas] = useState<number[]>([]);
  const abertasIniciadas = useRef(false);

  useEffect(() => {
    if (!roadmapId) return;
    Promise.all([buscarRoadmap(roadmapId), listarTopicosComProgresso(roadmapId)])
      .then(([r, t]) => {
        setRoadmap({ ...r, meta: Boolean(r.meta) });
        setTopicos(t);
      })
      .catch(() => setErro("Erro ao carregar roadmap."))
      .finally(() => setLoading(false));
  }, [roadmapId]);

  useEffect(() => {
    if (abertasIniciadas.current || topicos.length === 0) return;
    abertasIniciadas.current = true;
    const atual = topicos.find((t) => !t.estudado);
    if (atual) setAbertas([atual.id_topico]);
  }, [topicos]);

  const alternarAberta = (id_topico: number) =>
    setAbertas((prev) =>
      prev.includes(id_topico) ? prev.filter((id) => id !== id_topico) : [...prev, id_topico]
    );

  const handleToggleTopico = async (id_topico: number, estudado: boolean) => {
    setTopicos((prev) =>
      prev.map((t) => (t.id_topico === id_topico ? { ...t, estudado } : t))
    );
    try {
      await alternarProgressoTopico(id_topico, estudado);
    } catch {
      setTopicos((prev) =>
        prev.map((t) => (t.id_topico === id_topico ? { ...t, estudado: !estudado } : t))
      );
      setErro("Erro ao atualizar progresso.");
    }
  };

  const handleToggleSubitem = async (id_topico: number, id_subitem: number, estudado: boolean) => {
    setTopicos((prev) =>
      prev.map((t) =>
        t.id_topico === id_topico
          ? { ...t, subitens: t.subitens.map((s) => (s.id_subitem === id_subitem ? { ...s, estudado } : s)) }
          : t
      )
    );
    try {
      await alternarProgressoSubitem(id_subitem, estudado);
    } catch {
      setTopicos((prev) =>
        prev.map((t) =>
          t.id_topico === id_topico
            ? { ...t, subitens: t.subitens.map((s) => (s.id_subitem === id_subitem ? { ...s, estudado: !estudado } : s)) }
            : t
        )
      );
      setErro("Erro ao atualizar progresso.");
    }
  };

  const handleAlternarMeta = async () => {
    if (!roadmap) return;

    setMetaAtualizando(true);
    setErro(null);
    try {
      if (roadmap.meta) {
        await removerMeta(roadmap.id_roadmap);
      } else {
        await adicionarMeta(roadmap.id_roadmap);
      }
      setRoadmap((atual) => (atual ? { ...atual, meta: !roadmap.meta } : atual));
    } catch {
      setErro(`Não foi possível ${roadmap.meta ? "remover" : "adicionar"} este roadmap às metas.`);
    } finally {
      setMetaAtualizando(false);
    }
  };

  // ----- Dados derivados -----
  const totalItens = topicos.length + topicos.reduce((acc, t) => acc + t.subitens.length, 0);
  const itensConcluidos =
    topicos.filter((t) => t.estudado).length +
    topicos.reduce((acc, t) => acc + t.subitens.filter((s) => s.estudado).length, 0);
  const percentual = totalItens > 0 ? Math.round((itensConcluidos / totalItens) * 100) : 0;

  // A etapa atual é a primeira que ainda não foi concluída
  const etapaAtualId = topicos.find((t) => !t.estudado)?.id_topico ?? null;
  const etapasConcluidas = topicos.filter((t) => t.estudado).length;
  const totalSubtopicos = topicos.reduce((acc, t) => acc + t.subitens.length, 0);

  const continuarDeOndeParou = () => {
    if (etapaAtualId === null) return;
    setAbertas((prev) => (prev.includes(etapaAtualId) ? prev : [...prev, etapaAtualId]));
    setTimeout(() => {
      document
        .getElementById(`etapa-${etapaAtualId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: COR_BG_PAGINA }}>
        <Navbar />
        <main className="max-w-7xl 2xl:max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-10 text-gray-400 text-xl">
          Carregando...
        </main>
      </div>
    );
  }

  if (erro && !roadmap) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: COR_BG_PAGINA }}>
        <Navbar />
        <main className="max-w-7xl 2xl:max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-10 text-red-500">
          {erro}
        </main>
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: COR_BG_PAGINA }}>
        <Navbar />
        <main className="max-w-7xl 2xl:max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-10 text-red-500">
          Roadmap não encontrado.
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ backgroundColor: COR_BG_PAGINA }}>
      {/* Manchas decorativas de fundo */}
      <div
        className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-indigo-200/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-amber-200/40 blur-3xl"
        aria-hidden="true"
      />

      <Navbar />

      <main className="relative max-w-7xl 2xl:max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Cabeçalho da trilha */}
        <section className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-5">
            <span
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
              style={{ backgroundColor: COR_ACCENT }}
            >
              <IconeDaTrilha texto={`${roadmap.titulo} ${roadmap.labels.join(" ")}`} />
            </span>

            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-bold leading-tight text-gray-900">{roadmap.titulo}</h1>
              <button
                type="button"
                aria-pressed={Boolean(roadmap.meta)}
                disabled={metaAtualizando}
                onClick={handleAlternarMeta}
                className={`mt-3 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-wait disabled:opacity-60 ${
                  roadmap.meta
                    ? "border-[#d8c98f] bg-white/60 text-gray-600 hover:bg-white"
                    : "border-transparent text-gray-500 hover:border-[#d8c98f] hover:bg-white/60 hover:text-gray-700"
                }`}
              >
                {roadmap.meta ? <Check size={16} /> : <Plus size={16} />}
                {metaAtualizando
                  ? "Salvando..."
                  : roadmap.meta
                    ? "Remover das minhas metas"
                    : "Adicionar às minhas metas"}
              </button>
              {roadmap.descricao && (
                <p className="mt-1.5 max-w-2xl whitespace-pre-line text-base leading-relaxed text-gray-700">
                  {roadmap.descricao}
                </p>
              )}

              {totalItens > 0 && (
                <div className="mt-4 max-w-md">
                  <div className="mb-1.5 flex items-center justify-between text-sm text-gray-500">
                    <span>Progresso da trilha</span>
                    <span className="font-semibold" style={{ color: COR_ACCENT }}>
                      {percentual}%
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percentual}
                    className="h-2 overflow-hidden rounded-full"
                    style={{ backgroundColor: COR_BORDA }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${percentual}%`, backgroundColor: COR_ACCENT }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Cartão motivacional */}
          <div className="hidden shrink-0 -rotate-2 items-center gap-3 rounded-2xl border border-[#ece3c6] bg-white/80 px-5 py-4 shadow-md lg:flex">
            <Sparkles size={22} className="text-indigo-500" />
            <p className="max-w-[11rem] text-sm italic leading-snug text-gray-700">
              {mensagemMotivacional(percentual)}
            </p>
          </div>
        </section>

        {erro && <p className="mb-4 text-center text-sm text-red-500">{erro}</p>}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
          {/* Linha do tempo das etapas */}
          <div>
            {topicos.length === 0 ? (
              <p className="text-center text-gray-400">Nenhum tópico disponível ainda.</p>
            ) : (
              <div className="flex flex-col gap-8">
                {topicos.map((topico, idx) => {
                  const ultimaEtapa = idx === topicos.length - 1;
                  const aberta = abertas.includes(topico.id_topico);
                  const ehAtual = topico.id_topico === etapaAtualId;

                  return (
                    <div
                      key={topico.id_topico}
                      id={`etapa-${topico.id_topico}`}
                      className="relative scroll-mt-24 pl-16"
                    >
                      {!ultimaEtapa && (
                        <div
                          className="absolute left-5 top-[3.25rem] -bottom-8 w-0.5"
                          style={{ backgroundColor: COR_LINHA }}
                        />
                      )}

                      <button
                        onClick={() => handleToggleTopico(topico.id_topico, !topico.estudado)}
                        aria-pressed={topico.estudado}
                        title={topico.estudado ? "Marcar como não estudado" : "Marcar como estudado"}
                        className={`absolute left-0 top-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 transition-all ${
                          ehAtual ? "ring-4 ring-[#cfc9f7]" : ""
                        }`}
                        style={{
                          backgroundColor: topico.estudado ? COR_ACCENT : COR_BG_PAGINA,
                          borderColor: COR_ACCENT,
                        }}
                      >
                        {topico.estudado ? (
                          <Check size={18} className="text-white" />
                        ) : (
                          <span className="text-sm font-semibold" style={{ color: COR_ACCENT }}>
                            {idx + 1}
                          </span>
                        )}
                      </button>

                      <div
                        className="relative overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors"
                        style={{ borderColor: aberta ? COR_ACCENT : "#ece3c6" }}
                      >
                        {/* Faixa lateral: a etapa aberta é o bloco principal da tela */}
                        {aberta && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 w-1.5"
                          />
                        )}

                        {/* Cabeçalho da etapa (abre e fecha) */}
                        <button
                          type="button"
                          aria-expanded={aberta}
                          aria-controls={`conteudo-${topico.id_topico}`}
                          onClick={() => alternarAberta(topico.id_topico)}
                          className="block w-full px-5 pb-2 pt-5 text-left"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-sky-800">
                              etapa {idx + 1}
                            </span>

                            <span className="flex items-center gap-2">
                              {topico.estudado ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                                  <Check size={12} />
                                  Concluída
                                </span>
                              ) : ehAtual ? (
                                <span className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-800">
                                  Em andamento
                                </span>
                              ) : null}
                              <ChevronDown
                                size={20}
                                className={`text-gray-500 transition-transform ${aberta ? "rotate-180" : ""}`}
                              />
                            </span>
                          </div>

                          <h2
                            className="mt-3 text-xl font-bold leading-tight sm:text-2xl"
                            style={{ color: COR_ACCENT }}
                          >
                            {topico.titulo}
                          </h2>
                          {topico.descricao && (
                            <p className="mt-2 max-w-3xl whitespace-pre-line text-base leading-relaxed text-gray-700">
                              {topico.descricao}
                            </p>
                          )}
                        </button>

                        {/* Recursos da etapa (fora do botão para não aninhar elementos clicáveis) */}
                        <div className="px-5 pb-5">
                          <RecursosBadge tipo="topico" id={topico.id_topico} readOnly />
                        </div>

                        {/* Conteúdo da etapa */}
                        {aberta && (
                          <div
                            id={`conteudo-${topico.id_topico}`}
                            className="border-t px-5 pb-5 pt-5"
                            style={{ borderColor: COR_LINHA }}
                          >
                            {topico.subitens.length > 0 ? (
                              <CarrosselSubtopicos
                                subitens={topico.subitens}
                                onToggle={(id_subitem, estudado) =>
                                  handleToggleSubitem(topico.id_topico, id_subitem, estudado)
                                }
                              />
                            ) : (
                              <p className="text-sm text-gray-700">
                                Esta etapa não tem subtópicos. Estude os recursos e marque a etapa como
                                concluída quando terminar.
                              </p>
                            )}

                            {/* Ação da etapa, fora da área de subtópicos */}
                            <div className="mt-5 flex justify-end">
                              <button
                                type="button"
                                onClick={() => handleToggleTopico(topico.id_topico, !topico.estudado)}
                                className="rounded-full border bg-white px-4 py-2 text-sm font-semibold transition-colors hover:bg-gray-50"
                                style={{ borderColor: COR_ACCENT, color: COR_ACCENT }}
                              >
                                {topico.estudado ? "Desmarcar etapa" : "Marcar etapa como concluída"}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Coluna lateral */}
          <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
            <section className="rounded-2xl border border-[#ece3c6] bg-white/80 p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Sobre esta trilha</h3>
                <Info size={16} className="text-gray-400" />
              </div>

              <dl className="space-y-1 text-sm text-gray-600">
                <div className="flex justify-between">
                  <dt>Etapas</dt>
                  <dd className="font-medium text-gray-800">
                    {etapasConcluidas}/{topicos.length}
                  </dd>
                </div>
                {totalSubtopicos > 0 && (
                  <div className="flex justify-between">
                    <dt>Subtópicos estudados</dt>
                    <dd className="font-medium text-gray-800">
                      {topicos.reduce((acc, t) => acc + t.subitens.filter((s) => s.estudado).length, 0)}/
                      {totalSubtopicos}
                    </dd>
                  </div>
                )}
              </dl>

              {roadmap.labels.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {roadmap.labels.map((label) => (
                    <span
                      key={label}
                      className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs text-indigo-700"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              )}

              {topicos.length > 0 && (
                <>
                  <p className="mb-2 mt-4 text-sm font-semibold text-gray-900">O que você vai aprender:</p>
                  <ul className="space-y-1.5">
                    {topicos.slice(0, 6).map((t) => (
                      <li key={t.id_topico} className="flex items-center gap-2 text-sm text-gray-600">
                        <Check
                          size={14}
                          className="shrink-0"
                          style={{ color: t.estudado ? COR_ACCENT : "#c9c3a8" }}
                        />
                        <span className={t.estudado ? "text-gray-800" : ""}>{t.titulo}</span>
                      </li>
                    ))}
                    {topicos.length > 6 && (
                      <li className="pl-6 text-xs text-gray-400">e mais {topicos.length - 6} etapas</li>
                    )}
                  </ul>
                </>
              )}
            </section>

            <section
              className="rounded-2xl p-5 text-center text-white shadow-md"
              style={{ background: `linear-gradient(135deg, ${COR_ACCENT}, #1f237d)` }}
            >
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
                <Rocket size={22} />
              </span>
              <p className="text-sm font-medium leading-snug">
                {etapaAtualId === null && topicos.length > 0
                  ? "Você concluiu todas as etapas. Parabéns!"
                  : "Continue estudando e alcance seus objetivos!"}
              </p>
              {etapaAtualId !== null && (
                <button
                  type="button"
                  onClick={continuarDeOndeParou}
                  className="mt-4 w-full rounded-xl bg-white px-4 py-2 text-sm font-semibold transition-colors hover:bg-indigo-50"
                  style={{ color: COR_ACCENT }}
                >
                  Continuar de onde parou
                </button>
              )}
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}