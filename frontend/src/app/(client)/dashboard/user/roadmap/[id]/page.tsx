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
const COR_LINHA = "#a08f5c"; // "madeira": troncos e galhos que ainda não foram percorridos
const COR_ACCENT = "#0C0F4F";

const COR_LAVANDA_BG = "#f4f2ff";
const COR_LAVANDA_BORDA = "#cfc9f7";
const COR_SELECAO = "#8f89e0";
const COR_CONCLUIDO = "#10b981";

// Anel de seleção em azul-marinho: não se confunde com o lavanda de "em andamento"
const ANEL_SELECAO = `0 0 0 2px ${COR_BG_PAGINA}, 0 0 0 4px ${COR_ACCENT}`;

// ATENÇÃO: ajuste para a rota real da página de cadernos do seu projeto.
// O título do nó é enviado em ?assunto= para você pré-preencher a nota, se quiser.
const ROTA_CADERNOS = "/dashboard/user/cadernos";

// ---------------------------------------------------------------------------
// Medidas do mapa (em pixels)
// ---------------------------------------------------------------------------

const PAD = 16;
const ROOT_W = 300;
const ROOT_H = 60; // altura mínima da raiz (cresce conforme o texto)
const ROW_GAP = 28; // espaço entre a raiz e o primeiro tópico
const NODE_W_MIN = 150; // largura dos cards de tópico: cresce com a tela
const NODE_W_MAX = 260;
const SUB_W_MIN = 150; // largura dos cards de subtópico: cresce com a tela
const SUB_W_MAX = 260;
const NODE_H = 84; // altura mínima do tópico (cresce conforme o texto)
const SUB_GAP = 10;
const GAP_TRONCO = 30; // tronco -> tópico (mínimo; a sobra de largura aumenta um pouco)
const GAP_SUB = 34; // tópico -> subtópicos (mínimo; a sobra de largura aumenta um pouco)
const GAP_Y = 28; // espaço vertical entre blocos do mesmo lado
const PASSO_MIN = 84; // distância mínima entre tópicos consecutivos (zigue-zague)
const LARGURA_MAX_ARVORE = 1600; // em telas muito largas a árvore para de crescer e fica centralizada
const LARGURA_PAINEL = 416; // painel de detalhes (26rem)
const ESPESSURA_GALHO = 3;
const TRECHO_HORIZONTAL_MINIMO = 8;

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
};
type Lado = "esq" | "dir";

const semAcento = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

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
  disponivel: { borda: "#cbbd88", fundo: "#fffdf6" },
};

const limitar = (valor: number, min: number, max: number) => Math.min(max, Math.max(min, valor));

// Número "aleatório" estável (0 a 1) a partir de um id: dá variação natural
// aos galhos sem que o desenho mude a cada renderização.
function pseudo(n: number, sal = 1) {
  const x = Math.sin(n * 12.9898 + sal * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// Ajusta cada subtópico ao título, respeitando a largura disponível.
function descreverSub(titulo: string, larguraMax: number) {
  const palavras = titulo.trim().split(/\s+/).filter(Boolean);
  const maiorPalavra = palavras.reduce((maior, palavra) => Math.max(maior, palavra.length), 0);
  const larguraNatural = limitar(46 + titulo.trim().length * 6.2, 54, larguraMax);
  const larguraPalavra = 46 + maiorPalavra * 7.5;
  const largura = Math.round(Math.max(larguraNatural, larguraPalavra));
  const caracteresPorLinha = Math.max(1, Math.floor((largura - 46) / 6.2));
  let linhas = 0;
  let caracteresNaLinha = 0;
  palavras.forEach((palavra) => {
    if (caracteresNaLinha === 0) {
      linhas++;
      caracteresNaLinha = palavra.length;
    } else if (caracteresNaLinha + 1 + palavra.length <= caracteresPorLinha) {
      caracteresNaLinha += palavra.length + 1;
    } else {
      linhas++;
      caracteresNaLinha = palavra.length;
    }
  });
  const altura = Math.max(30, linhas * 15 + 14);
  return { w: largura, h: altura };
}

// Desenha o tronco como uma linha reta, com a mesma espessura dos galhos.
function caminhoTronco(troncoX: number, yIni: number, yFim: number) {
  return `M ${troncoX} ${yIni} V ${yFim}`;
}

// Lado em que o painel abre: sempre o oposto ao do nó selecionado.
// A raiz fica no centro, então o painel dela abre à direita.
function ladoDoNo(sel: Selecao, lados: Record<number, Lado>): Lado {
  if (sel.tipo === "raiz") return "esq";
  return lados[sel.tipo === "topico" ? sel.id : sel.idTopico] ?? "dir";
}

// Árvore com tronco central: a raiz fica no topo, o tronco desce pelo meio e os
// tópicos saem alternadamente para a direita e para a esquerda. Os subtópicos de
// cada tópico se abrem para fora, até perto das bordas da tela.
// `larguraArea` é a largura disponível: os cards e os espaços crescem para
// aproveitá-la. `alturas` traz a altura real de cada card (medida no navegador),
// para que nenhum texto fique cortado.
function calcularLayout(
  topicos: TopicoComProgresso[],
  alturas: Record<string, number>,
  larguraArea: number
) {
  const larguraAlvo = limitar(larguraArea, 0, LARGURA_MAX_ARVORE);
  const util = Math.max(0, (larguraAlvo - PAD * 2) / 2 - GAP_TRONCO - GAP_SUB); // espaço de um lado para os dois cards

  const nodeW = limitar(util * 0.5, NODE_W_MIN, NODE_W_MAX);
  const subW = limitar(util - nodeW, SUB_W_MIN, SUB_W_MAX);
  const sobra = Math.max(0, util - nodeW - subW);
  const gapSub = GAP_SUB + Math.min(sobra * 0.25, 20);
  const gapTronco = GAP_TRONCO + Math.min(sobra * 0.4, 24);

  const larguraLado = subW + gapSub + nodeW + gapTronco;
  const largura = larguraLado * 2 + PAD * 2;
  const troncoX = largura / 2;

  const alturaRaiz = alturas["raiz"] ?? ROOT_H;
  const raiz: Pos = { x: troncoX - ROOT_W / 2, y: PAD, w: ROOT_W, h: alturaRaiz };
  const posicoes: Record<string, Pos> = {};
  const lados: Record<number, Lado> = {};
  const centros: Record<number, number> = {};

  // Os tópicos precisam ficar abaixo da raiz...
  const inicio = PAD + alturaRaiz + ROW_GAP;
  // ...mas os subtópicos ficam nas laterais, fora da largura da raiz, e podem subir ao lado dela
  const cursor: Record<Lado, number> = { esq: PAD, dir: PAD };
  let cyAnterior = inicio + NODE_H / 2 - PASSO_MIN;
  let alturaMax = inicio + NODE_H;

  topicos.forEach((t, i) => {
    const lado: Lado = i % 2 === 0 ? "dir" : "esq";
    const alturaTopico = alturas[`t-${t.id_topico}`] ?? NODE_H;
    const dimensoesSubs = t.subitens.map((s) => descreverSub(s.titulo, subW));
    const alturasSubs = t.subitens.map((s, j) => alturas[`s-${s.id_subitem}`] ?? dimensoesSubs[j].h);
    // espaço antes de cada item: varia, então os subtópicos não ficam em intervalos iguais
    const espacos = t.subitens.map((s) => SUB_GAP + Math.round(pseudo(s.id_subitem, 13) * 16));
    const alturaSubs =
      alturasSubs.reduce((acc, h) => acc + h, 0) + espacos.slice(1).reduce((acc, e) => acc + e, 0);
    const alturaBloco = Math.max(alturaTopico, alturaSubs);

    // Cada lado tem sua própria fila, mas a ordem de cima para baixo é mantida
    const cy = Math.max(
      cursor[lado] + alturaBloco / 2,
      cyAnterior + PASSO_MIN,
      inicio + alturaTopico / 2
    );
    cyAnterior = cy;
    cursor[lado] = cy + alturaBloco / 2 + GAP_Y;
    alturaMax = Math.max(alturaMax, cy + alturaBloco / 2);

    lados[t.id_topico] = lado;
    centros[t.id_topico] = cy;

    const x = lado === "dir" ? troncoX + gapTronco : troncoX - gapTronco - nodeW;
    posicoes[`t-${t.id_topico}`] = { x, y: cy - alturaTopico / 2, w: nodeW, h: alturaTopico };

    const subX = lado === "dir" ? x + nodeW + gapSub : x - gapSub - subW;
    let yAtual = cy - alturaSubs / 2;
    t.subitens.forEach((s, j) => {
      const { w } = dimensoesSubs[j];
      // distância do tópico: cada item se afasta um pouco diferente, até o limite da coluna
      const folga = Math.max(0, subW - w);
      const afastamento = Math.min(28, Math.round(folga * (0.1 + 0.9 * pseudo(s.id_subitem, 12))));
      posicoes[`s-${s.id_subitem}`] = {
        x: lado === "dir" ? subX + afastamento : subX + folga - afastamento,
        y: yAtual,
        w,
        h: alturasSubs[j],
      };
      yAtual += alturasSubs[j] + (j + 1 < espacos.length ? espacos[j + 1] : 0);
    });
  });

  // espaço para a ponta (broto) do tronco depois da última etapa
  alturaMax = Math.max(alturaMax, (topicos.length > 0 ? cyAnterior : inicio) + 72);

  return {
    raiz,
    posicoes,
    lados,
    centros,
    troncoX,
    gapSub,
    gapTronco,
    fimTronco: topicos.length > 0 ? cyAnterior : raiz.y + raiz.h,
    largura,
    altura: alturaMax + PAD,
  };
}

// ---------------------------------------------------------------------------
// Nós do mapa
// ---------------------------------------------------------------------------

// Mede a altura real do card e avisa a página, que recalcula o layout
function useMedirAltura<T extends HTMLElement>(
  chave: string,
  aoMedir: (chave: string, altura: number) => void
) {
  const ref = useRef<T>(null);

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

// A raiz é só um ponto de partida: o progresso já aparece no banner
function NoRaiz({
  pos,
  titulo,
  texto,
  selecionado,
  onClick,
  aoMedir,
}: {
  pos: Pos;
  titulo: string;
  texto: string;
  selecionado: boolean;
  onClick: () => void;
  aoMedir: (chave: string, altura: number) => void;
}) {
  const ref = useMedirAltura<HTMLButtonElement>("raiz", aoMedir);
  return (
    <button
      ref={ref}
      id="no-raiz"
      data-no=""
      type="button"
      onClick={onClick}
      aria-pressed={selecionado}
      title={titulo}
      className="absolute flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-white shadow-md transition-shadow hover:shadow-lg"
      style={{
        left: pos.x,
        top: pos.y,
        width: pos.w,
        minHeight: ROOT_H,
        backgroundColor: COR_ACCENT,
        boxShadow: selecionado ? ANEL_SELECAO : undefined,
      }}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
        <IconeDaTrilha texto={texto} tamanho={20} />
      </span>
      <span className="min-w-0 break-words text-sm font-bold leading-snug">{titulo}</span>
    </button>
  );
}

function NoTopico({
  pos,
  topico,
  estado,
  selecionado,
  onClick,
  aoMedir,
}: {
  pos: Pos;
  topico: TopicoComProgresso;
  estado: Estado;
  selecionado: boolean;
  onClick: () => void;
  aoMedir: (chave: string, altura: number) => void;
}) {
  const chave = `t-${topico.id_topico}`;
  const ref = useMedirAltura<HTMLButtonElement>(chave, aoMedir);
  const estilo = ESTILO_ESTADO[estado];
  const total = topico.subitens.length;
  const feitos = topico.subitens.filter((s) => s.estudado).length;

  return (
    <button
      ref={ref}
      id={`no-${chave}`}
      data-no=""
      type="button"
      onClick={onClick}
      aria-pressed={selecionado}
      title={topico.titulo}
      className="absolute flex flex-col justify-center gap-1.5 rounded-xl border-2 px-4 py-3 text-left shadow-sm transition-shadow hover:shadow-md"
      style={{
        left: pos.x,
        top: pos.y,
        width: pos.w,
        minHeight: NODE_H,
        borderColor: estilo.borda,
        backgroundColor: estilo.fundo,
        boxShadow: selecionado ? ANEL_SELECAO : undefined,
      }}
    >
      {estado === "atual" && (
        <span
          className="absolute -top-3 right-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white"
          style={{ backgroundColor: COR_SELECAO }}
        >
          <MapPin size={10} />
          Você parou aqui
        </span>
      )}

      <span className="break-words text-sm font-semibold leading-snug text-gray-900">
        {topico.titulo}
      </span>

      {total > 0 ? (
        <span className="flex items-center gap-2">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
            <span
              className="block h-full rounded-full transition-all duration-500"
              style={{
                width: `${(feitos / total) * 100}%`,
                backgroundColor: feitos === total ? COR_CONCLUIDO : COR_ACCENT,
              }}
            />
          </span>
          <span className="text-xs font-medium tabular-nums text-gray-700">
            {feitos}/{total}
            <span className="sr-only"> subtópicos concluídos</span>
          </span>
        </span>
      ) : (
        <span className="text-xs text-gray-700">Sem subtópicos</span>
      )}
    </button>
  );
}

// O subtópico é um círculo; o selo marca conclusão e o restante seleciona o nó.
function NoSubtopico({
  pos,
  sub,
  selecionado,
  onClick,
  onToggle,
  aoMedir,
}: {
  pos: Pos;
  sub: Subitem;
  selecionado: boolean;
  onClick: () => void;
  onToggle: () => void;
  aoMedir: (chave: string, altura: number) => void;
}) {
  const chave = `s-${sub.id_subitem}`;
  const ref = useMedirAltura<HTMLDivElement>(chave, aoMedir);
  const rotuloToggle = sub.estudado
    ? `Desmarcar "${sub.titulo}" como concluído`
    : `Marcar "${sub.titulo}" como concluído`;
  const tituloToggle = sub.estudado ? "Desmarcar como concluído" : "Marcar como concluído";

  return (
    <div
      ref={ref}
      id={`no-${chave}`}
      data-no=""
      className="absolute flex items-center gap-0.5 rounded-xl border px-2 transition-shadow hover:shadow-md"
      style={{
        left: pos.x,
        top: pos.y,
        width: pos.w,
        minHeight: pos.h,
        borderColor: sub.estudado ? COR_CONCLUIDO : "#d9cfa5",
        backgroundColor: sub.estudado ? "#ecfdf5" : "#fffdf6",
        boxShadow: selecionado ? ANEL_SELECAO : undefined,
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={sub.estudado}
        aria-label={rotuloToggle}
        title={tituloToggle}
        className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-2 transition-colors"
        style={{
          borderColor: sub.estudado ? COR_CONCLUIDO : "#6b7280",
          backgroundColor: sub.estudado ? COR_CONCLUIDO : "#ffffff",
        }}
      >
        {sub.estudado && <Check size={8} className="text-white" />}
      </button>
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selecionado}
        title={sub.titulo}
        className="min-w-0 flex-1 break-normal px-1.5 py-1.5 text-left text-xs font-medium leading-tight text-gray-900"
      >
        {sub.titulo}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Painel de detalhes (aparece ao clicar em um nó)
// ---------------------------------------------------------------------------

function BadgeStatus({ estado }: { estado: Estado }) {
  const estilo =
    estado === "concluido"
      ? "text-emerald-700"
      : estado === "atual"
        ? "text-sky-800"
        : "text-gray-600";
  const rotulo = estado === "concluido" ? "Concluído" : estado === "atual" ? "Em andamento" : "Disponível";
  return <span className={`text-xs font-medium ${estilo}`}>{rotulo}</span>;
}

function Etiqueta({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-sky-800">
      {children}
    </span>
  );
}

function SecaoResumo({ texto }: { texto?: string | null }) {
  if (!texto) return null;
  return (
    <p className="whitespace-pre-line text-sm leading-snug text-[#0c0f4f]">{texto}</p>
  );
}

// Recursos são o foco da página: o cartão é o único em azul-marinho do painel
function SecaoRecursos({ tipo, id }: { tipo: "topico" | "subitem"; id: number }) {
  return (
    <RecursosBadge
      key={`${tipo}-${id}`}
      tipo={tipo}
      id={id}
      readOnly
      className="flex min-h-16 w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm font-semibold text-white transition-opacity hover:opacity-90"
      style={{ backgroundColor: COR_ACCENT, borderColor: COR_ACCENT }}
    >
      <BookOpen size={26} className="shrink-0 text-white" />
      <span>Recursos para aprender</span>
    </RecursosBadge>
  );
}

function SecaoAnotar({ titulo, rotulo }: { titulo: string; rotulo: string }) {
  return (
    <Link
      href={`${ROTA_CADERNOS}?assunto=${encodeURIComponent(titulo)}`}
      className="flex min-h-16 items-center gap-3 rounded-xl border bg-white px-3 py-3 text-xs font-semibold leading-tight text-gray-800 transition-colors hover:bg-gray-50"
      style={{ borderColor: "#d1d1d1" }}
    >
      <Pencil size={24} className="shrink-0 text-black" />
      {rotulo}
    </Link>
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
            className="inline-flex items-center gap-1 pt-2 text-left text-xs text-gray-600 hover:text-gray-900"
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

        <h3 className="mt-3 text-xl font-bold leading-snug" style={{ color: COR_ACCENT }}>
          {sub.titulo}
        </h3>

        <SecaoResumo texto={sub.descricao} />

        <div className="mt-5 flex flex-col gap-4">
          <SecaoRecursos tipo="subitem" id={sub.id_subitem} />
          <SecaoAnotar titulo={sub.titulo} rotulo="Anotar sobre este subtópico" />
        </div>
      </div>
    );
  }

  // ----- Tópico (etapa) -----
  if (topico) {
    const estado = estadoDoTopico(topico, etapaAtualId);
    const proximoTopico = topicos[idxTopico + 1];
    const feitos = topico.subitens.filter((s) => s.estudado).length;
    return (
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-gray-700">Etapa {idxTopico + 1}</span>
            <span aria-hidden="true" className="text-xs text-gray-400">
              ·
            </span>
            <BadgeStatus estado={estado} />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <BotaoIcone
              ativo={topico.estudado}
              rotulo={topico.estudado ? "Desmarcar etapa como concluída" : "Marcar etapa como concluída"}
              onClick={() => onToggleTopico(topico.id_topico, !topico.estudado)}
            >
              <Check size={18} />
            </BotaoIcone>
            {proximoTopico && (
              <BotaoIcone
                rotulo={`Ir para a etapa ${idxTopico + 2}: ${proximoTopico.titulo}`}
                onClick={() => onSelecionar({ tipo: "topico", id: proximoTopico.id_topico })}
              >
                <ChevronRight size={18} />
              </BotaoIcone>
            )}
          </div>
        </div>

        <h3 className="mt-3 text-xl font-bold leading-snug" style={{ color: COR_ACCENT }}>
          {topico.titulo}
        </h3>

        <SecaoResumo texto={topico.descricao} />

        <div className="mt-5 flex flex-col gap-4">
          <SecaoRecursos tipo="topico" id={topico.id_topico} />

          {topico.subitens.length > 0 && (
            <section className="rounded-xl border bg-white p-3" style={{ borderColor: "#d1d1d1" }}>
              <h4 className="mb-2 flex items-center justify-between text-sm font-semibold text-gray-900">
                Subtópicos
                <span className="text-xs font-medium text-gray-600">
                  {feitos}/{topico.subitens.length}
                </span>
              </h4>
              <ul className="space-y-0.5">
                {topico.subitens.map((s) => (
                  <li key={s.id_subitem}>
                    <button
                      type="button"
                      onClick={() =>
                        onSelecionar({ tipo: "subitem", id: s.id_subitem, idTopico: topico.id_topico })
                      }
                      className="flex w-full items-center gap-2 rounded-md px-1 py-1 text-left text-xs text-gray-800 transition-colors hover:bg-gray-50"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2"
                        style={{
                          borderColor: s.estudado ? COR_CONCLUIDO : "#6b7280",
                          backgroundColor: s.estudado ? COR_CONCLUIDO : "#ffffff",
                        }}
                      >
                        {s.estudado && <Check size={10} className="text-white" />}
                      </span>
                      <span className={`truncate ${s.estudado ? "text-gray-600" : ""}`}>{s.titulo}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <SecaoAnotar
            titulo={topico.titulo}
            rotulo={topico.subitens.length > 0 ? "Anotar sobre este tópico" : "Anotar sobre esta etapa"}
          />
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

      <p className="mt-5 text-sm leading-snug text-gray-600">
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

  // null = nenhum nó selecionado (painel fechado)
  const [selecao, setSelecao] = useState<Selecao | null>(null);
  const [alturas, setAlturas] = useState<Record<string, number>>({});
  const [larguraArea, setLarguraArea] = useState(0);
  const areaArvoreRef = useRef<HTMLElement>(null);
  const ladoPainelRef = useRef<Lado>("dir");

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

  // Guarda a altura real de cada card; o layout é recalculado quando ela muda
  const aoMedir = useCallback((chave: string, altura: number) => {
    setAlturas((prev) => (prev[chave] === altura ? prev : { ...prev, [chave]: altura }));
  }, []);

  // Largura disponível para a árvore: ela se estica até perto das bordas da tela
  useLayoutEffect(() => {
    const el = areaArvoreRef.current;
    if (!el) return;
    const medir = () => setLarguraArea(el.clientWidth);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, [loading, roadmap, topicos.length]);

  const layout = useMemo(
    () => calcularLayout(topicos, alturas, larguraArea),
    [topicos, alturas, larguraArea]
  );

  // Altura do banner e posição dos elementos fixos (banner, painel e desfoque)
  const bannerRef = useRef<HTMLElement>(null);
  const bannerSlotRef = useRef<HTMLDivElement>(null);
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

      const areaRolagemRect = areaRolagem.getBoundingClientRect();
      setElementosFixos({
        topoNavbar: navbar.getBoundingClientRect().bottom,
        alturaBanner: bannerElement.getBoundingClientRect().height,
        areaRolagem: { left: areaRolagemRect.left, width: areaRolagem.clientWidth },
      });
    };

    medirPosicoesFixas();
    window.addEventListener("resize", medirPosicoesFixas);
    return () => window.removeEventListener("resize", medirPosicoesFixas);
  }, [alturaBanner, layout.largura, loading, roadmap, topicos.length]);

  // Fecha o painel ao clicar fora da árvore (e do próprio painel) ou com Esc
  useEffect(() => {
    if (!selecao) return;

    // Se uma janela (como a de recursos) estiver aberta, ela cuida dos próprios cliques
    const temJanelaAberta = () =>
      document.querySelector('[role="dialog"], [aria-modal="true"]') !== null;

    const aoClicar = (evento: MouseEvent) => {
      if (temJanelaAberta()) return;
      const alvo = evento.target as HTMLElement | null;
      if (alvo?.closest("[data-no], [data-painel], [data-banner]")) return;
      setSelecao(null);
    };
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape" && !temJanelaAberta()) setSelecao(null);
    };

    document.addEventListener("click", aoClicar);
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("click", aoClicar);
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [selecao]);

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

  // O painel abre sempre no lado oposto ao do nó selecionado (guarda o último lado
  // para o desfoque sumir no lugar certo quando o painel fecha)
  if (selecao) ladoPainelRef.current = ladoDoNo(selecao, layout.lados) === "dir" ? "esq" : "dir";
  const ladoPainel = ladoPainelRef.current;

  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: COR_BG_PAGINA }}>
        <main className="max-w-7xl 2xl:max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-10 text-gray-400 text-xl">
          Carregando...
        </main>
      </div>
    );
  }

  if (erro && !roadmap) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: COR_BG_PAGINA }}>
        <main className="max-w-7xl 2xl:max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-10 text-red-500">
          {erro}
        </main>
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: COR_BG_PAGINA }}>
        <main className="max-w-7xl 2xl:max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-10 text-red-500">
          Roadmap não encontrado.
        </main>
      </div>
    );
  }

  const textoIcone = `${roadmap.titulo} ${roadmap.labels.join(" ")}`;
  const { raiz, posicoes } = layout;

  // Galhos e tronco (SVG)
  const { troncoX, fimTronco, lados, centros } = layout;
  type Ligacao = { d: string; feito: boolean; chave: string };
  const ligacoes: Ligacao[] = [];

  topicos.forEach((t) => {
    const tp = posicoes[`t-${t.id_topico}`];
    if (!tp) return;
    const lado = lados[t.id_topico];
    const cy = centros[t.id_topico];

    // Tronco -> tópico: galho horizontal e reto
    const xInicio = troncoX;
    const xTopico = lado === "dir" ? tp.x : tp.x + tp.w;
    ligacoes.push({
      chave: `tr-t-${t.id_topico}`,
      d: `M ${xInicio} ${cy} H ${xTopico}`,
      feito: t.estudado,
    });

    t.subitens.forEach((s, i) => {
      const sp = posicoes[`s-${s.id_subitem}`];
      if (!sp) return;
      const xEntrada = lado === "dir" ? sp.x : sp.x + sp.w;
      const sy = sp.y + sp.h / 2;
      const proporcaoSaida = (i + 1) / (t.subitens.length + 1);
      let xSaida: number;
      let ySaida: number;
      if (Math.abs(sy - cy) <= tp.h * 0.1) {
        xSaida = lado === "dir" ? tp.x + tp.w : tp.x;
        ySaida = cy;
      } else {
        const fracaoX =
          lado === "dir" ? 0.55 + proporcaoSaida * 0.35 : 0.45 - proporcaoSaida * 0.35;
        xSaida = tp.x + tp.w * fracaoX;
        ySaida = sy < cy ? tp.y : tp.y + tp.h;
      }
      let distanciaX = xEntrada - xSaida;
      const distanciaY = Math.abs(sy - ySaida);
      const faltaEspacoHorizontal = Math.max(
        0,
        distanciaY + TRECHO_HORIZONTAL_MINIMO - Math.abs(distanciaX)
      );
      if (faltaEspacoHorizontal > 0 && Math.abs(sy - cy) > tp.h * 0.1) {
        const espacoNoNo = lado === "dir" ? xSaida - tp.x : tp.x + tp.w - xSaida;
        const deslocamento = Math.min(faltaEspacoHorizontal, espacoNoNo);
        xSaida -= Math.sign(distanciaX) * deslocamento;
        distanciaX = xEntrada - xSaida;
      }
      const deslocamentoDiagonal = Math.min(distanciaY, Math.abs(distanciaX));
      const xDiagonal = xSaida + Math.sign(distanciaX) * deslocamentoDiagonal;
      ligacoes.push({
        chave: `t-s-${s.id_subitem}`,
        d: `M ${xSaida} ${ySaida} L ${xDiagonal} ${sy} H ${xEntrada}`,
        feito: s.estudado,
      });
    });
  });
  // Galhos concluídos por último, para ficarem por cima dos pendentes
  ligacoes.sort((a, b) => Number(a.feito) - Number(b.feito));

  // Tronco: madeira até o fim e verde até o último tópico concluído
  const concluidos = topicos.filter((t) => t.estudado).map((t) => centros[t.id_topico]);
  const fimConcluido = concluidos.length > 0 ? Math.max(...concluidos) : null;

  const yPontaTronco = fimTronco + 36;

  // Posições dos elementos que flutuam sobre a tela (só em telas largas)
  const topoAbaixoBanner = elementosFixos ? elementosFixos.topoNavbar + elementosFixos.alturaBanner : 0;
  const metadeArea = elementosFixos ? elementosFixos.areaRolagem.width / 2 : 0;

  return (
    <div className="relative min-h-screen" style={{ backgroundColor: COR_BG_PAGINA, overflowX: "clip" }}>
      <div
        ref={bannerSlotRef}
        className="relative z-10"
        style={{ height: elementosFixos ? elementosFixos.alturaBanner : undefined }}
      >
        <section
          ref={bannerRef}
          data-banner=""
          className="relative border-b px-4 py-4 sm:px-6 lg:px-8"
          style={{
            backgroundColor: COR_BG_HEADER,
            borderColor: COR_BORDA,
            ...(elementosFixos
              ? {
                  position: "fixed" as const,
                  top: elementosFixos.topoNavbar,
                  left: elementosFixos.areaRolagem.left,
                  width: elementosFixos.areaRolagem.width,
                  zIndex: 10,
                }
              : {}),
          }}
        >
          <div className="mx-auto max-w-7xl 2xl:max-w-[90rem]">
            <div className="grid grid-cols-1 items-center gap-x-5 gap-y-4 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,1.4fr)_minmax(12rem,0.9fr)_minmax(16rem,1.2fr)_minmax(17rem,1.2fr)]">
              {/* Voltar e identificação da trilha */}
              <div className="flex min-w-0 items-center gap-3">
                <Link
                  href="/dashboard/user/inicio"
                  aria-label="Voltar aos roadmaps"
                  title="Voltar aos roadmaps"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/70"
                  style={{ color: COR_ACCENT, backgroundColor: "#fff3c4" }}
                >
                  <ArrowLeft size={21} />
                </Link>
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
                  style={{ backgroundColor: COR_ACCENT }}
                >
                  <IconeDaTrilha texto={textoIcone} tamanho={24} />
                </span>

                <div className="min-w-0 flex-1">
                  <h1
                    title={roadmap.titulo}
                    className="break-words text-xl font-bold leading-tight text-gray-900"
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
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
                    className={`mt-1 inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium text-gray-600 transition-colors disabled:cursor-wait disabled:opacity-60 ${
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

              {/* Progresso */}
              {totalItens > 0 ? (
                <div className="min-w-0">
                  <div className="mb-1 flex items-center justify-between text-xs text-gray-600">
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

              {/* Legenda */}
              <ul
                className="flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border bg-white/70 px-3 py-2 text-[11px] text-gray-700"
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

              {/* Continuar */}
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
          </div>
        </section>
      </div>

      {/* A árvore ocupa toda a largura da tela, centralizada */}
      <main className="relative px-4 py-8 sm:px-6">
        {erro && <p className="mb-4 text-center text-sm text-red-500">{erro}</p>}

        {topicos.length === 0 ? (
          <p className="text-center text-gray-400">Nenhum tópico disponível ainda.</p>
        ) : (
          <section ref={areaArvoreRef} aria-label="Mapa da trilha" className="min-w-0">
            <div className="overflow-x-auto pb-4">
              <div className="relative mx-auto" style={{ width: layout.largura, height: layout.altura }}>
                <svg
                  width={layout.largura}
                  height={layout.altura}
                  className="pointer-events-none absolute inset-0"
                  aria-hidden="true"
                >
                  <defs>
                    <clipPath id="tronco-concluido">
                      <rect x={0} y={0} width={layout.largura} height={fimConcluido ?? 0} />
                    </clipPath>
                  </defs>

                  {/* Tronco ondulado */}
                  <path
                    d={caminhoTronco(troncoX, raiz.y + raiz.h - 6, yPontaTronco)}
                    fill="none"
                    stroke={COR_LINHA}
                    strokeWidth={ESPESSURA_GALHO}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {fimConcluido !== null && (
                    <path
                      d={caminhoTronco(troncoX, raiz.y + raiz.h - 6, yPontaTronco)}
                      fill="none"
                      stroke={COR_CONCLUIDO}
                      strokeWidth={ESPESSURA_GALHO}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      clipPath="url(#tronco-concluido)"
                    />
                  )}

                  {/* Galhos */}
                  {ligacoes.map((l) => (
                    <path
                      key={l.chave}
                      d={l.d}
                      fill="none"
                      strokeWidth={ESPESSURA_GALHO}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      stroke={l.feito ? COR_CONCLUIDO : COR_LINHA}
                    />
                  ))}
                </svg>

                {/* Número de cada etapa no tronco: mostra a ordem de leitura */}
                {topicos.map((t, i) => {
                  const estado = estadoDoTopico(t, etapaAtualId);
                  const cy = centros[t.id_topico];
                  const cor = estado === "concluido" ? COR_CONCLUIDO : estado === "atual" ? COR_SELECAO : COR_ACCENT;
                  return (
                    <span
                      key={`marco-${t.id_topico}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute z-[1] flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold"
                      style={{
                        left: troncoX - 14,
                        top: cy - 14,
                        boxShadow: `0 0 0 4px ${COR_BG_PAGINA}`,
                        borderColor: cor,
                        backgroundColor: estado === "disponivel" ? COR_BG_PAGINA : cor,
                        color: estado === "disponivel" ? COR_ACCENT : "#ffffff",
                      }}
                    >
                      {estado === "concluido" ? <Check size={13} /> : i + 1}
                    </span>
                  );
                })}

                <NoRaiz
                  pos={raiz}
                  titulo={roadmap.titulo}
                  texto={textoIcone}
                  selecionado={selecao?.tipo === "raiz"}
                  onClick={() => setSelecao({ tipo: "raiz" })}
                  aoMedir={aoMedir}
                />

                {topicos.map((t) => (
                  <div key={t.id_topico}>
                    <NoTopico
                      pos={posicoes[`t-${t.id_topico}`]}
                      topico={t}
                      estado={estadoDoTopico(t, etapaAtualId)}
                      selecionado={selecao?.tipo === "topico" && selecao.id === t.id_topico}
                      onClick={() => setSelecao({ tipo: "topico", id: t.id_topico })}
                      aoMedir={aoMedir}
                    />
                    {t.subitens.map((s) => (
                      <NoSubtopico
                        key={s.id_subitem}
                        pos={posicoes[`s-${s.id_subitem}`]}
                        sub={s}
                        selecionado={selecao?.tipo === "subitem" && selecao.id === s.id_subitem}
                        onClick={() => setSelecao({ tipo: "subitem", id: s.id_subitem, idTopico: t.id_topico })}
                        onToggle={() => handleToggleSubitem(t.id_topico, s.id_subitem, !s.estudado)}
                        aoMedir={aoMedir}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Desfoque do lado em que o painel aparece (só em telas largas) */}
      {elementosFixos && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[5] transition-opacity duration-200"
          style={{
            top: topoAbaixoBanner,
            bottom: 0,
            width: metadeArea,
            left: ladoPainel === "esq" ? elementosFixos.areaRolagem.left : elementosFixos.areaRolagem.left + metadeArea,
            opacity: selecao ? 1 : 0,
            backdropFilter: "blur(5px)",
            WebkitBackdropFilter: "blur(5px)",
            backgroundColor: "rgba(253, 246, 226, 0.35)",
            // borda suave junto ao tronco, para não cortar a raiz de forma seca
            maskImage: `linear-gradient(to ${ladoPainel === "esq" ? "right" : "left"}, black 0%, black 88%, transparent 100%)`,
            WebkitMaskImage: `linear-gradient(to ${ladoPainel === "esq" ? "right" : "left"}, black 0%, black 88%, transparent 100%)`,
          }}
        />
      )}

      {/* Painel de detalhes: no lado oposto ao do nó (gaveta embaixo em telas menores) */}
      {selecao && (
        <aside
          data-painel=""
          aria-live="polite"
          aria-label="Detalhes do item selecionado"
          className={
            elementosFixos
              ? "fixed z-10 flex flex-col overflow-hidden rounded-2xl border-2 p-5 shadow-xl"
              : "fixed inset-x-0 bottom-0 z-30 flex max-h-[65vh] flex-col overflow-hidden rounded-t-2xl border-2 p-5 shadow-2xl"
          }
          style={{
            borderColor: COR_SELECAO,
            backgroundColor: COR_LAVANDA_BG,
            ...(elementosFixos
              ? {
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: LARGURA_PAINEL,
                  left:
                    ladoPainel === "esq"
                      ? elementosFixos.areaRolagem.left + 96
                      : elementosFixos.areaRolagem.left + elementosFixos.areaRolagem.width - LARGURA_PAINEL - 96,
                  maxHeight: "calc(100vh - 128px)",
                }
              : {}),
          }}
        >
          <div className="min-h-0 flex-1 overflow-y-auto">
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
      )}
    </div>
  );
}