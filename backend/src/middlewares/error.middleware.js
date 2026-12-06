// Rota que não existe: responde em JSON em vez da página HTML padrão do Express
export const rotaNaoEncontrada = (req, res) => {
  return res.status(404).json({ error: `Rota ${req.method} ${req.originalUrl} não encontrada.` });
};

// Tratamento de erros padronizado (issue #1).
// O Express 5 manda para cá qualquer erro lançado nas rotas, inclusive em funções async.
// eslint-disable-next-line no-unused-vars
export const tratarErros = (err, req, res, next) => {
  // JSON mal formado no body da requisição
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'O corpo da requisição não é um JSON válido.' });
  }

  const status = err.status || err.statusCode || 500;

  if (status >= 500) {
    console.error(`Erro em ${req.method} ${req.originalUrl}:`, err);
  }

  return res.status(status).json({
    error: status >= 500 ? 'Erro interno do servidor.' : err.message,
  });
};
