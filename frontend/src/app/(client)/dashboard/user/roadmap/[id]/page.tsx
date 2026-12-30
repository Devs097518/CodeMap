"use client";

import { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Check,
  ChevronRight,
  Code,
  Database,
  ExternalLink,
  FileText,
  Link2,
  Video,
  MapPin,
  Pencil,
  Rocket,
  ShieldCheck,
  X,
} from "lucide-react";
import { adicionarMeta, buscarRoadmap, removerMeta, Roadmap } from "@/service/roadmap-service";
import { listarTopicosComProgresso, TopicoComProgresso } from "@/service/topico-service";
import { alternarProgressoTopico, alternarProgressoSubitem } from "@/service/progresso-service";
import { listarRecursos, type Recurso, type TipoItem } from "@/service/recurso-service";

const COR_BG_PAGINA = "#fdf6e2";
const COR_BG_HEADER = "#fbf1ce";
const COR_BORDA = "#ecdfad";
const COR_LINHA = "#6f6f6d"; 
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
const SUB_GAP = 24;
const GAP_TRONCO = 48; // tronco -> tópico (mínimo; a sobra de largura aumenta um pouco)
const GAP_SUB = 160; // tópico -> subtópicos (mínimo; deixa espaço para abrir os galhos)
const GAP_Y = 28; // espaço vertical entre blocos do mesmo lado
const PASSO_MIN = 84; // distância mínima entre tópicos consecutivos (zigue-zague)
const LARGURA_MAX_ARVORE = 1600; // em telas muito largas a árvore para de crescer e fica centralizada
const LARGURA_PAINEL = 680; // largura máxima do drawer em telas grandes
const MARGEM_PAINEL = 24;
const ESPESSURA_GALHO = 2;
const AFASTAMENTO_NOS = 8;
const TRECHO_HORIZONTAL_MINIMO = 8;
const COMPRIMENTO_BARRA_SUB = 64;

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
  if (topicoConcluido(t)) return "concluido";
  if (t.id_topico === etapaAtualId) return "atual";
  return "disponivel";
}

function topicoConcluido(t: TopicoComProgresso): boolean {
  return t.estudado && t.subitens.every((subitem) => subitem.estudado);
}

const ESTILO_ESTADO: Record<Estado, { borda: string; fundo: string }> = {
  concluido: { borda: COR_CONCLUIDO, fundo: "#ffffff" },
  atual: { borda: COR_SELECAO, fundo: "#ffffff" },
  disponivel: { borda: "#818181", fundo: "#fffdf6" },
};

const limitar = (valor: number, min: number, max: number) => Math.min(max, Math.max(min, valor));

// Estima as dimensões iniciais do subtópico; o navegador mede o tamanho real.
function descreverSub(titulo: string, larguraMax: number) {
  const palavras = titulo.trim().split(/\s+/).filter(Boolean);
  const maiorPalavra = palavras.reduce((maior, palavra) => Math.max(maior, palavra.length), 0);
  const largura = Math.round(
    limitar(
      Math.max(46 + titulo.trim().length * 6.2, 46 + maiorPalavra * 7.5),
      54,
      larguraMax
    )
  );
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
  largurasSubs: Record<string, number>,
  larguraArea: number
) {
  const larguraAlvo = limitar(larguraArea, 0, LARGURA_MAX_ARVORE);
  const util = Math.max(0, (larguraAlvo - PAD * 2) / 2 - GAP_TRONCO - GAP_SUB); // espaço de um lado para os dois cards

  const nodeW = limitar(util * 0.5, NODE_W_MIN, NODE_W_MAX);
  const subW = limitar(util - nodeW, SUB_W_MIN, SUB_W_MAX);
  const sobra = Math.max(0, util - nodeW - subW);
  const gapSub = GAP_SUB + Math.min(sobra * 0.4, 40);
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
    const largurasSubsReais = t.subitens.map(
      (s, j) => largurasSubs[`s-${s.id_subitem}`] ?? dimensoesSubs[j].w
    );
    const espacos = t.subitens.map(() => SUB_GAP);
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
      const w = largurasSubsReais[j];
      posicoes[`s-${s.id_subitem}`] = {
        x: lado === "dir" ? subX : subX + subW - w,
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
    subW,
    fimTronco: topicos.length > 0 ? cyAnterior : raiz.y + raiz.h,
    largura,
    altura: alturaMax + PAD,
  };
}

// ---------------------------------------------------------------------------
// Nós do mapa
// ---------------------------------------------------------------------------

// Mede as dimensões reais do card para recalcular o layout.
function useMedirAltura<T extends HTMLElement>(
  chave: string,
  aoMedir: (chave: string, altura: number) => void,
  aoMedirLargura?: (chave: string, largura: number) => void
) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => {
      aoMedir(chave, el.offsetHeight);
      aoMedirLargura?.(chave, el.offsetWidth);
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, [chave, aoMedir, aoMedirLargura]);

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
  const total = topico.subitens.length + 1;
  const feitos =
    (topico.estudado ? 1 : 0) +
    topico.subitens.filter((s) => s.estudado).length;

  return (
    <button
      ref={ref}
      id={`no-${chave}`}
      data-no=""
      type="button"
      onClick={onClick}
      aria-pressed={selecionado}
      title={topico.titulo}
      className="absolute flex flex-col justify-center gap-1.5 rounded-xl border-1 px-4 py-3 text-left shadow-sm transition-shadow hover:shadow-md"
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
            <span className="sr-only"> itens concluídos</span>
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
  larguraMax,
  selecionado,
  onClick,
  onToggle,
  aoMedir,
  aoMedirLargura,
}: {
  pos: Pos;
  sub: Subitem;
  larguraMax: number;
  selecionado: boolean;
  onClick: () => void;
  onToggle: () => void;
  aoMedir: (chave: string, altura: number) => void;
  aoMedirLargura: (chave: string, largura: number) => void;
}) {
  const chave = `s-${sub.id_subitem}`;
  const ref = useMedirAltura<HTMLDivElement>(chave, aoMedir, aoMedirLargura);
  const rotuloToggle = sub.estudado
    ? `Desmarcar "${sub.titulo}" como concluído`
    : `Marcar "${sub.titulo}" como concluído`;
  const tituloToggle = sub.estudado ? "Desmarcar como concluído" : "Marcar como concluído";

  return (
    <div
      ref={ref}
      id={`no-${chave}`}
      data-no=""
      className="absolute flex items-center gap-0.5 rounded-xl border-1 px-2 transition-shadow hover:shadow-md"
      style={{
        left: pos.x,
        top: pos.y,
        width: "max-content",
        minWidth: 54,
        maxWidth: larguraMax,
        minHeight: 30,
        borderColor: sub.estudado ? COR_CONCLUIDO : "#818181",
        backgroundColor: sub.estudado ? "#ffffff" : "#ffffff",
        boxShadow: selecionado ? ANEL_SELECAO : undefined,
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={sub.estudado}
        aria-label={rotuloToggle}
        title={tituloToggle}
        className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-1 transition-colors"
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
        className="min-w-0 flex-1 break-words px-1.5 py-1.5 text-left text-sm font-medium leading-tight text-gray-800"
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

function SecaoResumo({
  texto,
  titulo = "Sobre este assunto",
}: {
  texto?: string | null;
  titulo?: string;
}) {
  if (!texto) return null;

  return (
    <section
      className="mt-6 rounded-2xl border p-5"
      style={{
        backgroundColor: "#eeebff",
        borderColor: COR_LAVANDA_BORDA,
      }}
    >
      <h4
        className="mb-2 flex items-center gap-2 text-base font-bold"
        style={{ color: COR_ACCENT }}
      >
        <BookOpen size={19} />
        {titulo}
      </h4>
      <p className="whitespace-pre-line text-sm leading-relaxed text-[#0c0f4f]">
        {texto}
      </p>
    </section>
  );
}

// Recursos aparecem diretamente no drawer, sem exigir a abertura de um modal.
function SecaoRecursos({ tipo, id }: { tipo: TipoItem; id: number }) {
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro(null);

    listarRecursos(tipo, id)
      .then((dados) => {
        if (ativo) setRecursos(dados);
      })
      .catch(() => {
        if (ativo) setErro("Não foi possível carregar os recursos.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [tipo, id]);

  const obterIcone = (label: string, url: string) => {
    const texto = `${label} ${url}`.toLowerCase();

    if (/youtube|youtu\\.be|vídeo|video|aula|palestra/.test(texto)) {
      return <Video size={19} />;
    }
    if (/artigo|blog|texto|post/.test(texto)) {
      return <FileText size={19} />;
    }
    if (/documentação|documentacao|docs|manual|referência|referencia/.test(texto)) {
      return <BookOpen size={19} />;
    }
    if (/exercício|exercicio|prática|pratica|desafio|github/.test(texto)) {
      return <Code size={19} />;
    }
    return <Link2 size={19} />;
  };

  return (
    <section className="mt-7">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h4 className="text-base font-bold" style={{ color: COR_ACCENT }}>
            Recursos para aprender
          </h4>
          <p className="mt-1 text-xs text-gray-500">
            Materiais para aprofundar seus estudos.
          </p>
        </div>
        {!carregando && recursos.length > 0 && (
          <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            {recursos.length} {recursos.length === 1 ? "recurso" : "recursos"}
          </span>
        )}
      </div>

      {carregando ? (
        <div className="rounded-xl border p-4 text-sm text-gray-500"
          style={{ borderColor: COR_LAVANDA_BORDA, backgroundColor: "#ffffff" }}>
          Carregando recursos...
        </div>
      ) : erro ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {erro}
        </div>
      ) : recursos.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-5 text-sm text-gray-500"
          style={{ borderColor: COR_LAVANDA_BORDA, backgroundColor: "#ffffff" }}
        >
          Ainda não há recursos cadastrados para este conteúdo.
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {recursos.map((recurso) => (
            <li key={recurso.id_recurso}>
              <a
                href={recurso.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-xl border bg-white p-3.5 transition-all hover:border-[#8f89e0] hover:bg-[#fbfaff] hover:shadow-sm"
                style={{ borderColor: "#dedbed" }}
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                  style={{ color: COR_ACCENT, backgroundColor: "#eeebff" }}
                >
                  {obterIcone(recurso.label, recurso.url)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[#0c0f4f]">
                    {recurso.label}
                  </span>
                  <span className="mt-1 block truncate text-xs text-gray-500">
                    {recurso.url}
                  </span>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">
                    Acessar recurso <ExternalLink size={12} />
                  </span>
                </span>
                <ExternalLink
                  size={17}
                  className="shrink-0 text-gray-400 transition-colors group-hover:text-[#0c0f4f]"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SecaoAnotar({ titulo, rotulo }: { titulo: string; rotulo: string }) {
  return (
    <Link
      href={`${ROTA_CADERNOS}?assunto=${encodeURIComponent(titulo)}`}
      className="flex w-full items-center gap-4 rounded-2xl border bg-white p-5 text-left transition-all hover:bg-gray-50 hover:shadow-sm"
      style={{ borderColor: "#d8d5e8" }}
    >
      <Pencil size={27} className="shrink-0 text-[#0c0f4f]" />
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold text-[#0c0f4f]">Minhas anotações</span>
        <span className="mt-1 block text-xs font-normal text-gray-600">
          {rotulo}. Registre o que aprendeu.
        </span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-[#0c0f4f]" />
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
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelecionar({ tipo: "topico", id: topico.id_topico })}
            className="inline-flex min-w-0 items-center gap-1 text-left text-xs text-gray-600 hover:text-gray-900"
          >
            <span className="truncate">Etapa {idxTopico + 1}: {topico.titulo}</span>
            <ChevronRight size={12} className="shrink-0" />
          </button>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <h3 className="min-w-0 flex-1 text-2xl font-bold leading-tight tracking-tight" style={{ color: COR_ACCENT }}>
            {sub.titulo}
          </h3>
          <button
            type="button"
            onClick={() => onToggleSubitem(topico.id_topico, sub.id_subitem, !sub.estudado)}
            aria-label={sub.estudado ? "Desmarcar subtópico como concluído" : "Marcar subtópico como concluído"}
            aria-pressed={sub.estudado}
            title={sub.estudado ? "Concluído — clique para desfazer" : "Marcar como concluído"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 bg-white transition-all hover:scale-105"
            style={{
              borderColor: sub.estudado ? COR_CONCLUIDO : "#858585",
              color: sub.estudado ? "#ffffff" : "#626262",
              backgroundColor: sub.estudado ? COR_CONCLUIDO : "#ffffff",
            }}
          >
            <Check size={18} />
          </button>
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

        <SecaoResumo texto={sub.descricao} />

        <div className="mt-7 flex flex-col gap-6">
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
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-gray-700">Etapa {idxTopico + 1}</span>
            <span aria-hidden="true" className="text-xs text-gray-400">·</span>
            <BadgeStatus estado={estado} />
          </div>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <h3 className="min-w-0 flex-1 text-2xl font-bold leading-tight tracking-tight" style={{ color: COR_ACCENT }}>
            {topico.titulo}
          </h3>
          <button
            type="button"
            onClick={() => onToggleTopico(topico.id_topico, !topico.estudado)}
            aria-label={topico.estudado ? "Desmarcar etapa como concluída" : "Marcar etapa como concluída"}
            aria-pressed={topico.estudado}
            title={topico.estudado ? "Concluído — clique para desfazer" : "Marcar como concluído"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 bg-white transition-all hover:scale-105"
            style={{
              borderColor: topico.estudado ? COR_CONCLUIDO : "#858585",
              color: topico.estudado ? "#ffffff" : "#626262",
              backgroundColor: topico.estudado ? COR_CONCLUIDO : "#ffffff",
            }}
          >
            <Check size={18} />
          </button>
          {proximoTopico && (
            <BotaoIcone
              rotulo={`Ir para a etapa ${idxTopico + 2}: ${proximoTopico.titulo}`}
              onClick={() => onSelecionar({ tipo: "topico", id: proximoTopico.id_topico })}
            >
              <ChevronRight size={18} />
            </BotaoIcone>
          )}
        </div>

        <SecaoResumo texto={topico.descricao} />

        <div className="mt-7 flex flex-col gap-6">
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
  const etapasConcluidas = topicos.filter((t) => topicoConcluido(t)).length;
  const totalSub = topicos.reduce((acc, t) => acc + t.subitens.length, 0);
  const subConcluidos = topicos.reduce((acc, t) => acc + t.subitens.filter((s) => s.estudado).length, 0);

  return (
    <div>
      <Etiqueta>Trilha</Etiqueta>
      <h3 className="mt-4 text-2xl font-bold leading-tight tracking-tight" style={{ color: COR_ACCENT }}>
        {roadmap.titulo}
      </h3>

      <SecaoResumo texto={roadmap.descricao} titulo="Sobre esta trilha" />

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
  const [largurasSubs, setLargurasSubs] = useState<Record<string, number>>({});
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
  const aoMedirLarguraSub = useCallback((chave: string, largura: number) => {
    setLargurasSubs((prev) => (prev[chave] === largura ? prev : { ...prev, [chave]: largura }));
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
    () => calcularLayout(topicos, alturas, largurasSubs, larguraArea),
    [topicos, alturas, largurasSubs, larguraArea]
  );

  // Posição dos elementos flutuantes sobre a tela (painel e desfoque)
  const [elementosFixos, setElementosFixos] = useState<ElementosFixos | null>(null);
  useLayoutEffect(() => {
    const medirPosicoesFixas = () => {
      if (!window.matchMedia("(min-width: 1280px)").matches) {
        setElementosFixos(null);
        return;
      }

      const navbar = document.querySelector<HTMLElement>("[data-roadmap-navbar]");
      const areaRolagem = document.querySelector<HTMLElement>("[data-roadmap-scroll-container]");
      if (!navbar || !areaRolagem) return;

      const areaRolagemRect = areaRolagem.getBoundingClientRect();
      setElementosFixos({
        topoNavbar: navbar.getBoundingClientRect().bottom,
        areaRolagem: { left: areaRolagemRect.left, width: areaRolagem.clientWidth },
      });
    };

    medirPosicoesFixas();
    window.addEventListener("resize", medirPosicoesFixas);
    return () => window.removeEventListener("resize", medirPosicoesFixas);
  }, [layout.largura, loading, roadmap, topicos.length]);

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
          ? {
              ...t,
              subitens: t.subitens.map((subitem) =>
                subitem.id_subitem === id_subitem ? { ...subitem, estudado } : subitem
              ),
            }
          : t
      )
    );
    try {
      await alternarProgressoSubitem(id_subitem, estudado);
    } catch {
      setTopicos((prev) =>
        prev.map((t) =>
          t.id_topico === id_topico
            ? {
                ...t,
                subitens: t.subitens.map((subitem) =>
                  subitem.id_subitem === id_subitem
                    ? { ...subitem, estudado: !estudado }
                    : subitem
                ),
              }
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
  const etapaAtualId = topicos.find((t) => !topicoConcluido(t))?.id_topico ?? null;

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
    const direcao = lado === "dir" ? 1 : -1;

    // Tronco -> tópico: galho horizontal e reto
    const xInicio = troncoX;
    const xBordaTopico = lado === "dir" ? tp.x : tp.x + tp.w;
    const xTopico = xBordaTopico - direcao * AFASTAMENTO_NOS;
    ligacoes.push({
      chave: `tr-t-${t.id_topico}`,
      d: `M ${xInicio} ${cy} H ${xTopico}`,
      feito: topicoConcluido(t),
    });

    const subitens = t.subitens.flatMap((s) => {
      const sp = posicoes[`s-${s.id_subitem}`];
      if (!sp) return [];
      const xBordaEntrada = lado === "dir" ? sp.x : sp.x + sp.w;
      const xEntrada = xBordaEntrada - direcao * AFASTAMENTO_NOS;
      const sy = sp.y + sp.h / 2;
      return [{ s, xEntrada, sy }];
    });
    const xBordaSaida = lado === "dir" ? tp.x + tp.w : tp.x;
    const xSaida = xBordaSaida + direcao * AFASTAMENTO_NOS;
    const distanciaX = subitens.length
      ? Math.max(0, direcao * (subitens[0].xEntrada - xSaida))
      : 0;
    const xJuncao = xSaida + direcao * Math.min(20, distanciaX * 0.3);
    const comprimentoBarra = Math.min(
      COMPRIMENTO_BARRA_SUB,
      Math.max(0, distanciaX - Math.abs(xJuncao - xSaida) - TRECHO_HORIZONTAL_MINIMO)
    );
    const xInicioBarra = subitens.length
      ? subitens[0].xEntrada - direcao * comprimentoBarra
      : xJuncao;

    if (subitens.length > 0) {
      ligacoes.push({
        chave: `t-s-ramo-${t.id_topico}`,
        d: `M ${xSaida} ${cy} H ${xJuncao}`,
        feito: topicoConcluido(t),
      });
    }

    subitens.forEach(({ s, xEntrada, sy }) => {
      const caminho =
        Math.abs(sy - cy) < 1
          ? `M ${xJuncao} ${cy} H ${xEntrada}`
          : `M ${xJuncao} ${cy} L ${xInicioBarra} ${sy} H ${xEntrada}`;
      ligacoes.push({
        chave: `t-s-${s.id_subitem}`,
        d: caminho,
        feito: s.estudado,
      });
    });
  });
  // Galhos concluídos por último, para ficarem por cima dos pendentes
  ligacoes.sort((a, b) => Number(a.feito) - Number(b.feito));

  // Tronco: madeira até o fim e verde até o último tópico concluído
  const concluidos = topicos.filter((t) => topicoConcluido(t)).map((t) => centros[t.id_topico]);
  const fimConcluido = concluidos.length > 0 ? Math.max(...concluidos) : null;

  const yPontaTronco = fimTronco + 36;

  // Posições e dimensões dos elementos flutuantes (só em telas largas)
  const topoAbaixoNavbar = elementosFixos ? elementosFixos.topoNavbar : 0;
  const metadeArea = elementosFixos ? elementosFixos.areaRolagem.width / 2 : 0;
  const larguraPainel = elementosFixos
    ? Math.min(
        LARGURA_PAINEL,
        elementosFixos.areaRolagem.width * 0.45,
        elementosFixos.areaRolagem.width - MARGEM_PAINEL * 2
      )
    : 0;
  const topoPainel = elementosFixos
    ? Math.max(elementosFixos.topoNavbar + 20, 24)
    : 24;

  return (
    <div className="relative min-h-screen" style={{ backgroundColor: COR_BG_PAGINA, overflowX: "clip" }}>
      <div className="relative z-10">
        <section
          data-banner=""
          className="relative flex min-h-[112px] items-center border-b px-4 py-4 sm:px-6 lg:px-8 xl:pl-[0.8%] xl:pr-0"
          style={{ backgroundColor: COR_BG_HEADER, borderColor: COR_BORDA }}
        >
          <div className="mx-auto w-full max-w-[1260px] xl:max-w-none">
            <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-6 xl:grid-cols-[minmax(0,130fr)_minmax(0,18fr)_minmax(0,287fr)_minmax(0,46fr)_minmax(0,288fr)_minmax(0,47fr)_minmax(0,286fr)_minmax(0,167fr)] xl:gap-0">
              {/* Voltar, marcador e identificação da trilha */}
              <div className="flex min-w-0 items-center gap-4 xl:contents">
                <div className="flex shrink-0 items-center gap-2 xl:col-start-1 xl:justify-center xl:gap-3">
                  <Link
                    href="/dashboard/user/inicio"
                    aria-label="Voltar aos roadmaps"
                    title="Voltar aos roadmaps"
                    className="flex h-[30px] w-[30px] items-center justify-center rounded-full border transition-colors hover:bg-white/70"
                    style={{ color: COR_ACCENT, borderColor: COR_ACCENT, backgroundColor: COR_BG_HEADER }}
                  >
                    <ArrowLeft size={18} />
                  </Link>
                  <button
                    type="button"
                    aria-label={roadmap.meta ? "Remover das metas" : "Adicionar às metas"}
                    aria-pressed={Boolean(roadmap.meta)}
                    disabled={metaAtualizando}
                    onClick={handleAlternarMeta}
                    className="flex h-[30px] w-[30px] items-center justify-center rounded-full border transition-colors disabled:cursor-wait disabled:opacity-60"
                    style={{
                      color: COR_ACCENT,
                      borderColor: COR_ACCENT,
                      backgroundColor: roadmap.meta ? "#fff3c4" : COR_BG_HEADER,
                    }}
                    title={roadmap.meta ? "Remover das metas" : "Adicionar às metas"}
                  >
                    {metaAtualizando ? (
                      <span className="h-4 w-4 animate-pulse rounded-full border-2 border-current border-r-transparent" />
                    ) : (
                      <Bookmark size={15} fill={roadmap.meta ? "currentColor" : "none"} />
                    )}
                  </button>
                </div>

                <div className="min-w-0 max-w-[22rem] flex-1 xl:col-start-3 xl:max-w-none xl:px-1.5 xl:text-center">
                  <h1
                    title={roadmap.titulo}
                    className="whitespace-normal break-words text-[22px] font-bold leading-tight text-gray-900"
                    style={{
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {roadmap.titulo}
                  </h1>
                  {totalItens > 0 && (
                    <div
                      role="progressbar"
                      aria-label="Progresso da trilha"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percentual}
                      className="mt-2 h-2.5 overflow-hidden rounded-full xl:mx-auto xl:h-3 xl:w-[83%]"
                      style={{ backgroundColor: "#eedf9a" }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentual}%`, backgroundColor: COR_ACCENT }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Legenda */}
              <ul
                className="flex h-[46px] items-center justify-center gap-x-3 rounded-2xl border bg-white/75 px-4 text-xs whitespace-nowrap text-gray-700 xl:col-start-5"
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
                  className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow-md transition motion-safe:hover:-translate-y-0.5 hover:shadow-lg xl:col-start-7"
                  style={{ backgroundColor: COR_ACCENT }}
                >
                  <Rocket size={15} />
                  Continuar de onde parou
                </button>
              ) : (
                <div aria-hidden="true" className="xl:col-start-7" />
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
                    strokeLinecap="butt"
                    strokeLinejoin="miter"
                  />
                  {fimConcluido !== null && (
                    <path
                      d={caminhoTronco(troncoX, raiz.y + raiz.h - 6, yPontaTronco)}
                      fill="none"
                      stroke={COR_CONCLUIDO}
                      strokeWidth={ESPESSURA_GALHO}
                      strokeLinecap="butt"
                      strokeLinejoin="miter"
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
                      strokeLinecap="butt"
                      strokeLinejoin="miter"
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
                        larguraMax={layout.subW}
                        selecionado={selecao?.tipo === "subitem" && selecao.id === s.id_subitem}
                        onClick={() => setSelecao({ tipo: "subitem", id: s.id_subitem, idTopico: t.id_topico })}
                        onToggle={() => handleToggleSubitem(t.id_topico, s.id_subitem, !s.estudado)}
                        aoMedir={aoMedir}
                        aoMedirLargura={aoMedirLarguraSub}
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
            top: topoAbaixoNavbar,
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

      {/* Drawer de detalhes: abre no lado oposto ao nó selecionado */}
      {selecao && (
        <aside
          data-painel=""
          aria-live="polite"
          aria-label="Detalhes do item selecionado"
          className={
            elementosFixos
              ? "fixed z-40 flex flex-col overflow-hidden rounded-2xl border-2 shadow-2xl"
              : "fixed inset-x-0 bottom-0 z-40 flex max-h-[80dvh] flex-col overflow-hidden rounded-t-2xl border-2 shadow-2xl"
          }
          style={{
            borderColor: COR_SELECAO,
            backgroundColor: COR_LAVANDA_BG,
            ...(elementosFixos
              ? {
                  top: topoPainel,
                  bottom: 24,
                  width: larguraPainel,
                  left:
                    ladoPainel === "esq"
                      ? elementosFixos.areaRolagem.left + MARGEM_PAINEL
                      : elementosFixos.areaRolagem.left +
                        elementosFixos.areaRolagem.width -
                        larguraPainel -
                        MARGEM_PAINEL,
                }
              : {}),
          }}
        >
          {/* Cabeçalho fixo do drawer */}
          <div
            className="flex shrink-0 items-center justify-between border-b px-6 py-4"
            style={{ borderColor: COR_LAVANDA_BORDA }}
          >
            <span className="text-xs font-semibold tracking-wide text-gray-500">
              DETALHES DO CONTEÚDO
            </span>
            <button
              type="button"
              onClick={() => setSelecao(null)}
              aria-label="Fechar painel"
              title="Fechar painel"
              className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:bg-white"
              style={{ color: COR_ACCENT, borderColor: COR_LAVANDA_BORDA }}
            >
              <X size={19} />
            </button>
          </div>

          {/* Conteúdo rolável */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6 md:p-8">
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