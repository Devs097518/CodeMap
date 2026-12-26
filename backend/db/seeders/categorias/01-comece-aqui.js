// Categoria 1 — Comece Aqui
// Regras: descrições curtas (1 frase); o foco da página são os recursos.
// Recursos marcados com "// TODO recurso" ainda precisam de um link verificado.

const PLAYLIST_ALGORITMOS = "https://www.youtube.com/playlist?list=PLHz_AreHm4dmSj0MHol_aoNYCSGFqvfXV";

export default {
  nome: "Comece Aqui",
  slug: "comece-aqui",
  ordem: 1,
  roadmaps: [
    // ---------------------------------------------------------------------
    {
      titulo: "Descubra a Programação",
      descricao: "Uma visão geral do que é programar, das áreas de atuação e de como começar a estudar.",
      ativo: true,
      labels: ["iniciante", "introdução", "orientação"],
      topicos: [
        {
          titulo: "O que é programar",
          descricao: "Dar instruções claras a um computador para resolver problemas.",
          recursos: [
            { label: "CS50x — Introdução à Ciência da Computação (Harvard) · EN", url: "https://cs50.harvard.edu/x/" },
          ],
          subitens: [
            { titulo: "O que é um programa", descricao: "Um conjunto de instruções que o computador executa." },
            { titulo: "Linguagens de programação", descricao: "Como escrevemos instruções que o computador entende." },
            { titulo: "Do código ao resultado", descricao: "Escrever, executar, testar e corrigir qualquer bug que vier a ter." },
          ],
        },
        {
          titulo: "O que faz uma pessoa programadora",
          descricao: "Rotina, tipos de trabalho e habilidades do dia a dia.",
          recursos: [{ label: "roadmap.sh — mapas de carreira por área · EN", url: "https://roadmap.sh/" }],
          subitens: [
            { titulo: "O dia a dia", descricao: "Ler, escrever, testar e discutir código com outras pessoas." },
            { titulo: "Habilidades além do código", descricao: "Resolver problemas, comunicar e estudar sempre." },
          ],
        },
        {
          titulo: "Áreas da programação",
          descricao: "Web, mobile, dados, infraestrutura, segurança e jogos.",
          recursos: [{ label: "roadmap.sh — escolha uma área para explorar · EN", url: "https://roadmap.sh/" }],
          subitens: [
            { titulo: "Web", descricao: "Sites e sistemas que rodam no navegador." },
            { titulo: "Mobile", descricao: "Aplicativos para celular." },
            { titulo: "Dados e IA", descricao: "Analisar dados e criar modelos que aprendem." },
            { titulo: "Infraestrutura e DevOps", descricao: "Colocar sistemas no ar e mantê-los funcionando." },
            { titulo: "Segurança", descricao: "Proteger sistemas e dados." },
            { titulo: "Jogos", descricao: "Criar experiências interativas e divertidas." },
          ],
        },
        {
          titulo: "Como o computador executa código",
          descricao: "Do hardware ao programa: CPU, memória e sistema operacional.",
          recursos: [], // TODO recurso
          subitens: [
            { titulo: "Hardware e software", descricao: "A parte física e a parte lógica do computador." },
            { titulo: "CPU e memória", descricao: "Quem executa as instruções e onde os dados ficam." },
            { titulo: "Sistema operacional", descricao: "O programa que organiza todos os outros." },
          ],
        },
        {
          titulo: "Como começar a estudar",
          descricao: "Estudar de forma ativa, praticar com projetos e manter o ritmo.",
          recursos: [
            { label: "The Odin Project — Foundations (aprenda construindo) · EN", url: "https://www.theodinproject.com/paths/foundations" },
            { label: "MDN — Aprendendo desenvolvimento web · PT-BR", url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development" },
          ],
          subitens: [
            { titulo: "Estudar praticando", descricao: "Escrever código desde o primeiro dia." },
            { titulo: "Projetos pequenos", descricao: "Aplicar o que aprendeu em coisas que você termina." },
            { titulo: "Pedir ajuda e pesquisar", descricao: "Aprender a procurar respostas e a fazer boas perguntas." },
          ],
        },
      ],
    },

    // ---------------------------------------------------------------------
    {
      titulo: "Lógica de Programação e Algoritmos",
      descricao: "Pensar em passos, variáveis, condições e repetições antes de escolher uma linguagem.",
      ativo: true,
      labels: ["iniciante", "lógica", "algoritmos", "fundamentos"],
      topicos: [
        {
          titulo: "O que são lógica de programação e algoritmos?",
          descricao: "A base para transformar problemas do dia a dia em instruções organizadas.",
          recursos: [
            { label: "Aula 01 — Introdução a Algoritmos (Curso em Vídeo) · PT-BR", url: "https://www.youtube.com/watch?v=8mei6uVttho" },
            { label: "Aula 02 — Primeiro Algoritmo (Curso em Vídeo) · PT-BR", url: "https://www.youtube.com/watch?v=M2Af7gkbbro" },
            { label: "Curso de Algoritmos completo (playlist) · PT-BR", url: PLAYLIST_ALGORITMOS },
          ],
          subitens: [
            { titulo: "O que é lógica de programação?", descricao: "Organizar o raciocínio em passos que levam a uma solução." },
            { titulo: "O que é um algoritmo?", descricao: "Uma sequência finita de instruções para resolver um problema." },
            { titulo: "Qual é a relação entre lógica de programação e algoritmos?", descricao: "A lógica é o raciocínio, o algoritmo é o resultado escrito." },
            {
              titulo: "Pseudocódigo e fluxogramas",
              descricao: "Formas de escrever e desenhar um algoritmo antes do código.",
              recursos: [{ label: "Portugol Studio — ambiente para praticar algoritmos · PT-BR", url: "https://github.com/UNIVALI-LITE/Portugol-Studio" }],
            },
            { titulo: "Dividir um problema em partes", descricao: "Quebrar algo grande em passos menores e resolvíveis." },
          ],
        },
        {
          titulo: "Variáveis e tipos de dados",
          descricao: "Como guardar e representar informações.",
          recursos: [
            { label: "Aula 03 — Comando de Entrada e Operadores (Curso em Vídeo) · PT-BR", url: "https://www.youtube.com/watch?v=RDrfZ-7WE8c" },
          ],
          subitens: [
            { titulo: "Variáveis e constantes", descricao: "Nomes que guardam valores na memória." },
            { titulo: "Tipos de dados primitivos", descricao: "Números, textos e valores lógicos." },
            { titulo: "Entrada e saída de dados", descricao: "Receber informações e mostrar resultados." },
          ],
        },
        {
          titulo: "Operadores e expressões",
          descricao: "Calcular, comparar e combinar valores.",
          recursos: [
            { label: "Aula 04 — Operadores Lógicos e Relacionais (Curso em Vídeo) · PT-BR", url: "https://www.youtube.com/watch?v=Ig4QZNpVZYs" },
          ],
          subitens: [
            { titulo: "Operadores aritméticos", descricao: "Somar, subtrair, multiplicar e dividir." },
            { titulo: "Operadores relacionais", descricao: "Comparar valores: maior, menor, igual." },
            { titulo: "Operadores lógicos", descricao: "Combinar condições com e, ou e não." },
          ],
        },
        {
          titulo: "Estruturas condicionais",
          descricao: "Tomar decisões com se, senão e escolha.",
          recursos: [
            { label: "Aula 08 — Estruturas Condicionais 2 (Curso em Vídeo) · PT-BR", url: "https://www.youtube.com/watch?v=7gGFHzqh4d8" },
          ],
          subitens: [
            { titulo: "Se e senão (if/else)", descricao: "Executar um caminho ou outro conforme uma condição." },
            { titulo: "Condições aninhadas", descricao: "Decisões dentro de decisões." },
            { titulo: "Escolha múltipla (switch)", descricao: "Escolher entre vários casos de um mesmo valor." },
          ],
        },
        {
          titulo: "Estruturas de repetição",
          descricao: "Repetir instruções com laços.",
          recursos: [
            { label: "Aula 10 — Estruturas de Repetição 2 (Curso em Vídeo) · PT-BR", url: "https://www.youtube.com/watch?v=fP49L1i_-HU" },
          ],
          subitens: [
            { titulo: "Laço com contador (for)", descricao: "Repetir um número conhecido de vezes." },
            { titulo: "Laço com condição (while)", descricao: "Repetir enquanto algo for verdadeiro." },
            { titulo: "Evitando laços infinitos", descricao: "Garantir que a repetição termina." },
          ],
        },
      ],
    },

    // ---------------------------------------------------------------------
    {
      titulo: "Configure seu Ambiente",
      descricao: "Instale o editor, o terminal e uma linguagem para escrever e rodar seu primeiro código.",
      ativo: true,
      labels: ["iniciante", "ambiente", "setup", "ferramentas"],
      topicos: [
        {
          titulo: "Editor de código",
          descricao: "O programa onde você escreve código, com realce e atalhos.",
          recursos: [
            { label: "VS Code — como instalar e começar · EN", url: "https://code.visualstudio.com/docs/setup/setup-overview" },
            { label: "MDN — Editores de código · EN", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Code_editors" },
          ],
          subitens: [
            { titulo: "Instalar o VS Code", descricao: "Baixar e instalar o editor gratuito mais usado." },
            { titulo: "Abrir uma pasta de projeto", descricao: "Trabalhar com todos os arquivos do projeto de uma vez." },
          ],
        },
        {
          titulo: "Terminal e linha de comando",
          descricao: "Navegar por pastas e rodar comandos sem interface gráfica.",
          recursos: [
            { label: "MDN — Curso intensivo de linha de comando · EN", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line" },
          ],
          subitens: [
            { titulo: "Navegar entre pastas", descricao: "Comandos para ver onde você está e mudar de pasta." },
            { titulo: "Criar e apagar arquivos", descricao: "Gerenciar arquivos e pastas pelo terminal." },
            { titulo: "Rodar um programa", descricao: "Executar um arquivo de código pela linha de comando." },
          ],
        },
        {
          titulo: "Instalar uma linguagem",
          descricao: "Ter Node.js ou Python funcionando na sua máquina.",
          recursos: [],
          subitens: [
            {
              titulo: "Node.js (JavaScript)",
              descricao: "Executar JavaScript fora do navegador.",
              recursos: [{ label: "Node.js — página oficial de download · EN", url: "https://nodejs.org/en/download" }],
            },
            {
              titulo: "Python",
              descricao: "Uma linguagem simples para começar.",
              recursos: [{ label: "Python — página oficial de download · EN", url: "https://www.python.org/downloads/" }],
            },
            { titulo: "Conferir a instalação", descricao: "Verificar a versão instalada pelo terminal." },
          ],
        },
        {
          titulo: "Navegadores para testar",
          descricao: "Navegadores modernos para ver e testar o que você cria.",
          recursos: [
            { label: "MDN — Instalando os programas básicos · PT-BR", url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Getting_started/Environment_setup/Installing_software" },
          ],
          subitens: [],
        },
        {
          titulo: "Organizar seus projetos",
          descricao: "Pastas e nomes de arquivos simples e consistentes.",
          recursos: [], // TODO recurso
          subitens: [
            { titulo: "Onde guardar os projetos", descricao: "Uma pasta única para tudo que você criar." },
            { titulo: "Nomes de arquivos e pastas", descricao: "Evitar espaços e acentos para não ter problemas." },
          ],
        },
      ],
    },

    // ---------------------------------------------------------------------
    {
      titulo: "Git e GitHub para Iniciantes",
      descricao: "Guardar o histórico do seu código com Git e publicá-lo no GitHub.",
      ativo: true,
      labels: ["iniciante", "git", "github", "versionamento"],
      topicos: [
        {
          titulo: "O que é controle de versão",
          descricao: "Registrar versões do projeto para voltar atrás e colaborar.",
          recursos: [
            { label: "Pro Git — Sobre controle de versão · PT-BR", url: "https://git-scm.com/book/pt-br/v2/Primeiros-Passos-Sobre-Controle-de-Vers%c3%a3o" },
            { label: "GitHub Docs — Comece seu percurso · PT-BR", url: "https://docs.github.com/pt/get-started/start-your-journey" },
          ],
          subitens: [
            { titulo: "Git e GitHub: qual a diferença?", descricao: "O Git é a ferramenta; o GitHub é onde você hospeda o projeto." },
            { titulo: "Por que versionar código", descricao: "Histórico, segurança e trabalho em equipe." },
          ],
        },
        {
          titulo: "Instalar e configurar o Git",
          descricao: "Instalação e identificação com nome e e-mail.",
          recursos: [{ label: "Pro Git — livro completo e gratuito · PT-BR", url: "https://git-scm.com/book/pt-br/v2" }],
          subitens: [
            { titulo: "Instalar o Git", descricao: "Baixar e instalar para o seu sistema." },
            { titulo: "Configurar nome e e-mail", descricao: "Identificar quem faz cada alteração." },
          ],
        },
        {
          titulo: "Primeiros comandos",
          descricao: "init, add, commit, status e log.",
          recursos: [
            { label: "Pro Git — livro completo e gratuito · PT-BR", url: "https://git-scm.com/book/pt-br/v2" },
            { label: "Atlassian — tutoriais de Git · EN", url: "https://www.atlassian.com/git/tutorials" },
          ],
          subitens: [
            { titulo: "git init", descricao: "Começar a versionar uma pasta." },
            { titulo: "git add e git commit", descricao: "Escolher o que entra e gravar uma versão." },
            { titulo: "git status e git log", descricao: "Ver o estado atual e o histórico." },
          ],
        },
        {
          titulo: "Branches e merge",
          descricao: "Trabalhar em linhas separadas e juntá-las depois.",
          recursos: [{ label: "Learn Git Branching — tutorial interativo · EN", url: "https://learngitbranching.js.org/" }],
          subitens: [
            { titulo: "Criar e trocar de branch", descricao: "Isolar uma mudança sem mexer no código principal." },
            { titulo: "Fazer merge", descricao: "Juntar o trabalho de uma branch à outra." },
            { titulo: "Resolver conflitos", descricao: "O que fazer quando duas alterações se chocam." },
          ],
        },
        {
          titulo: "GitHub: repositórios remotos",
          descricao: "Enviar e baixar o seu projeto: clone, push e pull.",
          recursos: [{ label: "GitHub Docs — Comece seu percurso · PT-BR", url: "https://docs.github.com/pt/get-started/start-your-journey" }],
          subitens: [
            { titulo: "Criar um repositório", descricao: "Um lugar online para o seu projeto." },
            { titulo: "git clone", descricao: "Baixar um repositório para o seu computador." },
            { titulo: "git push e git pull", descricao: "Enviar suas alterações e trazer as dos outros." },
          ],
        },
      ],
    },

    // ---------------------------------------------------------------------
    {
      titulo: "Primeiro Projeto Guiado",
      descricao: "Construir um projeto pequeno do início ao fim: ideia, plano, código, testes e publicação.",
      ativo: true,
      labels: ["iniciante", "projeto", "prática", "portfólio"],
      topicos: [
        {
          titulo: "Escolher um projeto pequeno",
          descricao: "Algo que você consiga terminar em poucos dias.",
          recursos: [{ label: "App Ideas — coleção de ideias de projetos por nível · EN", url: "https://github.com/florinpop17/app-ideas" }],
          subitens: [
            { titulo: "Ideias para iniciantes", descricao: "Lista de tarefas, calculadora, jogo de adivinhação." },
            { titulo: "Definir o que entra e o que fica de fora", descricao: "Manter o projeto pequeno o bastante para terminar." },
          ],
        },
        {
          titulo: "Planejar antes de programar",
          descricao: "Listar as funcionalidades e quebrar em tarefas.",
          recursos: [], // TODO recurso
          subitens: [
            { titulo: "Listar funcionalidades", descricao: "O que o projeto precisa fazer." },
            { titulo: "Dividir em tarefas pequenas", descricao: "Passos que você consegue cumprir em uma sessão de estudo." },
          ],
        },
        {
          titulo: "Construir passo a passo",
          descricao: "Começar simples, testar cada parte e evoluir.",
          recursos: [
            { label: "The Odin Project — Foundations (projetos guiados) · EN", url: "https://www.theodinproject.com/paths/foundations" },
            { label: "MDN — Aprendendo desenvolvimento web · PT-BR", url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development" },
          ],
          subitens: [
            { titulo: "Primeira versão mínima", descricao: "Fazer funcionar o essencial, mesmo que feio." },
            { titulo: "Uma funcionalidade por vez", descricao: "Adicionar, testar e só então seguir adiante." },
          ],
        },
        {
          titulo: "Testar e corrigir erros",
          descricao: "Ler mensagens de erro e depurar com calma.",
          recursos: [], // TODO recurso
          subitens: [
            { titulo: "Ler mensagens de erro", descricao: "Elas dizem onde e, muitas vezes, por quê." },
            { titulo: "Depurar passo a passo", descricao: "Isolar o problema até encontrar a causa." },
          ],
        },
        {
          titulo: "Publicar e mostrar",
          descricao: "Colocar o projeto no GitHub e online.",
          recursos: [
            { label: "GitHub Pages — início rápido · PT-BR", url: "https://docs.github.com/pt/pages/quickstart" },
            { label: "GitHub Docs — Comece seu percurso · PT-BR", url: "https://docs.github.com/pt/get-started/start-your-journey" },
          ],
          subitens: [
            { titulo: "Subir o código no GitHub", descricao: "Enviar o projeto para um repositório." },
            { titulo: "Publicar com GitHub Pages", descricao: "Deixar o site acessível por um link." },
          ],
        },
        {
          titulo: "Próximos passos",
          descricao: "Escolher uma trilha para continuar aprendendo.",
          recursos: [{ label: "roadmap.sh — mapas por área · EN", url: "https://roadmap.sh/" }],
          subitens: [],
        },
      ],
    },
  ],
};