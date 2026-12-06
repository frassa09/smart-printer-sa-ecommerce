import { readFile } from "node:fs/promises";

// Lê um cardápio escrito em TXT, uma linha por prato:
//
//   CATEGORIA | Título | Preço | Descrição | URL da foto (opcional)
//
// - CATEGORIA: ENTRADA, PRATO_PRINCIPAL (ou "PRATO PRINCIPAL") ou SOBREMESA
// - Preço aceita vírgula ou ponto: 24,90 ou 24.90
// - Linhas vazias e linhas que começam com # são ignoradas
//
// Veja o exemplo em src/seeds/cardapio.exemplo.txt

const CATEGORIAS = {
  ENTRADA: "ENTRADA",
  ENTRADAS: "ENTRADA",
  PRATO_PRINCIPAL: "PRATO_PRINCIPAL",
  PRATOS_PRINCIPAIS: "PRATO_PRINCIPAL",
  PRINCIPAL: "PRATO_PRINCIPAL",
  SOBREMESA: "SOBREMESA",
  SOBREMESAS: "SOBREMESA",
};

export const interpretarCardapioTxt = (texto) => {
  const pratos = [];
  const erros = [];

  texto.split(/\r?\n/).forEach((linhaBruta, indice) => {
    const linha = linhaBruta.trim();
    const numero = indice + 1;
    if (!linha || linha.startsWith("#")) return;

    const [categoriaTxt, title, precoTxt, description = "", imageUrl = ""] = linha
      .split("|")
      .map((parte) => parte.trim());

    const categoria = CATEGORIAS[(categoriaTxt || "").toUpperCase().replace(/\s+/g, "_")];
    const price = Number((precoTxt || "").replace(/[R$\s]/g, "").replace(",", "."));

    if (!categoria) {
      erros.push(`Linha ${numero}: categoria "${categoriaTxt}" inválida (use ENTRADA, PRATO_PRINCIPAL ou SOBREMESA).`);
      return;
    }
    if (!title) {
      erros.push(`Linha ${numero}: falta o título do prato.`);
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      erros.push(`Linha ${numero}: preço "${precoTxt}" inválido.`);
      return;
    }

    pratos.push({
      title,
      description,
      price,
      category: categoria,
      imageUrl: imageUrl || null,
    });
  });

  if (erros.length > 0) {
    throw new Error(`O arquivo do cardápio tem problemas:\n  ${erros.join("\n  ")}`);
  }
  if (pratos.length === 0) {
    throw new Error("O arquivo do cardápio não tem nenhum prato.");
  }

  return pratos;
};

export const lerCardapioTxt = async (caminho) => {
  const texto = await readFile(caminho, "utf-8");
  return interpretarCardapioTxt(texto);
};
