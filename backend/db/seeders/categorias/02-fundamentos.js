// Categoria: FUNDAMENTOS DA PROGRAMAÇÃO (ordem 2)
// Base conceitual para escrever código com qualidade.
//
// A ordem dos arrays define a ordem na tela (roadmaps, tópicos e subtópicos).
// Descrições: uma frase curta (<= 140 caracteres). O foco da página são os recursos.

export default {
  nome: "FUNDAMENTOS DA PROGRAMAÇÃO",
  slug: "fundamentos-da-programacao",
  ordem: 2,
  roadmaps: [
    // ------------------------------------------------------------------
    // 1. Lógica e Algoritmos
    // ------------------------------------------------------------------
    {
      titulo: "Lógica e Algoritmos",
      descricao: "Como pensar de forma estruturada para resolver problemas com código.",
      ativo: true,
      labels: ["iniciante", "logica"],
      topicos: [
        {
          titulo: "O que é Lógica de Programação",
          descricao: "A base do raciocínio para escrever algoritmos.",
          recursos: [
            { label: "Curso em Vídeo — Algoritmos", url: "https://www.cursoemvideo.com/curso/algoritmos/" },
          ],
          subitens: [
            { titulo: "Pensamento Computacional", descricao: "Decompor problemas em passos menores e reutilizáveis." },
            { titulo: "Algoritmos no Dia a Dia", descricao: "Sequências de passos que usamos sem perceber." },
          ],
        },
        {
          titulo: "Variáveis, Tipos e Operadores",
          descricao: "Como guardar valores e fazer operações com eles.",
          subitens: [
            { titulo: "Tipos Primitivos", descricao: "Números, textos, booleanos e nulos." },
            { titulo: "Operadores Aritméticos e Lógicos", descricao: "Soma, comparação, E, OU e NÃO." },
          ],
        },
        {
          titulo: "Estruturas Condicionais",
          descricao: "Tomada de decisão no código.",
          recursos: [
            { label: "MDN — if...else", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/if...else" },
          ],
          subitens: [
            { titulo: "if, else e else if", descricao: "Escolhendo caminhos com base em condições." },
            { titulo: "switch", descricao: "Múltiplas opções para um mesmo valor." },
          ],
        },
        {
          titulo: "Estruturas de Repetição",
          descricao: "Repetindo ações enquanto uma condição se mantém.",
          recursos: [
            { label: "MDN — Loops e iteração", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Loops_and_iteration" },
          ],
          subitens: [
            { titulo: "for", descricao: "Ideal para repetições com contagem conhecida." },
            { titulo: "while e do...while", descricao: "Repetições baseadas em condição." },
          ],
        },
        {
          titulo: "Praticando Algoritmos",
          descricao: "Plataformas para treinar lógica com problemas reais.",
          recursos: [
            { label: "Beecrowd — Exercícios", url: "https://judge.beecrowd.com/" },
            { label: "Exercism — Prática", url: "https://exercism.org/" },
            { label: "Codewars — Katas", url: "https://www.codewars.com/" },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 2. Estrutura de Dados Essenciais
    // ------------------------------------------------------------------
    {
      titulo: "Estrutura de Dados Essenciais",
      descricao: "As formas mais comuns de organizar e acessar dados em um programa.",
      ativo: true,
      labels: ["iniciante", "estrutura-de-dados"],
      topicos: [
        {
          titulo: "Arrays e Listas",
          descricao: "Sequências ordenadas de elementos.",
          recursos: [
            { label: "MDN — Arrays", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array" },
          ],
          subitens: [
            { titulo: "Acesso e Iteração", descricao: "Índices, length e laços sobre listas." },
            { titulo: "Métodos Úteis", descricao: "push, pop, map, filter e reduce." },
          ],
        },
        {
          titulo: "Pilhas e Filas",
          descricao: "Estruturas com regras de entrada e saída.",
          subitens: [
            { titulo: "Pilha (LIFO)", descricao: "O último a entrar é o primeiro a sair." },
            { titulo: "Fila (FIFO)", descricao: "O primeiro a entrar é o primeiro a sair." },
          ],
        },
        {
          titulo: "Mapas e Conjuntos",
          descricao: "Estruturas para busca rápida por chave e unicidade.",
          recursos: [
            { label: "MDN — Map", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Map" },
            { label: "MDN — Set", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Set" },
          ],
          subitens: [
            { titulo: "Dicionários (chave-valor)", descricao: "Associando valores a chaves únicas." },
            { titulo: "Conjuntos", descricao: "Coleções sem elementos repetidos." },
          ],
        },
        {
          titulo: "Árvores e Grafos (Introdução)",
          descricao: "Estruturas hierárquicas e de rede que aparecem em muitos problemas.",
          subitens: [
            { titulo: "Árvores", descricao: "Hierarquias como sistemas de arquivos e DOM." },
            { titulo: "Grafos", descricao: "Redes de conexões: mapas, amizades, rotas." },
          ],
        },
        {
          titulo: "Complexidade (Big O) Básica",
          descricao: "Entenda o custo de um algoritmo antes de otimizar.",
          recursos: [
            { label: "Big-O Cheat Sheet", url: "https://www.bigocheatsheet.com/" },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 3. Funções e Modularização
    // ------------------------------------------------------------------
    {
      titulo: "Funções e Modularização",
      descricao: "Organize o código em blocos reutilizáveis e fáceis de manter.",
      ativo: true,
      labels: ["iniciante", "funcoes"],
      topicos: [
        {
          titulo: "O que são Funções",
          descricao: "Blocos que executam uma tarefa específica.",
          recursos: [
            { label: "MDN — Funções", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Functions" },
          ],
        },
        {
          titulo: "Parâmetros e Retorno",
          descricao: "Como passar dados para funções e receber resultados.",
          subitens: [
            { titulo: "Parâmetros Obrigatórios e Opcionais", descricao: "Valores padrão e parâmetros rest." },
            { titulo: "Retorno de Valores", descricao: "O que a função devolve e por quê." },
          ],
        },
        {
          titulo: "Escopo e Closures",
          descricao: "Onde uma variável vive e por quanto tempo.",
          recursos: [
            { label: "MDN — Escopo", url: "https://developer.mozilla.org/pt-BR/docs/Glossary/Scope" },
          ],
          subitens: [
            { titulo: "Escopo Global, Local e de Bloco", descricao: "var, let e const na prática." },
            { titulo: "Closures", descricao: "Funções que lembram do contexto onde nasceram." },
          ],
        },
        {
          titulo: "Módulos",
          descricao: "Separando o código em arquivos e responsabilidades.",
          recursos: [
            { label: "MDN — Módulos JavaScript", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Modules" },
          ],
          subitens: [
            { titulo: "Import e Export", descricao: "ES Modules: a forma moderna de organizar código." },
            { titulo: "CommonJS", descricao: "require e module.exports no Node.js." },
          ],
        },
        {
          titulo: "Boas Práticas",
          descricao: "Funções pequenas, com nomes claros e uma única responsabilidade.",
          subitens: [
            { titulo: "Funções Puras", descricao: "Sem efeitos colaterais: mesmo input, mesmo output." },
            { titulo: "Nomes Significativos", descricao: "O nome da função deve dizer o que ela faz." },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 4. Programação Orientada a Objetos
    // ------------------------------------------------------------------
    {
      titulo: "Programação Orientada a Objetos",
      descricao: "Modele problemas do mundo real com classes, objetos e responsabilidades.",
      ativo: true,
      labels: ["intermediario", "poo"],
      topicos: [
        {
          titulo: "Classes e Objetos",
          descricao: "A base da POO: moldes e instâncias.",
          recursos: [
            { label: "MDN — Classes", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Classes" },
          ],
          subitens: [
            { titulo: "Atributos e Métodos", descricao: "O que um objeto sabe e o que ele faz." },
            { titulo: "Construtores", descricao: "Como inicializar um objeto ao criá-lo." },
          ],
        },
        {
          titulo: "Encapsulamento",
          descricao: "Protegendo o estado interno e expondo só o necessário.",
          subitens: [
            { titulo: "Público, Privado e Protegido", descricao: "Visibilidade de atributos e métodos." },
            { titulo: "Getters e Setters", descricao: "Acesso controlado a propriedades." },
          ],
        },
        {
          titulo: "Herança",
          descricao: "Reaproveitando comportamento entre classes.",
          subitens: [
            { titulo: "Classes Base e Derivadas", descricao: "extends e super na prática." },
            { titulo: "Quando Evitar Herança", descricao: "Nem sempre herdar é a melhor escolha." },
          ],
        },
        {
          titulo: "Polimorfismo",
          descricao: "Um mesmo método, comportamentos diferentes.",
          subitens: [
            { titulo: "Sobrescrita de Métodos", descricao: "Subclasses alterando o comportamento do pai." },
            { titulo: "Interfaces e Contratos", descricao: "Definindo o que uma classe deve implementar." },
          ],
        },
        {
          titulo: "Composição",
          descricao: "Alternativa flexível à herança.",
          recursos: [
            { label: "MDN — Object-oriented JavaScript", url: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/Objects/Object-oriented_JS" },
          ],
          subitens: [
            { titulo: "Composição vs Herança", descricao: "Quando usar cada abordagem." },
            { titulo: "Injeção de Dependência", descricao: "Objetos que recebem suas dependências de fora." },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 5. Tratamento de Erros e Debugging
    // ------------------------------------------------------------------
    {
      titulo: "Tratamento de Erros e Debugging",
      descricao: "Aprenda a encontrar, entender e corrigir problemas no seu código.",
      ativo: true,
      labels: ["intermediario", "debugging"],
      topicos: [
        {
          titulo: "Erros e Exceções",
          descricao: "O que são e por que acontecem.",
          recursos: [
            { label: "MDN — Tratamento de exceções", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Control_flow_and_error_handling" },
          ],
          subitens: [
            { titulo: "Erros de Sintaxe, Runtime e Lógica", descricao: "As três categorias que você vai encontrar." },
            { titulo: "Tipos de Erro", descricao: "Error, TypeError, ReferenceError e outros." },
          ],
        },
        {
          titulo: "try/catch/finally",
          descricao: "Como capturar e responder a erros.",
          subitens: [
            { titulo: "Lançando Erros (throw)", descricao: "Criando e propagando exceções." },
            { titulo: "Boas Práticas", descricao: "O que fazer e o que evitar dentro do catch." },
          ],
        },
        {
          titulo: "Debugging com Ferramentas",
          descricao: "Use o navegador e o editor para investigar problemas.",
          recursos: [
            { label: "Chrome DevTools — Debug", url: "https://developer.chrome.com/docs/devtools/javascript/" },
            { label: "VS Code — Debugging", url: "https://code.visualstudio.com/docs/editor/debugging" },
          ],
          subitens: [
            { titulo: "Breakpoints", descricao: "Pausando a execução para inspecionar o estado." },
            { titulo: "Console e Inspeção", descricao: "console.log, console.table e afins." },
          ],
        },
        {
          titulo: "Logs e Observabilidade",
          descricao: "Registrar informações para entender o que aconteceu.",
          subitens: [
            { titulo: "Níveis de Log", descricao: "debug, info, warn e error." },
            { titulo: "Logs Estruturados", descricao: "Logs em JSON para facilitar análise." },
          ],
        },
        {
          titulo: "Estratégias de Investigação",
          descricao: "Como isolar um bug sem perder tempo.",
          subitens: [
            { titulo: "Reproduzir o Problema", descricao: "O passo zero de qualquer investigação." },
            { titulo: "Isolar e Reduzir", descricao: "Dividir o problema até achar a causa." },
            { titulo: "Rubber Duck Debugging", descricao: "Explicar o problema em voz alta funciona." },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 6. Manipulação de Arquivos e Dados
    // ------------------------------------------------------------------
    {
      titulo: "Manipulação de Arquivos e Dados",
      descricao: "Leia, escreva e transforme dados em arquivos e formatos comuns.",
      ativo: true,
      labels: ["intermediario", "dados"],
      topicos: [
        {
          titulo: "Ler e Escrever Arquivos",
          descricao: "O básico de I/O no sistema de arquivos.",
          recursos: [
            { label: "Node.js — File system", url: "https://nodejs.org/api/fs.html" },
          ],
          subitens: [
            { titulo: "Leitura Síncrona e Assíncrona", descricao: "Diferenças e quando usar cada uma." },
            { titulo: "Escrita e Append", descricao: "Criar, sobrescrever e adicionar conteúdo." },
          ],
        },
        {
          titulo: "JSON",
          descricao: "O formato de troca de dados mais comum na web.",
          recursos: [
            { label: "MDN — JSON", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/JSON" },
          ],
          subitens: [
            { titulo: "Parse e Stringify", descricao: "Convertendo entre objeto e texto." },
            { titulo: "Boas Práticas", descricao: "Chaves consistentes, tamanho e validação." },
          ],
        },
        {
          titulo: "CSV e Planilhas",
          descricao: "Trabalhando com dados tabulares.",
          subitens: [
            { titulo: "Lendo CSV", descricao: "Separadores, cabeçalhos e campos com vírgulas." },
            { titulo: "Escrevendo CSV", descricao: "Exportando dados de forma compatível." },
          ],
        },
        {
          titulo: "Expressões Regulares",
          descricao: "Buscando e validando padrões em texto.",
          recursos: [
            { label: "MDN — Regex", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Regular_expressions" },
            { label: "Regex101 — Testador", url: "https://regex101.com/" },
          ],
        },
        {
          titulo: "Consumo de APIs",
          descricao: "Buscando dados de outros serviços pela internet.",
          recursos: [
            { label: "MDN — Fetch API", url: "https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API/Using_Fetch" },
          ],
          subitens: [
            { titulo: "Requisições HTTP", descricao: "GET, POST e o ciclo request/response." },
            { titulo: "Tratando Respostas e Erros", descricao: "status, JSON e exceções de rede." },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 7. Introdução a Banco de Dados Relacionais
    // ------------------------------------------------------------------
    {
      titulo: "Introdução a Banco de Dados Relacionais",
      descricao: "Entenda tabelas, relacionamentos e SQL para persistir dados.",
      ativo: true,
      labels: ["intermediario", "banco-de-dados"],
      topicos: [
        {
          titulo: "O que é um Banco Relacional",
          descricao: "Tabelas, esquemas e integridade de dados.",
          recursos: [
            { label: "PostgreSQL — Tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html" },
          ],
          subitens: [
            { titulo: "Tabelas, Linhas e Colunas", descricao: "A estrutura fundamental de um banco relacional." },
            { titulo: "Tipos de Dados", descricao: "Texto, números, datas, booleanos e JSON." },
          ],
        },
        {
          titulo: "Chaves e Relacionamentos",
          descricao: "Como conectar tabelas de forma consistente.",
          subitens: [
            { titulo: "Chave Primária", descricao: "Identificador único de cada linha." },
            { titulo: "Chave Estrangeira", descricao: "Referência a uma linha de outra tabela." },
            { titulo: "Relacionamentos 1:N e N:N", descricao: "Um para muitos e muitos para muitos." },
          ],
        },
        {
          titulo: "SQL Básico",
          descricao: "As consultas que você mais vai usar no dia a dia.",
          recursos: [
            { label: "W3Schools — SQL Tutorial", url: "https://www.w3schools.com/sql/" },
          ],
          subitens: [
            { titulo: "SELECT, WHERE e ORDER BY", descricao: "Consultando e filtrando dados." },
            { titulo: "INSERT, UPDATE e DELETE", descricao: "Alterando dados com segurança." },
          ],
        },
        {
          titulo: "JOINs e Consultas",
          descricao: "Combinando tabelas em uma única consulta.",
          subitens: [
            { titulo: "INNER, LEFT e RIGHT JOIN", descricao: "As junções mais comuns." },
            { titulo: "GROUP BY e Agregações", descricao: "Contando, somando e agrupando resultados." },
          ],
        },
        {
          titulo: "Modelagem e Normalização",
          descricao: "Organizando o esquema para evitar redundância.",
          subitens: [
            { titulo: "Formas Normais", descricao: "1FN, 2FN e 3FN explicadas de forma simples." },
            { titulo: "Índices", descricao: "Acelerando consultas sem comprometer a escrita." },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 8. Como a Internet Funciona
    // ------------------------------------------------------------------
    {
      titulo: "Como a Internet Funciona",
      descricao: "O caminho entre um clique e a resposta do servidor.",
      ativo: true,
      labels: ["iniciante", "internet"],
      topicos: [
        {
          titulo: "Cliente e Servidor",
          descricao: "A base da comunicação na web.",
          recursos: [
            { label: "MDN — Como a internet funciona", url: "https://developer.mozilla.org/pt-BR/docs/Learn/Common_questions/Web_mechanics/How_does_the_Internet_work" },
          ],
        },
        {
          titulo: "HTTP e HTTPS",
          descricao: "O protocolo que rege a web.",
          recursos: [
            { label: "MDN — HTTP", url: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Overview" },
          ],
          subitens: [
            { titulo: "Métodos HTTP", descricao: "GET, POST, PUT, PATCH e DELETE." },
            { titulo: "Status Codes", descricao: "200, 301, 404, 500 e o que significam." },
            { titulo: "Cabeçalhos e Corpo", descricao: "Headers, Content-Type e payload." },
          ],
        },
        {
          titulo: "DNS",
          descricao: "Como nomes viram endereços IP.",
          subitens: [
            { titulo: "Resolução de Nomes", descricao: "O caminho de uma consulta DNS." },
            { titulo: "Registros DNS", descricao: "A, AAAA, CNAME e MX." },
          ],
        },
        {
          titulo: "IP, TCP e UDP",
          descricao: "Como os dados viajam pela rede.",
          subitens: [
            { titulo: "Endereços IP", descricao: "IPv4, IPv6 e NAT." },
            { titulo: "TCP vs UDP", descricao: "Confiabilidade versus velocidade." },
          ],
        },
        {
          titulo: "APIs REST",
          descricao: "O padrão de comunicação entre sistemas na web.",
          recursos: [
            { label: "MDN — APIs Web", url: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/Client-side_web_APIs/Introduction" },
          ],
          subitens: [
            { titulo: "Recursos e Endpoints", descricao: "URLs que representam recursos." },
            { titulo: "JSON como Formato", descricao: "O formato padrão de troca de dados." },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 9. Noções de Sistemas Operacionais
    // ------------------------------------------------------------------
    {
      titulo: "Noções de Sistemas Operacionais",
      descricao: "O que acontece por baixo do seu código: processos, memória e arquivos.",
      ativo: true,
      labels: ["iniciante", "sistemas-operacionais"],
      topicos: [
        {
          titulo: "Processos e Threads",
          descricao: "Como o sistema executa programas ao mesmo tempo.",
          recursos: [
            { label: "CS50 — Sistemas Operacionais", url: "https://cs50.harvard.edu/x/" },
          ],
          subitens: [
            { titulo: "Processos", descricao: "Instâncias de programas em execução." },
            { titulo: "Threads", descricao: "Linhas de execução dentro de um processo." },
          ],
        },
        {
          titulo: "Memória",
          descricao: "Onde os dados e o código vivem enquanto o programa roda.",
          subitens: [
            { titulo: "Memória RAM e Virtual", descricao: "Como o sistema gerencia o espaço disponível." },
            { titulo: "Stack e Heap", descricao: "As duas regiões de memória que você mais ouve falar." },
          ],
        },
        {
          titulo: "Sistemas de Arquivos",
          descricao: "Como o sistema organiza pastas e arquivos.",
          subitens: [
            { titulo: "Caminhos Absolutos e Relativos", descricao: "Navegando entre diretórios com segurança." },
            { titulo: "Extensões e Permissões", descricao: "O que cada extensão significa e como o acesso é controlado." },
          ],
        },
        {
          titulo: "Terminal e Shell",
          descricao: "A interface de texto do sistema operacional.",
          recursos: [
            { label: "MDN — Linha de comando", url: "https://developer.mozilla.org/pt-BR/docs/Learn/Tools_and_testing/Understanding_client-side_tools/Command_line" },
          ],
          subitens: [
            { titulo: "Comandos Básicos", descricao: "ls, cd, mkdir, rm e cp." },
            { titulo: "Variáveis de Ambiente", descricao: "Configurações que afetam seus programas." },
          ],
        },
        {
          titulo: "Gerenciamento de Pacotes",
          descricao: "Instalando e atualizando programas pelo terminal.",
          subitens: [
            { titulo: "Gerenciadores de Pacotes", descricao: "apt, brew, npm e pip." },
            { titulo: "Ambientes Virtuais", descricao: "Isolando dependências por projeto." },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 10. Matemática e Lógica para Programação
    // ------------------------------------------------------------------
    {
      titulo: "Matemática e Lógica para Programação",
      descricao: "A base matemática e lógica que aparece no dia a dia do código.",
      ativo: true,
      labels: ["iniciante", "matematica"],
      topicos: [
        {
          titulo: "Lógica Booleana",
          descricao: "Os operadores que governam decisões no código.",
          recursos: [
            { label: "Khan Academy — Lógica", url: "https://pt.khanacademy.org/computing/ap-computer-science-principles" },
          ],
          subitens: [
            { titulo: "AND, OR e NOT", descricao: "Os três operadores fundamentais." },
            { titulo: "Tabelas-Verdade", descricao: "Como analisar expressões booleanas." },
          ],
        },
        {
          titulo: "Sistemas de Numeração",
          descricao: "Binário, hexadecimal e decimal na computação.",
          subitens: [
            { titulo: "Binário", descricao: "Como o computador enxerga números." },
            { titulo: "Hexadecimal", descricao: "Usado em cores, memória e depuração." },
          ],
        },
        {
          titulo: "Aritmética e Álgebra",
          descricao: "Operações e equações que aparecem em algoritmos.",
          subitens: [
            { titulo: "Operações Básicas", descricao: "Soma, subtração, multiplicação e divisão." },
            { titulo: "Porcentagem e Regra de Três", descricao: "Cálculos do dia a dia que viram código." },
          ],
        },
        {
          titulo: "Estatística Básica",
          descricao: "Média, mediana e distribuição de dados.",
          recursos: [
            { label: "Khan Academy — Estatística", url: "https://pt.khanacademy.org/math/statistics-probability" },
          ],
          subitens: [
            { titulo: "Média, Mediana e Moda", descricao: "As três medidas de tendência central." },
            { titulo: "Distribuição de Dados", descricao: "Como dados se espalham e o que isso indica." },
          ],
        },
        {
          titulo: "Probabilidade",
          descricao: "Noções básicas para entender aleatoriedade e algoritmos.",
          subitens: [
            { titulo: "Eventos e Probabilidade", descricao: "O básico de chances e resultados possíveis." },
            { titulo: "Probabilidade Condicional", descricao: "Como a chance muda quando já sabemos algo." },
          ],
        },
      ],
    },
  ],
};