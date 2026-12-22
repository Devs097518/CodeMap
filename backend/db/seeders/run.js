// Executa os seeders por categoria.
//
//   node db/seeders/run.js                 -> roda todas as categorias, em ordem
//   node db/seeders/run.js comece-aqui     -> roda só os arquivos cujo nome contém "comece-aqui"
//
// Tudo roda em UMA transação: se qualquer item falhar, nada é gravado.
// Arquivos que começam com "_" (como o _modelo.js) são ignorados.

import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import pool from "../pool.js";
import { sincronizarCategoria } from "./lib/sincronizar.js";

const pasta = path.join(path.dirname(fileURLToPath(import.meta.url)), "categorias");
const filtros = process.argv.slice(2);

function formatarResumo(resumo) {
  return Object.entries(resumo)
    .map(([tabela, { criados, atualizados }]) => `${tabela}: +${criados} ~${atualizados}`)
    .join(" | ");
}

async function main() {
  const todos = (await readdir(pasta))
    .filter((arquivo) => arquivo.endsWith(".js") && !arquivo.startsWith("_"))
    .sort();

  const escolhidos = filtros.length
    ? todos.filter((arquivo) => filtros.some((filtro) => arquivo.includes(filtro)))
    : todos;

  if (escolhidos.length === 0) {
    throw new Error(`Nenhum arquivo de categoria encontrado${filtros.length ? ` para: ${filtros.join(", ")}` : ""}.`);
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    for (const arquivo of escolhidos) {
      const modulo = await import(pathToFileURL(path.join(pasta, arquivo)).href);
      console.log(`→ ${arquivo}`);
      const resumo = await sincronizarCategoria(client, modulo.default);
      console.log(`  ${formatarResumo(resumo)}`);
    }

    await client.query("COMMIT");
    console.log("\nSeed concluído.");
  } catch (erro) {
    await client.query("ROLLBACK");
    console.error(`\nErro: ${erro.message}\nNada foi gravado (rollback).`);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();