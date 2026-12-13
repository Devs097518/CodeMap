// frontend/src/app/(client)/dashboard/user/roadmap/[id]/page.tsx
"use client";

import { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Code,
  Database,
  MapPin,
  Pencil,
  Plus,
  Rocket,
  ShieldCheck,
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

const COR_LAVANDA_BG = "#f4f2ff";
const COR_LAVANDA_BORDA = "#cfc9f7";
const COR_SELECAO = "#8f89e0";
const COR_CONCLUIDO = "#10b981";

// Altura da Navbar (h-16 = 4rem = 64px): o banner e o painel grudam logo abaixo dela
const ALTURA_NAVBAR = 64;

// ATENÇÃO: ajuste para a rota real da página de cadernos do seu projeto.
// O título do nó é enviado em ?assunto= para você pré-preencher a nota, se quiser.
const ROTA_CADERNOS = "/dashboard/user/cadernos";

// ---------------------------------------------------------------------------
// Medidas do mapa (em pixels)
// ---------------------------------------------------------------------------

const PAD = 16;
const ROOT_W = 280;
const ROOT_H = 72; // altura mínima da raiz (cresce conforme o texto)
const ROW_GAP = 28; // espaço entre a raiz e o primeiro tópico
const NODE_W = 150;
const NODE_H = 84; // altura mínima do tópico (cresce conforme o texto)
const SUB_W = 150;
const SUB_H = 44; // altura mínima do subtópico (cresce conforme o texto)
const SUB_GAP = 10;
const GAP_TRONCO = 22; // tronco -> tópico
const GAP_SUB = 32; // tópico -> subtópicos
const GAP_Y = 20; // espaço vertical entre blocos do mesmo lado
const PASSO_MIN = 76; // distância mínima entre tópicos consecutivos (zigue-zague)

// ---------------------------------------------------------------------------
// Tipos e helpers
// ---------------------------------------------------------------------------

type Subitem = TopicoComProgresso["subitens"][number];
type Estado = "concluido" | "atual" | "disponivel";
type Selecao =
  | { tipo: "raiz" }
  | { tipo: "topico"; id: number }
  | { tipo: "subitem"; id: number; idTopico: number };
type Pos = { x: number; y: number; w: number; h: number };
type PosicaoViewport = { left: number; width: number };
type ElementosFixos = {
  topoNavbar: number;
  alturaBanner: number;
  areaRolagem: PosicaoViewport;
  banner: PosicaoViewport;
  painel: PosicaoViewport | null;
};
type Lado = "esq" | "dir";

const semAcento = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const doisDigitos = (n: number) => String(n).padStart(2, "0");

function IconeDaTrilha({ texto, tamanho = 30 }: { texto: string; tamanho?: number }) {
  const t = semAcento(texto);
  if (/java\s?script|\bjs\b|typescript|node|react/.test(t)) {
    return <span className="text-2xl font-extrabold">JS</span>;
  }
  if (/seguran|cyber|cripto|hack/.test(t)) return <ShieldCheck size={tamanho} />;
  if (/banco|dados|sql|postgres|mongo/.test(t)) return <Database size={tamanho} />;
  if (/logica|program|html|css|web|front|back|algoritm|python/.test(t)) return <Code size={tamanho} />;
  return <BookOpen size={tamanho} />;
}

function estadoDoTopico(t: TopicoComProgresso, etapaAtualId: number | null): Estado {
  if (t.estudado) return "concluido";
  if (t.id_topico === etapaAtualId) return "atual";
  return "disponivel";
}

const ESTILO_ESTADO: Record<Estado, { borda: string; fundo: string }> = {
  concluido: { borda: COR_CONCLUIDO, fundo: "#ecfdf5" },
  atual: { borda: COR_SELECAO, fundo: COR_LAVANDA_BG },
  disponivel: { borda: "#b8bcdc", fundo: "#ffffff" },
};

// Árvore com tronco central: a raiz fica no topo, o tronco desce pelo meio e os
// tópicos saem alternadamente para a direita e para a esquerda. Os subtópicos de
// cada tópico se abrem para fora, centralizados na altura do tópico.
// `alturas` traz a altura real de cada card (medida no navegador), para que
// nenhum texto fique cortado.
function calcularLayout(topicos: TopicoComProgresso[], alturas: Record<string, number>) {
  const larguraLado = SUB_W + GAP_SUB + NODE_W + GAP_TRONCO;
  const largura = larguraLado * 2 + PAD * 2;
  const troncoX = largura / 2;

  const alturaRaiz = alturas["raiz"] ?? ROOT_H;
  const raiz: Pos = { x: troncoX - ROOT_W / 2, y: PAD, w: ROOT_W, h: alturaRaiz };
  const posicoes: Record<string, Pos> = {};
  const lados: Record<number, Lado> = {};
  const centros: Record<number, number> = {};

  const inicio = PAD + alturaRaiz + ROW_GAP;
  const cursor: Record<Lado, number> = { esq: inicio, dir: inicio };
  let cyAnterior = inicio + NODE_H / 2 - PASSO_MIN;
  let alturaMax = inicio + NODE_H;

  topicos.forEach((t, i) => {
    const lado: Lado = i % 2 === 0 ? "dir" : "esq";
    const alturaTopico = alturas[`t-${t.id_topico}`] ?? NODE_H;
    const alturasSubs = t.subitens.map((s) => alturas[`s-${s.id_subitem}`] ?? SUB_H);
    const alturaSubs =
      alturasSubs.reduce((acc, h) => acc + h, 0) + Math.max(0, alturasSubs.length - 1) * SUB_GAP;
    const alturaBloco = Math.max(alturaTopico, alturaSubs);

    // Cada lado tem sua própria fila, mas a ordem de cima para baixo é mantida
    const cy = Math.max(cursor[lado] + alturaBloco / 2, cyAnterior + PASSO_MIN);
    cyAnterior = cy;
    cursor[lado] = cy + alturaBloco / 2 + GAP_Y;
    alturaMax = Math.max(alturaMax, cy + alturaBloco / 2);

    lados[t.id_topico] = lado;
    centros[t.id_topico] = cy;

    const x = lado === "dir" ? troncoX + GAP_TRONCO : troncoX - GAP_TRONCO - NODE_W;
    posicoes[`t-${t.id_topico}`] = { x, y: cy - alturaTopico / 2, w: NODE_W, h: alturaTopico };

    const subX = lado === "dir" ? x + NODE_W + GAP_SUB : x - GAP_SUB - SUB_W;
    let yAtual = cy - alturaSubs / 2;
    t.subitens.forEach((s, j) => {
      posicoes[`s-${s.id_subitem}`] = { x: subX, y: yAtual, w: SUB_W, h: alturasSubs[j] };
      yAtual += alturasSubs[j] + SUB_GAP;
    });
  });

  return {
    raiz,
    posicoes,
    lados,
    centros,
    troncoX,
    fimTronco: topicos.length > 0 ? cyAnterior : raiz.y + raiz.h,
    largura,
    altura: alturaMax + PAD,
  };
}

// ---------------------------------------------------------------------------
// Navbar
// ---------------------------------------------------------------------------

function Navbar() {
  return (
    <header
      data-roadmap-navbar
      className="sticky top-0 z-20 border-b"
      style={{ backgroundColor: COR_BG_HEADER, borderColor: COR_BORDA }}
    >
      <div className="max-w-7xl 2xl:max-w-[90rem] mx-auto flex h-16 items-center px-4 sm:px-6 lg:px-8">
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
// Nós do mapa
// ---------------------------------------------------------------------------

// Mede a altura real do card e avisa a página, que recalcula o layout
function useMedirAltura(chave: string, aoMedir: (chave: string, altura: number) => void) {
  const ref = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => aoMedir(chave, el.offsetHeight);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, [chave, aoMedir]);

  return ref;
}

function NoRaiz({
  pos,
  titulo,
  texto,
  percentual,
  selecionado,
  onClick,
  aoMedir,
}: {
  pos: Pos;
  titulo: string;
  texto: string;
  percentual: number;
  selecionado: boolean;
  onClick: () => void;
  aoMedir: (chave: string, altura: number) => void;
}) {
  const ref = useMedirAltura("raiz", aoMedir);
  return (
    <button
      ref={ref}
      id="no-raiz"
      type="button"
      onClick={onClick}
      aria-pressed={selecionado}
      title={titulo}
      className="absolute flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-white shadow-md transition-shadow hover:shadow-lg"
      style={{
        left: pos.x,
        top: pos.y,
        width: pos.w,
        minHeight: ROOT_H,
        backgroundColor: COR_ACCENT,
        boxShadow: selecionado ? `0 0 0 4px ${COR_LAVANDA_BORDA}` : undefined,
      }}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10">
        <IconeDaTrilha texto={texto} tamanho={22} />
      </span>
      <span className="min-w-0">
        <span className="block break-words text-sm font-bold leading-snug">{titulo}</span>
        <span className="mt-0.5 block text-[11px] text-white/70">{percentual}% concluído</span>
      </span>
    </button>
  );
}

function NoTopico({
  pos,
  indice,
  topico,
  estado,
  selecionado,
  onClick,
  aoMedir,
}: {
  pos: Pos;
  indice: number;
  topico: TopicoComProgresso;
  estado: Estado;
  selecionado: boolean;
  onClick: () => void;
  aoMedir: (chave: string, altura: number) => void;
}) {
  const chave = `t-${topico.id_topico}`;
  const ref = useMedirAltura(chave, aoMedir);
  const estilo = ESTILO_ESTADO[estado];
  const total = topico.subitens.length;
  const feitos = topico.subitens.filter((s) => s.estudado).length;

  return (
    <button
      ref={ref}
      id={`no-${chave}`}
      type="button"
      onClick={onClick}
      aria-pressed={selecionado}
      title={topico.titulo}
      className="absolute flex flex-col justify-between gap-1.5 rounded-xl border-2 p-3 text-left shadow-sm transition-shadow hover:shadow-md"
      style={{
        left: pos.x,
        top: pos.y,
        width: pos.w,
        minHeight: NODE_H,
        borderColor: estilo.borda,
        backgroundColor: estilo.fundo,
        boxShadow: selecionado ? `0 0 0 4px ${COR_LAVANDA_BORDA}` : undefined,
      }}
    >
      {estado === "atual" && (
        <span
          className="absolute -top-3 right-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white"
          style={{ backgroundColor: COR_SELECAO }}
        >
          <MapPin size={10} />
          Você está aqui
        </span>
      )}

      <span className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: COR_ACCENT }}>
          Etapa {indice + 1}
        </span>
        {estado === "concluido" && (
          <span
            className="flex h-5 w-5 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: COR_CONCLUIDO }}
          >
            <Check size={12} />
          </span>
        )}
      </span>

      <span className="break-words text-sm font-semibold leading-snug text-gray-900">
        {topico.titulo}
      </span>

      <span className="text-[11px] text-gray-600">
        {total > 0 ? `${feitos}/${total} subtópicos` : "Sem subtópicos"}
      </span>
    </button>
  );
}

function NoSubtopico({
  pos,
  sub,
  selecionado,
  onClick,
  aoMedir,
}: {
  pos: Pos;
  sub: Subitem;
  selecionado: boolean;
  onClick: () => void;
  aoMedir: (chave: string, altura: number) => void;
}) {
  const chave = `s-${sub.id_subitem}`;
  const ref = useMedirAltura(chave, aoMedir);

  return (
    <button
      ref={ref}
      id={`no-${chave}`}
      type="button"
      onClick={onClick}
      aria-pressed={selecionado}
      title={sub.titulo}
      className="absolute flex items-center gap-1.5 rounded-lg border px-2 py-2 text-left transition-shadow hover:shadow-md"
      style={{
        left: pos.x,
        top: pos.y,
        width: pos.w,
        minHeight: SUB_H,
        borderColor: sub.estudado ? COR_CONCLUIDO : "#d5d8ec",
        backgroundColor: sub.estudado ? "#ecfdf5" : "#ffffff",
        boxShadow: selecionado ? `0 0 0 3px ${COR_LAVANDA_BORDA}` : undefined,
      }}
    >
      <span
        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2"
        style={{
          borderColor: sub.estudado ? COR_CONCLUIDO : "#9ca3af",
          backgroundColor: sub.estudado ? COR_CONCLUIDO : "#ffffff",
        }}
      >
        {sub.estudado && <Check size={10} className="text-white" />}
      </span>
      <span className="min-w-0 break-words text-xs font-medium leading-snug text-gray-900">
        {sub.titulo}
      </span>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Painel de detalhes (aparece ao clicar em um nó)
// ---------------------------------------------------------------------------

function BadgeStatus({ estado }: { estado: Estado }) {
  if (estado === "concluido") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
        <Check size={12} />
        Concluído
      </span>
    );
  }
  if (estado === "atual") {
    return (
      <span className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-800">
        Em andamento
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
      Disponível
    </span>
  );
}

function Etiqueta({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-sky-800">
      {children}
    </span>
  );
}

// Colunas que se ajustam à largura do painel (1 coluna se estreito, 2 ou mais se largo)
const ESTILO_COLUNAS = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(11rem, 1fr))",
  columnGap: 24,
} as const;

function SecaoResumo({ texto }: { texto?: string | null }) {
  if (!texto) return null;
  return (
    <div
      className="mt-4 rounded-lg border-l-4 p-3"
      style={{ backgroundColor: COR_LAVANDA_BG, borderLeftColor: COR_SELECAO }}
    >
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide" style={{ color: COR_ACCENT }}>
        Em resumo
      </p>
      <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">{texto}</p>
    </div>
  );
}

function SecaoRecursos({ tipo, id }: { tipo: "topico" | "subitem"; id: number }) {
  return (
    <div className="mt-5">
      <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
        <BookOpen size={16} style={{ color: COR_ACCENT }} />
        Recursos para aprender
      </h4>
      {/* key força o recarregamento dos recursos ao trocar de nó */}
      <RecursosBadge key={`${tipo}-${id}`} tipo={tipo} id={id} readOnly />
    </div>
  );
}

function SecaoAnotar({ titulo, rotulo }: { titulo: string; rotulo: string }) {
  return (
    <div className="mt-5 rounded-lg border p-3" style={{ borderColor: COR_LAVANDA_BORDA }}>
      <p className="text-sm font-semibold text-gray-900">Para fixar</p>
      <p className="mt-1 text-sm leading-snug text-gray-600">
        Explique “{titulo}” com as suas palavras e guarde no seu caderno.
      </p>
      <Link
        href={`${ROTA_CADERNOS}?assunto=${encodeURIComponent(titulo)}`}
        className="mt-3 inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-sm font-semibold transition-colors hover:bg-gray-50"
        style={{ borderColor: COR_ACCENT, color: COR_ACCENT }}
      >
        <Pencil size={14} />
        {rotulo}
      </Link>
    </div>
  );
}

// Botão redondo só com ícone (concluir, próximo...), com texto para leitores de tela
function BotaoIcone({
  rotulo,
  onClick,
  ativo = false,
  children,
}: {
  rotulo: string;
  onClick: () => void;
  ativo?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={rotulo}
      title={rotulo}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors hover:bg-gray-50"
      style={
        ativo
          ? { backgroundColor: COR_CONCLUIDO, borderColor: COR_CONCLUIDO, color: "#ffffff" }
          : { backgroundColor: "#ffffff", borderColor: "#6b7280", color: "#6b7280" }
      }
    >
      {children}
    </button>
  );
}

function PainelDetalhe({
  selecao,
  roadmap,
  topicos,
  etapaAtualId,
  percentual,
  onSelecionar,
  onToggleTopico,
  onToggleSubitem,
  onContinuar,
}: {
  selecao: Selecao;
  roadmap: Roadmap;
  topicos: TopicoComProgresso[];
  etapaAtualId: number | null;
  percentual: number;
  onSelecionar: (s: Selecao) => void;
  onToggleTopico: (id_topico: number, estudado: boolean) => void;
  onToggleSubitem: (id_topico: number, id_subitem: number, estudado: boolean) => void;
  onContinuar: () => void;
}) {
  const idTopicoSel =
    selecao.tipo === "topico" ? selecao.id : selecao.tipo === "subitem" ? selecao.idTopico : null;
  const topico = topicos.find((t) => t.id_topico === idTopicoSel);
  const sub =
    selecao.tipo === "subitem"
      ? topico?.subitens.find((s) => s.id_subitem === selecao.id)
      : undefined;
  const idxTopico = topico ? topicos.indexOf(topico) : -1;

  // ----- Subtópico -----
  if (topico && sub) {
    const idxSub = topico.subitens.indexOf(sub);
    const proximo = topico.subitens[idxSub + 1];
    return (
      <div>
        {/* Linha de cima: caminho à esquerda, ações em ícone à direita */}
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelecionar({ tipo: "topico", id: topico.id_topico })}
            className="inline-flex items-center gap-1 pt-2 text-left text-xs text-gray-500 hover:text-gray-800"
          >
            Etapa {idxTopico + 1}: {topico.titulo}
            <ChevronRight size={12} className="shrink-0" />
          </button>

          <div className="flex shrink-0 items-center gap-2">
            <BotaoIcone
              ativo={sub.estudado}
              rotulo={sub.estudado ? "Desmarcar subtópico como concluído" : "Marcar subtópico como concluído"}
              onClick={() => onToggleSubitem(topico.id_topico, sub.id_subitem, !sub.estudado)}
            >
              <Check size={18} />
            </BotaoIcone>
            {proximo && (
              <BotaoIcone
                rotulo="Ir para o próximo subtópico"
                onClick={() =>
                  onSelecionar({ tipo: "subitem", id: proximo.id_subitem, idTopico: topico.id_topico })
                }
              >
                <ChevronRight size={18} />
              </BotaoIcone>
            )}
          </div>
        </div>

        <div className="mt-2">
          <Etiqueta>Subtópico {doisDigitos(idxSub + 1)}</Etiqueta>
        </div>
        <h3 className="mt-3 text-xl font-bold leading-snug" style={{ color: COR_ACCENT }}>
          {sub.titulo}
        </h3>

        <SecaoResumo texto={sub.descricao} />

        <div style={ESTILO_COLUNAS}>
          <SecaoRecursos tipo="subitem" id={sub.id_subitem} />
          <SecaoAnotar titulo={sub.titulo} rotulo="Anotar sobre este subtópico" />
        </div>
      </div>
    );
  }

  // ----- Tópico (etapa) -----
  if (topico) {
    const estado = estadoDoTopico(topico, etapaAtualId);
    const feitos = topico.subitens.filter((s) => s.estudado).length;
    return (
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            <Etiqueta>Etapa {idxTopico + 1}</Etiqueta>
            <BadgeStatus estado={estado} />
          </div>
          <BotaoIcone
            ativo={topico.estudado}
            rotulo={topico.estudado ? "Desmarcar etapa como concluída" : "Marcar etapa como concluída"}
            onClick={() => onToggleTopico(topico.id_topico, !topico.estudado)}
          >
            <Check size={18} />
          </BotaoIcone>
        </div>

        <h3 className="mt-3 text-xl font-bold leading-snug" style={{ color: COR_ACCENT }}>
          {topico.titulo}
        </h3>

        <SecaoResumo texto={topico.descricao} />

        <div style={ESTILO_COLUNAS}>
          <div>
            <SecaoRecursos tipo="topico" id={topico.id_topico} />
            <SecaoAnotar titulo={topico.titulo} rotulo="Anotar sobre esta etapa" />
          </div>

          {topico.subitens.length > 0 && (
            <div className="mt-5">
              <h4 className="mb-2 flex items-center justify-between text-sm font-semibold text-gray-900">
                Subtópicos
                <span className="text-xs font-medium text-gray-500">
                  {feitos}/{topico.subitens.length}
                </span>
              </h4>
              <ul className="space-y-1.5">
                {topico.subitens.map((s, i) => (
                  <li key={s.id_subitem}>
                    <button
                      type="button"
                      onClick={() =>
                        onSelecionar({ tipo: "subitem", id: s.id_subitem, idTopico: topico.id_topico })
                      }
                      className="flex w-full items-center gap-2 rounded-lg border bg-white px-3 py-2 text-left text-sm transition-colors hover:border-[#8f89e0]"
                      style={{ borderColor: "#e4e1f5" }}
                    >
                      <span
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2"
                        style={{
                          borderColor: s.estudado ? COR_CONCLUIDO : "#9ca3af",
                          backgroundColor: s.estudado ? COR_CONCLUIDO : "#ffffff",
                        }}
                      >
                        {s.estudado && <Check size={10} className="text-white" />}
                      </span>
                      <span className="text-xs text-gray-500">{doisDigitos(i + 1)}</span>
                      <span className="text-gray-900">{s.titulo}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ----- Raiz (visão geral da trilha) -----
  const etapasConcluidas = topicos.filter((t) => t.estudado).length;
  const totalSub = topicos.reduce((acc, t) => acc + t.subitens.length, 0);
  const subConcluidos = topicos.reduce((acc, t) => acc + t.subitens.filter((s) => s.estudado).length, 0);

  return (
    <div>
      <Etiqueta>Trilha</Etiqueta>
      <h3 className="mt-3 text-xl font-bold leading-snug" style={{ color: COR_ACCENT }}>
        {roadmap.titulo}
      </h3>

      <SecaoResumo texto={roadmap.descricao} />

      <dl className="mt-4 space-y-1.5 text-sm text-gray-600">
        <div className="flex justify-between">
          <dt>Progresso</dt>
          <dd className="font-medium text-gray-800">{percentual}%</dd>
        </div>
        <div className="flex justify-between">
          <dt>Etapas</dt>
          <dd className="font-medium text-gray-800">
            {etapasConcluidas}/{topicos.length}
          </dd>
        </div>
        {totalSub > 0 && (
          <div className="flex justify-between">
            <dt>Subtópicos estudados</dt>
            <dd className="font-medium text-gray-800">
              {subConcluidos}/{totalSub}
            </dd>
          </div>
        )}
      </dl>

      {roadmap.labels.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {roadmap.labels.map((label) => (
            <span key={label} className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs text-indigo-700">
              {label}
            </span>
          ))}
        </div>
      )}

      <p className="mt-5 text-sm leading-snug text-gray-500">
        Clique em uma etapa ou subtópico do mapa para ver o resumo, os recursos e anotar o que aprendeu.
      </p>

      {etapaAtualId !== null ? (
        <button
          type="button"
          onClick={onContinuar}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-white"
          style={{ backgroundColor: COR_ACCENT }}
        >
          <Rocket size={16} />
          Continuar de onde parou
        </button>
      ) : (
        topicos.length > 0 && (
          <p className="mt-4 text-sm font-medium text-emerald-700">
            Você concluiu todas as etapas. Parabéns!
          </p>
        )
      )}
    </div>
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

  const [selecao, setSelecao] = useState<Selecao>({ tipo: "raiz" });
  const [alturas, setAlturas] = useState<Record<string, number>>({});
  const selecaoIniciada = useRef(false);
  const painelRef = useRef<HTMLElement>(null);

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

  // Na primeira carga, já deixa a etapa atual selecionada
  useEffect(() => {
    if (selecaoIniciada.current || topicos.length === 0) return;
    selecaoIniciada.current = true;
    const atual = topicos.find((t) => !t.estudado);
    if (atual) setSelecao({ tipo: "topico", id: atual.id_topico });
  }, [topicos]);

  // Guarda a altura real de cada card; o layout é recalculado quando ela muda
  const aoMedir = useCallback((chave: string, altura: number) => {
    setAlturas((prev) => (prev[chave] === altura ? prev : { ...prev, [chave]: altura }));
  }, []);

  const layout = useMemo(() => calcularLayout(topicos, alturas), [topicos, alturas]);

  // Altura do banner: o painel e o degradê grudam logo abaixo dele
  const bannerRef = useRef<HTMLElement>(null);
  const bannerSlotRef = useRef<HTMLDivElement>(null);
  const painelSlotRef = useRef<HTMLDivElement>(null);
  const [elementosFixos, setElementosFixos] = useState<ElementosFixos | null>(null);
  const [alturaBanner, setAlturaBanner] = useState(0);
  useLayoutEffect(() => {
    const el = bannerRef.current;
    if (!el) return;
    const medir = () => setAlturaBanner(el.offsetHeight);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, [loading, roadmap]);

  useLayoutEffect(() => {
    const medirPosicoesFixas = () => {
      if (!window.matchMedia("(min-width: 1280px)").matches) {
        setElementosFixos(null);
        return;
      }

      const bannerSlot = bannerSlotRef.current;
      const bannerElement = bannerRef.current;
      const navbar = document.querySelector<HTMLElement>("[data-roadmap-navbar]");
      const areaRolagem = document.querySelector<HTMLElement>("[data-roadmap-scroll-container]");
      if (!bannerSlot || !bannerElement || !navbar || !areaRolagem) return;

      const banner = bannerSlot.getBoundingClientRect();
      const areaRolagemRect = areaRolagem.getBoundingClientRect();
      const alturaBannerFixa = bannerElement.getBoundingClientRect().height;
      const painel = painelSlotRef.current?.getBoundingClientRect();
      const proximaPosicao: ElementosFixos = {
        topoNavbar: navbar.getBoundingClientRect().bottom,
        alturaBanner: alturaBannerFixa,
        areaRolagem: { left: areaRolagemRect.left, width: areaRolagem.clientWidth },
        banner: { left: banner.left, width: banner.width },
        painel: painel ? { left: painel.left, width: painel.width } : null,
      };

      setElementosFixos(proximaPosicao);
    };

    medirPosicoesFixas();
    window.addEventListener("resize", medirPosicoesFixas);
    return () => window.removeEventListener("resize", medirPosicoesFixas);
  }, [alturaBanner, layout.largura, loading, roadmap, topicos.length]);

  // O degradê só aparece depois que a árvore começa a passar por baixo do banner
  const mapaRef = useRef<HTMLElement>(null);
  const [rolou, setRolou] = useState(false);
  useEffect(() => {
    const verificar = () => {
      const el = mapaRef.current;
      if (!el) return;
      setRolou(el.getBoundingClientRect().top < ALTURA_NAVBAR + alturaBanner - 8);
    };
    verificar();
    window.addEventListener("scroll", verificar, { passive: true });
    window.addEventListener("resize", verificar);
    return () => {
      window.removeEventListener("scroll", verificar);
      window.removeEventListener("resize", verificar);
    };
  }, [alturaBanner, loading, roadmap, topicos.length]);

  // Clique no mapa: quando o painel fica abaixo do mapa, leva até ele
  const selecionarNoMapa = (nova: Selecao) => {
    setSelecao(nova);
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      painelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Clique no painel: leva a tela até o nó escolhido
  const selecionarNoPainel = (nova: Selecao) => {
    setSelecao(nova);
    const idNo =
      nova.tipo === "raiz" ? "no-raiz" : nova.tipo === "topico" ? `no-t-${nova.id}` : `no-s-${nova.id}`;
    document
      .getElementById(idNo)
      ?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  };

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

  const continuarDeOndeParou = () => {
    if (etapaAtualId === null) return;
    selecionarNoPainel({ tipo: "topico", id: etapaAtualId });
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

  const textoIcone = `${roadmap.titulo} ${roadmap.labels.join(" ")}`;
  const { raiz, posicoes } = layout;

  // Linhas de ligação entre os nós (SVG)
  const { troncoX, fimTronco, lados, centros } = layout;
  const ligacoes: { d: string; feito: boolean; chave: string }[] = [];

  topicos.forEach((t) => {
    const tp = posicoes[`t-${t.id_topico}`];
    if (!tp) return;
    const lado = lados[t.id_topico];
    const cy = centros[t.id_topico];

    // Tronco -> tópico (traço horizontal curto)
    const xTopico = lado === "dir" ? tp.x : tp.x + tp.w;
    ligacoes.push({ chave: `tr-t-${t.id_topico}`, d: `M ${troncoX} ${cy} H ${xTopico}`, feito: t.estudado });

    // Tópico -> subtópicos: haste curta, barra vertical e um ramo para cada subtópico
    const xSaida = lado === "dir" ? tp.x + tp.w : tp.x;
    const xBarra = xSaida + (lado === "dir" ? GAP_SUB / 2 : -GAP_SUB / 2);
    if (t.subitens.length > 0) {
      ligacoes.push({ chave: `t-haste-${t.id_topico}`, d: `M ${xSaida} ${cy} H ${xBarra}`, feito: t.estudado });
    }
    t.subitens.forEach((s) => {
      const sp = posicoes[`s-${s.id_subitem}`];
      if (!sp) return;
      const xEntrada = lado === "dir" ? sp.x : sp.x + sp.w;
      const sy = sp.y + sp.h / 2;
      ligacoes.push({
        chave: `t-s-${s.id_subitem}`,
        d: `M ${xBarra} ${cy} V ${sy} H ${xEntrada}`,
        feito: s.estudado,
      });
    });
  });
  // Linhas concluídas por último, para ficarem por cima das cinzas
  ligacoes.sort((a, b) => Number(a.feito) - Number(b.feito));

  // Tronco: cinza até o fim e verde até o último tópico concluído
  const concluidos = topicos.filter((t) => t.estudado).map((t) => centros[t.id_topico]);
  const fimConcluido = concluidos.length > 0 ? Math.max(...concluidos) : null;

  return (
    <div className="relative min-h-screen" style={{ backgroundColor: COR_BG_PAGINA, overflowX: "clip" }}>
      <Navbar />

      <main className="relative max-w-7xl 2xl:max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {erro && <p className="mb-4 text-center text-sm text-red-500">{erro}</p>}

        {/* Topo: trilha, progresso, legenda e atalho, em um cartão macio */}
        {elementosFixos && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-[9]"
            style={{
              top: elementosFixos.topoNavbar - 1,
              height: 18,
              left: elementosFixos.areaRolagem.left,
              width: elementosFixos.areaRolagem.width,
              backgroundColor: COR_BG_PAGINA,
            }}
          />
        )}
        <div
          ref={bannerSlotRef}
          className="mb-6"
          style={{ height: elementosFixos ? elementosFixos.alturaBanner : undefined }}
        >
          <section
            ref={bannerRef}
            className="relative overflow-hidden rounded-3xl border bg-white px-5 py-5 shadow-sm sm:px-7"
            style={{
              borderColor: COR_BORDA,
              ...(elementosFixos
                ? {
                    position: "fixed" as const,
                    top: elementosFixos.topoNavbar + 16,
                    left: elementosFixos.banner.left,
                    width: elementosFixos.banner.width,
                    zIndex: 10,
                  }
                : {}),
            }}
          >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -top-12 h-40 w-40 rounded-full bg-amber-200/40 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 right-24 h-40 w-40 rounded-full bg-indigo-200/40 blur-2xl"
          />

          {/* 4 elementos de mesma largura, sempre na mesma linha (1 coluna no celular, 2x2 em telas médias) */}
          <div className="relative grid grid-cols-1 items-center gap-x-5 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
            {/* 1) Trilha */}
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
                style={{ backgroundColor: COR_ACCENT }}
              >
                <IconeDaTrilha texto={textoIcone} tamanho={26} />
              </span>

              <div className="min-w-0 flex-1">
                <h1
                  title={roadmap.titulo}
                  className="break-words text-xl font-bold leading-tight text-gray-900"
                  style={{
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {roadmap.titulo}
                </h1>
                <button
                  type="button"
                  aria-pressed={Boolean(roadmap.meta)}
                  disabled={metaAtualizando}
                  onClick={handleAlternarMeta}
                  className={`mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium text-gray-600 transition-colors disabled:cursor-wait disabled:opacity-60 ${
                    roadmap.meta
                      ? "border-[#d8c98f] bg-white/80 hover:bg-white"
                      : "border-dashed border-[#d8c98f] bg-white/50 hover:bg-white"
                  }`}
                >
                  {roadmap.meta ? <Check size={14} className="shrink-0" /> : <Plus size={14} className="shrink-0" />}
                  <span className="truncate">
                    {metaAtualizando
                      ? "Salvando..."
                      : roadmap.meta
                        ? "Remover das metas"
                        : "Adicionar às metas"}
                  </span>
                </button>
              </div>
            </div>

            {/* 2) Progresso */}
            {totalItens > 0 ? (
              <div className="relative mx-auto mt-6 w-3/4 xl:mt-0">
                <div className="absolute inset-x-0 bottom-full mb-1 flex items-center justify-between text-xs text-gray-500">
                  <span>Progresso</span>
                  <span className="font-semibold" style={{ color: COR_ACCENT }}>
                    {percentual}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Progresso da trilha"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percentual}
                  className="h-6 overflow-hidden rounded-full"
                  style={{ backgroundColor: COR_BORDA }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${percentual}%`, backgroundColor: COR_ACCENT }}
                  />
                </div>
              </div>
            ) : (
              <div aria-hidden="true" />
            )}

            {/* 3) Legenda */}
            <ul
              className="flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border bg-white/70 px-3 py-2 text-[9px] text-gray-600"
              style={{ borderColor: COR_BORDA }}
            >
              <li className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COR_CONCLUIDO }} />
                Concluída
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COR_SELECAO }} />
                Em andamento
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: "#b8bcdc" }} />
                Disponível
              </li>
            </ul>

            {/* 4) Atalho */}
            {etapaAtualId !== null ? (
              <button
                type="button"
                onClick={continuarDeOndeParou}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-white shadow-md transition motion-safe:hover:-translate-y-0.5 hover:shadow-lg"
                style={{ backgroundColor: COR_ACCENT }}
              >
                <Rocket size={15} />
                Continuar de onde parou
              </button>
            ) : (
              <div aria-hidden="true" />
            )}
          </div>
          </section>
        </div>

        {/* Painel de detalhes à esquerda (largo) e a árvore à direita */}
        <div
          className="grid gap-6 xl:grid-cols-[minmax(24rem,1fr)_var(--largura-mapa)]"
          style={
            {
              "--largura-mapa": `${layout.largura}px`,
            } as React.CSSProperties
          }
        >
          {topicos.length === 0 ? (
            <p className="text-center text-gray-400">Nenhum tópico disponível ainda.</p>
          ) : (
            <>
              <div
                ref={painelSlotRef}
                aria-hidden="true"
                className="hidden xl:col-start-1 xl:row-start-1 xl:block"
              />

              {/* Mapa em árvore */}
              <section
                ref={mapaRef}
                aria-label="Mapa da trilha"
                className="min-w-0 xl:col-start-2 xl:row-start-1"
              >
                {/* Degradê transparente: suaviza o corte da árvore sob o banner ao rolar */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none sticky z-[5] -mb-14 hidden h-14 transition-opacity duration-300 xl:block"
                  style={{
                    top: ALTURA_NAVBAR + alturaBanner,
                    opacity: rolou ? 1 : 0,
                    background: `linear-gradient(to bottom, ${COR_BG_PAGINA} 0%, ${COR_BG_PAGINA}cc 40%, ${COR_BG_PAGINA}00 100%)`,
                  }}
                />
          {/* A árvore da trilha, direto sobre a página (rola só em telas estreitas) */}
          <div className="overflow-x-auto pb-4">
            <div className="relative mx-auto" style={{ width: layout.largura, height: layout.altura }}>
              <svg
                width={layout.largura}
                height={layout.altura}
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
              >
                <path
                  d={`M ${troncoX} ${raiz.y + raiz.h} V ${fimTronco}`}
                  fill="none"
                  strokeWidth={2}
                  strokeLinecap="round"
                    strokeLinejoin="round"
                  stroke={COR_LINHA}
                />
                {fimConcluido !== null && (
                  <path
                    d={`M ${troncoX} ${raiz.y + raiz.h} V ${fimConcluido}`}
                    fill="none"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    stroke={COR_CONCLUIDO}
                  />
                )}
                {ligacoes.map((l) => (
                  <path
                    key={l.chave}
                    d={l.d}
                    fill="none"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    stroke={l.feito ? COR_CONCLUIDO : COR_LINHA}
                  />
                ))}
              </svg>

              <NoRaiz
                pos={raiz}
                titulo={roadmap.titulo}
                texto={textoIcone}
                percentual={percentual}
                selecionado={selecao.tipo === "raiz"}
                onClick={() => selecionarNoMapa({ tipo: "raiz" })}
                aoMedir={aoMedir}
              />

              {topicos.map((t, i) => (
                <div key={t.id_topico}>
                  <NoTopico
                    pos={posicoes[`t-${t.id_topico}`]}
                    indice={i}
                    topico={t}
                    estado={estadoDoTopico(t, etapaAtualId)}
                    selecionado={selecao.tipo === "topico" && selecao.id === t.id_topico}
                    onClick={() => selecionarNoMapa({ tipo: "topico", id: t.id_topico })}
                    aoMedir={aoMedir}
                  />
                  {t.subitens.map((s) => (
                    <NoSubtopico
                      key={s.id_subitem}
                      pos={posicoes[`s-${s.id_subitem}`]}
                      sub={s}
                      selecionado={selecao.tipo === "subitem" && selecao.id === s.id_subitem}
                      onClick={() =>
                        selecionarNoMapa({ tipo: "subitem", id: s.id_subitem, idTopico: t.id_topico })
                      }
                      aoMedir={aoMedir}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
              </section>

              {/* Painel de detalhes */}
        <aside
          ref={painelRef}
          aria-live="polite"
          className="scroll-mt-24 self-start xl:col-start-1 xl:row-start-1 rounded-2xl border bg-white p-5 shadow-sm xl:flex xl:flex-col xl:overflow-hidden"
          style={{
            borderColor: COR_LAVANDA_BORDA,
            ...(elementosFixos?.painel
              ? {
                  position: "fixed" as const,
                  top: elementosFixos.topoNavbar + elementosFixos.alturaBanner + 32,
                  left: elementosFixos.painel.left,
                  width: elementosFixos.painel.width,
                  maxHeight: `calc(100vh - ${elementosFixos.topoNavbar + elementosFixos.alturaBanner + 48}px)`,
                  zIndex: 10,
                }
              : {}),
          }}
        >
          <div className="xl:min-h-0 xl:flex-1 xl:overflow-y-auto">
            <PainelDetalhe
              selecao={selecao}
              roadmap={roadmap}
              topicos={topicos}
              etapaAtualId={etapaAtualId}
              percentual={percentual}
              onSelecionar={selecionarNoPainel}
              onToggleTopico={handleToggleTopico}
              onToggleSubitem={handleToggleSubitem}
              onContinuar={continuarDeOndeParou}
            />
          </div>
        </aside>
            </>
          )}
        </div>
      </main>
    </div>
  );
}