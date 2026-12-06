// Documentação OpenAPI da API (issue #10). Fica disponível em /docs quando o servidor está rodando.
// Ao criar ou mudar uma rota, atualize aqui também (e o docs/ENDPOINTS.md).

const erro = (descricao, exemplo) => ({
  description: descricao,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' }, example: { error: exemplo } } },
});

const json = (schema, exemplo) => ({
  'application/json': { schema, ...(exemplo ? { example: exemplo } : {}) },
});

const corpo = (schema, exemplo) => ({ required: true, content: json(schema, exemplo) });

const naoLogado = erro('Não logado ou token inválido', 'Token não fornecido.');
const semPermissao = erro('Sem permissão para esta rota', 'Acesso negado: sem permissão.');
const protegida = [{ bearerAuth: [] }];

const itensDoPedido = {
  type: 'array',
  minItems: 1,
  items: {
    type: 'object',
    required: ['menuItemId', 'quantidade'],
    properties: {
      menuItemId: { type: 'integer', example: 1 },
      quantidade: { type: 'integer', minimum: 1, maximum: 50, example: 2 },
    },
  },
};

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Restaurante Legal — API',
    version: '1.0.0',
    description:
      'API do cardápio antecipado, reservas de fim de semana e atendimento presencial com impressão térmica.\n\n' +
      'Rotas protegidas: faça login em `POST /auth/login`, copie o `token` e clique em **Authorize**.',
  },
  tags: [
    { name: 'Autenticação' },
    { name: 'Cardápio' },
    { name: 'Reservas' },
    { name: 'Pedidos' },
    { name: 'Atendimento', description: 'App dos funcionários (ADMIN ou EMPLOYEE ativo)' },
    { name: 'Equipe', description: 'Gestão de funcionários (somente ADMIN)' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Erro: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          details: { type: 'object', description: 'Mensagens por campo (só em erros de validação)' },
        },
      },
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Maria Souza' },
          email: { type: 'string', example: 'maria@email.com' },
          role: { type: 'string', enum: ['ADMIN', 'EMPLOYEE', 'CLIENT'] },
          isActive: { type: 'boolean' },
        },
      },
      Prato: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Risoto de Cogumelos' },
          description: { type: 'string', example: 'Arroz arbóreo cremoso com cogumelos frescos.' },
          price: { type: 'string', example: '62.90', description: 'DECIMAL vem como texto do Postgres' },
          category: { type: 'string', enum: ['ENTRADA', 'PRATO_PRINCIPAL', 'SOBREMESA'] },
          imageUrl: { type: 'string', nullable: true, example: 'https://exemplo.com/risoto.jpg' },
          available: { type: 'boolean' },
        },
      },
      Reserva: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 3 },
          data: { type: 'string', format: 'date-time' },
          mesa: { type: 'integer', example: 4 },
          status: { type: 'string', enum: ['CONFIRMED', 'CANCELLED', 'COMPLETED'] },
        },
      },
    },
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Autenticação'],
        summary: 'Cadastra um cliente',
        requestBody: corpo(
          {
            type: 'object',
            required: ['name', 'email', 'password'],
            properties: {
              name: { type: 'string', minLength: 3 },
              email: { type: 'string', format: 'email' },
              password: { type: 'string', minLength: 8, description: 'Mínimo 8 caracteres e 1 caractere especial' },
            },
          },
          { name: 'Maria Souza', email: 'maria@email.com', password: 'senha@123' },
        ),
        responses: {
          201: { description: 'Usuário criado com perfil CLIENT', content: json({ type: 'object', properties: { message: { type: 'string' }, user: { $ref: '#/components/schemas/Usuario' } } }) },
          400: erro('Dados inválidos ou e-mail já cadastrado', 'A senha deve ter no mínimo 8 caracteres.'),
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Autenticação'],
        summary: 'Entra e recebe o token JWT (vale 1 hora)',
        requestBody: corpo(
          { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string' }, password: { type: 'string' } } },
          { email: 'maria@email.com', password: 'senha@123' },
        ),
        responses: {
          200: { description: 'Login feito', content: json({ type: 'object', properties: { token: { type: 'string' }, user: { $ref: '#/components/schemas/Usuario' } } }) },
          401: erro('E-mail ou senha errados', 'Credenciais inválidas.'),
        },
      },
    },
    '/cardapio': {
      get: {
        tags: ['Cardápio'],
        summary: 'Lista os pratos disponíveis (público)',
        responses: {
          200: { description: 'Pratos disponíveis', content: json({ type: 'array', items: { $ref: '#/components/schemas/Prato' } }) },
          500: erro('Falha ao consultar o banco', 'Erro ao buscar cardápio.'),
        },
      },
    },
    '/cardapio/admin': {
      get: {
        tags: ['Cardápio'],
        summary: 'Lista todos os pratos, inclusive os pausados',
        security: protegida,
        responses: {
          200: { description: 'Todos os pratos', content: json({ type: 'array', items: { $ref: '#/components/schemas/Prato' } }) },
          401: naoLogado,
          403: semPermissao,
        },
      },
      post: {
        tags: ['Cardápio'],
        summary: 'Cria um prato',
        security: protegida,
        requestBody: corpo(
          {
            type: 'object',
            required: ['title', 'price', 'category'],
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
              price: { type: 'number' },
              category: { type: 'string', enum: ['ENTRADA', 'PRATO_PRINCIPAL', 'SOBREMESA'] },
              imageUrl: { type: 'string' },
              available: { type: 'boolean' },
            },
          },
          { title: 'Nhoque ao Sugo', description: 'Nhoque de batata com molho de tomate.', price: 46.9, category: 'PRATO_PRINCIPAL', imageUrl: 'https://exemplo.com/nhoque.jpg' },
        ),
        responses: {
          201: { description: 'Prato criado', content: json({ $ref: '#/components/schemas/Prato' }) },
          400: erro('Campos obrigatórios ausentes', 'Título, preço e categoria são obrigatórios.'),
          401: naoLogado,
          403: semPermissao,
        },
      },
    },
    '/cardapio/admin/{id}': {
      put: {
        tags: ['Cardápio'],
        summary: 'Edita um prato (só os campos enviados)',
        security: protegida,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: corpo({ $ref: '#/components/schemas/Prato' }, { price: 49.9, available: false }),
        responses: {
          200: { description: 'Prato atualizado', content: json({ $ref: '#/components/schemas/Prato' }) },
          404: erro('Prato não encontrado', 'Prato não encontrado.'),
          401: naoLogado,
          403: semPermissao,
        },
      },
    },
    '/reservas/disponibilidade/{data}': {
      get: {
        tags: ['Reservas'],
        summary: 'Quantas mesas ainda estão livres no dia (público)',
        parameters: [{ name: 'data', in: 'path', required: true, schema: { type: 'string', example: '2026-12-11' } }],
        responses: {
          200: { description: 'Vagas do dia', content: json({ type: 'object', properties: { data: { type: 'string' }, mesasDisponiveis: { type: 'integer' } } }, { data: '2026-12-11', mesasDisponiveis: 30 }) },
          400: erro('Data em formato errado', 'Data inválida. Use o formato AAAA-MM-DD.'),
        },
      },
    },
    '/reservas': {
      post: {
        tags: ['Reservas'],
        summary: 'Reserva uma mesa (só sexta, sábado e domingo)',
        security: protegida,
        requestBody: corpo({ type: 'object', required: ['data'], properties: { data: { type: 'string', example: '2026-12-11' } } }),
        responses: {
          201: { description: 'Reserva confirmada', content: json({ type: 'object', properties: { message: { type: 'string' }, reserva: { $ref: '#/components/schemas/Reserva' } } }) },
          400: erro('Dia fechado, data passada, já reservou nesse dia ou sem mesas', 'Só aceitamos reservas para sexta, sábado e domingo.'),
          401: naoLogado,
        },
      },
    },
    '/reservas/minhas': {
      get: {
        tags: ['Reservas'],
        summary: 'Reservas do usuário logado',
        security: protegida,
        responses: {
          200: { description: 'Reservas (mais recentes primeiro)', content: json({ type: 'array', items: { $ref: '#/components/schemas/Reserva' } }) },
          401: naoLogado,
        },
      },
    },
    '/reservas/{id}/cancelar': {
      patch: {
        tags: ['Reservas'],
        summary: 'Cancela uma reserva própria',
        security: protegida,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Reserva cancelada' },
          400: erro('Reserva não está confirmada ou já passou', 'Essa reserva já passou.'),
          404: erro('Reserva não encontrada (ou de outro usuário)', 'Reserva não encontrada.'),
          401: naoLogado,
        },
      },
    },
    '/pedidos': {
      post: {
        tags: ['Pedidos'],
        summary: 'Pedido antecipado ligado a uma reserva do usuário',
        description: 'O preço de cada prato vem do banco; o front-end manda só o id e a quantidade.',
        security: protegida,
        requestBody: corpo(
          {
            type: 'object',
            required: ['reservationId', 'itens'],
            properties: { reservationId: { type: 'integer' }, itens: itensDoPedido, observacoes: { type: 'string', maxLength: 500 } },
          },
          { reservationId: 2, itens: [{ menuItemId: 1, quantidade: 2 }], observacoes: 'Sem cebola' },
        ),
        responses: {
          201: { description: 'Pedido confirmado', content: json({ type: 'object', properties: { message: { type: 'string' }, pedido: { type: 'object', properties: { id: { type: 'integer' }, total: { type: 'string' }, status: { type: 'string' } } } } }) },
          400: erro('Dados inválidos, reserva passada ou prato indisponível', 'Um dos pratos do pedido não está mais disponível.'),
          404: erro('Reserva não encontrada', 'Reserva não encontrada.'),
          401: naoLogado,
        },
      },
    },
    '/atendimento/mesas': {
      get: { tags: ['Atendimento'], summary: 'Situação de cada mesa (LIVRE, OCUPADA ou RESERVADA)', security: protegida, responses: { 200: { description: 'Lista de mesas' }, 401: naoLogado, 403: semPermissao } },
    },
    '/atendimento/mesas/{numero}/abrir': {
      post: {
        tags: ['Atendimento'],
        summary: 'Abre uma mesa (cria a sessão de atendimento)',
        security: protegida,
        parameters: [{ name: 'numero', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 201: { description: 'Mesa aberta' }, 400: erro('Mesa ocupada ou reservada hoje', 'Mesa ocupada.'), 404: erro('Mesa não encontrada', 'Mesa não encontrada.'), 401: naoLogado, 403: semPermissao },
      },
    },
    '/atendimento/sessoes': {
      get: { tags: ['Atendimento'], summary: 'Mesas abertas com os pedidos e o total', security: protegida, responses: { 200: { description: 'Sessões abertas' }, 401: naoLogado, 403: semPermissao } },
    },
    '/atendimento/sessoes/{id}/pedidos': {
      post: {
        tags: ['Atendimento'],
        summary: 'Lança um pedido na mesa e imprime na cozinha',
        security: protegida,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: corpo({ type: 'object', required: ['itens'], properties: { itens: itensDoPedido, observacoes: { type: 'string' } } }),
        responses: { 201: { description: 'Pedido salvo (printStatus PRINTED ou FAILED)' }, 404: erro('Mesa não está aberta', 'Mesa não está aberta.'), 401: naoLogado, 403: semPermissao },
      },
    },
    '/atendimento/sessoes/{id}/fechar': {
      post: {
        tags: ['Atendimento'],
        summary: 'Imprime a conta e fecha a mesa',
        security: protegida,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Mesa fechada' }, 404: erro('Mesa não está aberta', 'Mesa não está aberta.'), 401: naoLogado, 403: semPermissao },
      },
    },
    '/users/employees': {
      get: { tags: ['Equipe'], summary: 'Lista os funcionários', security: protegida, responses: { 200: { description: 'Funcionários', content: json({ type: 'array', items: { $ref: '#/components/schemas/Usuario' } }) }, 401: naoLogado, 403: semPermissao } },
    },
    '/users/employees/promote': {
      patch: {
        tags: ['Equipe'],
        summary: 'Promove um cliente a funcionário ativo',
        security: protegida,
        requestBody: corpo({ type: 'object', required: ['email'], properties: { email: { type: 'string' } } }, { email: 'funcionario@email.com' }),
        responses: { 200: { description: 'Promovido' }, 404: erro('E-mail não encontrado', 'Usuário não encontrado.'), 401: naoLogado, 403: semPermissao },
      },
    },
    '/users/employees/{id}/activate': {
      put: {
        tags: ['Equipe'],
        summary: 'Ativa ou desativa um funcionário',
        security: protegida,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: corpo({ type: 'object', properties: { isActive: { type: 'boolean' } } }, { isActive: true }),
        responses: { 200: { description: 'Atualizado' }, 404: erro('Funcionário não encontrado', 'Funcionário não encontrado.'), 401: naoLogado, 403: semPermissao },
      },
    },
    '/users/employees/{id}/role': {
      patch: {
        tags: ['Equipe'],
        summary: 'Troca o perfil de um usuário',
        security: protegida,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: corpo({ type: 'object', required: ['role'], properties: { role: { type: 'string', enum: ['ADMIN', 'EMPLOYEE', 'CLIENT'] } } }),
        responses: { 200: { description: 'Perfil atualizado' }, 400: erro('Perfil inválido', 'Role inválido.'), 401: naoLogado, 403: semPermissao },
      },
    },
  },
};
