// Categoria: COMECE AQUI (ordem 1)
// Ponto de partida para quem nunca programou.
//
// A ordem dos arrays define a ordem na tela (roadmaps, tópicos e subtópicos).
// Descrições: uma frase curta (<= 140 caracteres). O foco da página são os recursos.

export default {
  nome: "COMECE AQUI",
  slug: "comece-aqui",
  ordem: 1,
  roadmaps: [
    // ------------------------------------------------------------------
    // 1. Descubra a Programação
    // ------------------------------------------------------------------
    {
      titulo: "Descubra a Programação",
      descricao: "Entenda o que é programação, o que faz um dev e as principais áreas da tecnologia.",
      ativo: true,
      labels: ["iniciante", "fundamentos"],
      topicos: [
        {
          titulo: "O que é Programação",
          descricao: "A ideia central de instruir o computador a resolver problemas.",
          recursos: [
            { label: "freeCodeCamp — What is Programming?", url: "https://www.freecodecamp.org/news/what-is-programming/" },
            { label: "Code.org — Aprenda a programar", url: "https://code.org/learn" },
          ],
          subitens: [
            {
              titulo: "O que é um Algoritmo",
              descricao: "Sequência lógica de passos para resolver um problema.",
              recursos: [
                { label: "Khan Academy — Algoritmos", url: "https://pt.khanacademy.org/computing/computer-science/algorithms" },
              ],
            },
            {
              titulo: "Linguagens de Programação",
              descricao: "Como diferentes linguagens resolvem diferentes problemas.",
              recursos: [
                { label: "MDN — O que é JavaScript?", url: "https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/First_steps/What_is_JavaScript" },
                { label: "Python — Getting Started", url: "https://www.python.org/about/gettingstarted/" },
              ],
            },
          ],
        },
        {
          titulo: "O que faz um Desenvolvedor",
          descricao: "As atividades e responsabilidades do dia a dia de quem programa.",
          subitens: [
            {
              titulo: "Frontend, Backend e Fullstack",
              descricao: "As três frentes mais comuns do desenvolvimento web.",
              recursos: [
                { label: "freeCodeCamp — Frontend vs Backend", url: "https://www.freecodecamp.org/news/frontend-vs-backend-whats-the-difference/" },
              ],
            },
            {
              titulo: "Desenvolvimento Mobile",
              descricao: "O que é e como funciona o desenvolvimento de apps.",
              recursos: [
                { label: "MDN — Desenvolvimento Web", url: "https://developer.mozilla.org/pt-BR/docs/Learn" },
              ],
            },
          ],
        },
        {
          titulo: "Áreas da Tecnologia",
          descricao: "Um panorama das principais carreiras em tecnologia.",
          recursos: [
            { label: "roadmap.sh — Developer Roadmaps", url: "https://roadmap.sh/" },
          ],
          subitens: [
            { titulo: "Desenvolvimento Web", descricao: "Sites, sistemas e aplicações para a internet." },
            { titulo: "Desenvolvimento Mobile", descricao: "Aplicativos para Android e iOS." },
            { titulo: "Dados e Inteligência Artificial", descricao: "Análise de dados, ciência de dados e IA." },
            { titulo: "Infraestrutura e DevOps", descricao: "Servidores, cloud, automação e deploy." },
            { titulo: "Segurança da Informação", descricao: "Proteção de sistemas, redes e dados." },
          ],
        },
        {
          titulo: "Como Aprender a Programar",
          descricao: "Estratégias práticas para aprender com consistência.",
          subitens: [
            {
              titulo: "Praticar com Projetos",
              descricao: "Aprender construindo coisas reais desde o início.",
              recursos: [
                { label: "freeCodeCamp — Currículo", url: "https://www.freecodecamp.org/learn/" },
              ],
            },
            {
              titulo: "Comunidade e Networking",
              descricao: "Onde encontrar ajuda e trocar conhecimento.",
              recursos: [
                { label: "Rocketseat — Comunidade", url: "https://www.rocketseat.com.br/comunidade" },
                { label: "DIO — Comunidade", url: "https://www.dio.me/" },
              ],
            },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 2. Lógica de Programação e Algoritmos
    // ------------------------------------------------------------------
    {
      titulo: "Lógica de Programação e Algoritmos",
      descricao: "Os fundamentos para pensar como programador: variáveis, condições, repetições e funções.",
      ativo: true,
      labels: ["iniciante", "logica"],
      topicos: [
        {
          titulo: "Fundamentos da Lógica",
          descricao: "Os blocos básicos de qualquer programa.",
          recursos: [
            { label: "Curso em Vídeo — Algoritmos", url: "https://www.cursoemvideo.com/curso/algoritmos/" },
          ],
          subitens: [
            {
              titulo: "Variáveis e Tipos de Dados",
              descricao: "Como guardar valores e quais tipos existem.",
              recursos: [
                { label: "Khan Academy — Variáveis", url: "https://pt.khanacademy.org/computing/computer-programming/programming/variables" },
              ],
            },
            {
              titulo: "Operadores",
              descricao: "Aritméticos, lógicos e de comparação.",
            },
          ],
        },
        {
          titulo: "Estruturas de Controle",
          descricao: "Como o programa decide e repete ações.",
          subitens: [
            {
              titulo: "Condicionais (if/else, switch)",
              descricao: "Tomada de decisão dentro do código.",
              recursos: [
                { label: "MDN — if...else", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/if...else" },
              ],
            },
            {
              titulo: "Repetição (for, while)",
              descricao: "Laços para executar tarefas várias vezes.",
              recursos: [
                { label: "MDN — Loops e iteração", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Loops_and_iteration" },
              ],
            },
          ],
        },
        {
          titulo: "Funções",
          descricao: "Modularizando o código em blocos reutilizáveis.",
          subitens: [
            {
              titulo: "O que são Funções",
              descricao: "Blocos que executam uma tarefa específica.",
              recursos: [
                { label: "MDN — Funções", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Functions" },
              ],
            },
            {
              titulo: "Parâmetros e Retorno",
              descricao: "Como passar dados e receber resultados.",
            },
          ],
        },
        {
          titulo: "Estruturas de Dados Básicas",
          descricao: "Formas de organizar e acessar dados.",
          subitens: [
            {
              titulo: "Arrays e Vetores",
              descricao: "Listas ordenadas de valores.",
              recursos: [
                { label: "MDN — Arrays", url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array" },
              ],
            },
            {
              titulo: "Listas e Dicionários",
              descricao: "Estruturas para conjuntos e pares chave-valor.",
            },
          ],
        },
        {
          titulo: "Algoritmos Clássicos",
          descricao: "Problemas comuns e como resolvê-los.",
          subitens: [
            {
              titulo: "Busca e Ordenação",
              descricao: "Algoritmos fundamentais para encontrar e ordenar dados.",
              recursos: [
                { label: "Khan Academy — Algoritmos", url: "https://pt.khanacademy.org/computing/computer-science/algorithms" },
              ],
            },
            {
              titulo: "Prática com Exercícios",
              descricao: "Plataformas para treinar lógica com problemas reais.",
              recursos: [
                { label: "Exercism — Prática", url: "https://exercism.org/" },
                { label: "Beecrowd — Exercícios", url: "https://judge.beecrowd.com/" },
                { label: "Codewars — Katas", url: "https://www.codewars.com/" },
              ],
            },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 3. Configure seu Ambiente
    // ------------------------------------------------------------------
    {
      titulo: "Configure seu Ambiente",
      descricao: "Prepare o computador com terminal, editor e ferramentas para começar a programar.",
      ativo: true,
      labels: ["iniciante", "setup"],
      topicos: [
        {
          titulo: "Conheça seu Sistema Operacional",
          descricao: "Entenda o básico do sistema que você usa.",
          subitens: [
            {
              titulo: "Windows, Linux e macOS",
              descricao: "Diferenças e quando cada um é usado.",
            },
          ],
        },
        {
          titulo: "Terminal e Linha de Comando",
          descricao: "A forma mais direta de conversar com o computador.",
          recursos: [
            { label: "MDN — Linha de comando", url: "https://developer.mozilla.org/pt-BR/docs/Learn/Tools_and_testing/Understanding_client-side_tools/Command_line" },
          ],
          subitens: [
            {
              titulo: "Comandos Básicos",
              descricao: "Navegar entre pastas, criar arquivos e executar programas.",
            },
            {
              titulo: "Navegação e Caminhos",
              descricao: "Entenda caminhos absolutos e relativos.",
            },
          ],
        },
        {
          titulo: "Editor de Código / IDE",
          descricao: "Onde você vai escrever seus programas.",
          recursos: [
            { label: "Visual Studio Code — Download", url: "https://code.visualstudio.com/" },
          ],
          subitens: [
            { titulo: "VS Code", descricao: "O editor mais popular para desenvolvimento." },
            { titulo: "Extensões Essenciais", descricao: "Plugins que aumentam a produtividade." },
          ],
        },
        {
          titulo: "Instalando Ferramentas",
          descricao: "As primeiras ferramentas que você vai precisar.",
          subitens: [
            {
              titulo: "Node.js",
              descricao: "Ambiente para rodar JavaScript no computador.",
              recursos: [
                { label: "Node.js — Download", url: "https://nodejs.org/" },
              ],
            },
            {
              titulo: "Python",
              descricao: "Linguagem versátil e amigável para iniciantes.",
              recursos: [
                { label: "Python — Download", url: "https://www.python.org/downloads/" },
              ],
            },
            {
              titulo: "Git",
              descricao: "Controle de versão para acompanhar seu código.",
              recursos: [
                { label: "Git — Download", url: "https://git-scm.com/downloads" },
              ],
            },
          ],
        },
        {
          titulo: "Ambiente de Desenvolvimento",
          descricao: "Configurações e boas práticas para trabalhar bem.",
          subitens: [
            { titulo: "Variáveis de Ambiente", descricao: "Como guardar configurações sensíveis com segurança." },
            { titulo: "Testando o Ambiente", descricao: "Verifique se tudo está instalado e funcionando." },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 4. Git e GitHub para Iniciantes
    // ------------------------------------------------------------------
    {
      titulo: "Git e GitHub para Iniciantes",
      descricao: "Aprenda a versionar seu código e colaborar com outras pessoas usando Git e GitHub.",
      ativo: true,
      labels: ["iniciante", "ferramentas"],
      topicos: [
        {
          titulo: "O que é Controle de Versão",
          descricao: "Por que versionar código é essencial.",
          recursos: [
            { label: "Pro Git — Livro em português", url: "https://git-scm.com/book/pt-br/v2" },
          ],
        },
        {
          titulo: "Git Básico",
          descricao: "Os comandos do dia a dia.",
          subitens: [
            { titulo: "Inicializando e Clonando Repositórios", descricao: "git init e git clone na prática." },
            { titulo: "Add, Commit e Status", descricao: "Registrando mudanças no histórico." },
          ],
        },
        {
          titulo: "Branches",
          descricao: "Trabalhando com ramificações de código.",
          subitens: [
            {
              titulo: "Criar, Trocar e Mergear",
              descricao: "Fluxo básico de branches.",
              recursos: [
                { label: "Learn Git Branching — Interativo", url: "https://learngitbranching.js.org/?locale=pt_BR" },
              ],
            },
          ],
        },
        {
          titulo: "GitHub",
          descricao: "A plataforma para hospedar e colaborar em projetos.",
          recursos: [
            { label: "GitHub — Documentação", url: "https://docs.github.com/pt" },
            { label: "GitHub — Skills", url: "https://skills.github.com/" },
          ],
          subitens: [
            { titulo: "Conta e Repositórios", descricao: "Criando sua conta e seu primeiro repositório." },
            { titulo: "Push, Pull e Pull Request", descricao: "Enviando e recebendo contribuições." },
          ],
        },
        {
          titulo: "Boas Práticas",
          descricao: "Hábitos que fazem diferença em projetos reais.",
          subitens: [
            { titulo: "Commits Significativos", descricao: "Como escrever mensagens de commit úteis." },
            { titulo: ".gitignore", descricao: "Ignorando arquivos que não devem ser versionados." },
            { titulo: "README", descricao: "Apresentando seu projeto para o mundo." },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    // 5. Primeiro Projeto Guiado
    // ------------------------------------------------------------------
    {
      titulo: "Primeiro Projeto Guiado",
      descricao: "Construa um projeto do zero, passo a passo, e publique seu trabalho.",
      ativo: true,
      labels: ["iniciante", "projeto"],
      topicos: [
        {
          titulo: "Escolhendo o Projeto",
          descricao: "Como escolher algo que te motive e caiba no seu nível.",
          recursos: [
            { label: "Frontend Mentor — Desafios", url: "https://www.frontendmentor.io/" },
          ],
        },
        {
          titulo: "Planejando o Projeto",
          descricao: "Dividir para conquistar: escopo, tarefas e ferramentas.",
          subitens: [
            { titulo: "Definindo o Escopo", descricao: "O que entra e o que fica de fora do MVP." },
            { titulo: "Organizando Tarefas", descricao: "Kanban, checklist e passos pequenos." },
          ],
        },
        {
          titulo: "Construindo o Projeto",
          descricao: "Mão na massa: escrevendo o código e resolvendo problemas.",
          recursos: [
            { label: "freeCodeCamp — Projetos Práticos", url: "https://www.freecodecamp.org/learn/" },
          ],
        },
        {
          titulo: "Publicando o Projeto",
          descricao: "Colocando seu projeto no ar para outras pessoas verem.",
          subitens: [
            { titulo: "Versionando com Git", descricao: "Commitando e enviando para o GitHub." },
            {
              titulo: "Deploy Simples",
              descricao: "Opções gratuitas para publicar projetos web.",
              recursos: [
                { label: "GitHub Pages", url: "https://pages.github.com/" },
                { label: "Vercel", url: "https://vercel.com/" },
              ],
            },
          ],
        },
        {
          titulo: "Próximos Passos",
          descricao: "O que fazer depois do primeiro projeto.",
          subitens: [
            { titulo: "Melhorar o Projeto", descricao: "Refatorar, documentar e adicionar novas funcionalidades." },
            {
              titulo: "Compartilhar e Pedir Feedback",
              descricao: "Divulgar o projeto e ouvir sugestões.",
              recursos: [
                { label: "Rocketseat — Comunidade", url: "https://www.rocketseat.com.br/comunidade" },
              ],
            },
          ],
        },
      ],
    },
  ],
};