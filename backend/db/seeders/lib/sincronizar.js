// Grava uma categoria (com roadmaps, tópicos, subtópicos e recursos) no banco.
//
// Em vez de apenas inserir, cada item é "sincronizado" pela sua chave natural:
//   - existe  -> atualiza descrição/ordem (o id continua o mesmo, então o progresso
//                dos usuários não se perde)
//   - não existe -> cria
// Por isso o seed pode ser executado várias vezes sem duplicar nada.
// Itens que você apagar dos arquivos NÃO são apagados do banco (remoção é manual).

const LIMITE_DESCRICAO = 140; // descrições breves: só avisa, não bloqueia

async function sincronizar(client, resumo, { tabela, pk, chave, dados }) {
  const colunasChave = Object.keys(chave);
  const where = colunasChave.map((c, i) => `${c} = $${i + 1}`).join(" AND ");
  const achadas = await client.query(
    `SELECT ${pk} FROM ${tabela} WHERE ${where}`,
    Object.values(chave)
  );

  if (achadas.rows.length > 1) {
    throw new Error(`Mais de uma linha em "${tabela}" com a chave ${JSON.stringify(chave)}`);
  }

  if (achadas.rows.length === 1) {
    const id = achadas.rows[0][pk];
    const colunas = Object.keys(dados);
    if (colunas.length > 0) {
      const sets = colunas.map((c, i) => `${c} = $${i + 1}`).join(", ");
      await client.query(
        `UPDATE ${tabela} SET ${sets} WHERE ${pk} = $${colunas.length + 1}`,
        [...Object.values(dados), id]
      );
    }
    resumo[tabela].atualizados += 1;
    return id;
  }

  const todas = { ...chave, ...dados };
  const colunas = Object.keys(todas);
  const marcadores = colunas.map((_, i) => `$${i + 1}`).join(", ");
  const { rows } = await client.query(
    `INSERT INTO ${tabela} (${colunas.join(", ")}) VALUES (${marcadores}) RETURNING ${pk}`,
    Object.values(todas)
  );
  resumo[tabela].criados += 1;
  return rows[0][pk];
}

function validarTexto(valor, onde) {
  if (typeof valor !== "string" || valor.trim() === "") {
    throw new Error(`Texto obrigatório ausente em ${onde}`);
  }
}

function avisarDescricaoLonga(descricao, onde) {
  if (descricao && descricao.length > LIMITE_DESCRICAO) {
    console.warn(`  ⚠ descrição longa (${descricao.length} caracteres) em ${onde}`);
  }
}

async function sincronizarRecursos(client, resumo, dono, recursos = [], onde) {
  for (const recurso of recursos) {
    validarTexto(recurso.label, `${onde} > recurso (label)`);
    if (!/^https?:\/\//.test(recurso.url ?? "")) {
      throw new Error(`URL inválida em ${onde}: "${recurso.url}"`);
    }
    await sincronizar(client, resumo, {
      tabela: "recurso",
      pk: "id_recurso",
      chave: { ...dono, url: recurso.url },
      dados: { label: recurso.label },
    });
  }
}

export async function sincronizarCategoria(client, categoria) {
  const resumo = {};
  for (const t of ["categoria", "roadmap", "topico", "subitem", "recurso"]) {
    resumo[t] = { criados: 0, atualizados: 0 };
  }

  validarTexto(categoria.nome, "categoria (nome)");
  validarTexto(categoria.slug, `categoria "${categoria.nome}" (slug)`);

  const categoriaId = await sincronizar(client, resumo, {
    tabela: "categoria",
    pk: "id_categoria",
    chave: { nome: categoria.nome },
    dados: { slug: categoria.slug, ordem: categoria.ordem },
  });

  for (const roadmap of categoria.roadmaps ?? []) {
    const ondeRoadmap = `${categoria.nome} > ${roadmap.titulo}`;
    validarTexto(roadmap.titulo, `${categoria.nome} > roadmap (titulo)`);
    validarTexto(roadmap.descricao, ondeRoadmap);
    avisarDescricaoLonga(roadmap.descricao, ondeRoadmap);

    // TODO labels: assim que você definir onde as labels ficam no banco
    // (coluna no roadmap ou tabela à parte), grave roadmap.labels aqui.

    const roadmapId = await sincronizar(client, resumo, {
      tabela: "roadmap",
      pk: "id_roadmap",
      chave: { categoria_id: categoriaId, titulo: roadmap.titulo },
      dados: { descricao: roadmap.descricao, is_active: roadmap.ativo ?? true },
    });

    for (const [i, topico] of (roadmap.topicos ?? []).entries()) {
      const ondeTopico = `${ondeRoadmap} > ${topico.titulo}`;
      validarTexto(topico.titulo, `${ondeRoadmap} > tópico (titulo)`);
      avisarDescricaoLonga(topico.descricao, ondeTopico);

      const topicoId = await sincronizar(client, resumo, {
        tabela: "topico",
        pk: "id_topico",
        chave: { roadmap_id: roadmapId, titulo: topico.titulo },
        dados: { descricao: topico.descricao ?? null, ordem: i + 1 },
      });
      await sincronizarRecursos(client, resumo, { topico_id: topicoId }, topico.recursos, ondeTopico);

      for (const [j, subitem] of (topico.subitens ?? []).entries()) {
        const ondeSubitem = `${ondeTopico} > ${subitem.titulo}`;
        validarTexto(subitem.titulo, `${ondeTopico} > subtópico (titulo)`);
        avisarDescricaoLonga(subitem.descricao, ondeSubitem);

        const subitemId = await sincronizar(client, resumo, {
          tabela: "subitem",
          pk: "id_subitem",
          chave: { topico_id: topicoId, titulo: subitem.titulo },
          dados: { descricao: subitem.descricao ?? null, ordem: j + 1 },
        });
        await sincronizarRecursos(client, resumo, { subitem_id: subitemId }, subitem.recursos, ondeSubitem);
      }
    }
  }

  return resumo;
}