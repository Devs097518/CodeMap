// MODELO de arquivo de categoria. Copie, renomeie (ex.: 01-comece-aqui.js) e preencha.
// Arquivos que começam com "_" não são executados pelo run.js.
//
// A ordem dos arrays define a ordem na tela (roadmaps, tópicos e subtópicos).
// Descrições: uma frase curta. O foco da página são os recursos.

export default {
  nome: "Nome da Categoria",
  slug: "nome-da-categoria",
  ordem: 1,
  roadmaps: [
    {
      titulo: "Título do Roadmap",
      descricao: "Uma frase curta sobre o que a trilha cobre.",
      ativo: true,
      labels: ["exemplo", "iniciante"], // ainda não gravado: depende de onde as labels ficam no banco
      topicos: [
        {
          titulo: "Título do Tópico",
          descricao: "Uma frase curta.",
          recursos: [{ label: "Nome do recurso", url: "https://exemplo.com/recurso" }],
          subitens: [
            {
              titulo: "Título do Subtópico",
              descricao: "Uma frase curta.",
              recursos: [{ label: "Nome do recurso", url: "https://exemplo.com/outro" }],
            },
          ],
        },
      ],
    },
  ],
};