import './config/env.js';
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import { sequelize, conectarBanco } from './database/init.js'
import { corsConfig } from './middlewares/cors.config.js'
import { rotaNaoEncontrada, tratarErros } from './middlewares/error.middleware.js'
import { MenuItem, Table } from './models/relations.js'
import { seedMenu } from './seeds/seedMenu.js'
import { seedTables } from './seeds/seedTables.js'
import { MENU } from './seeds/menuData.js'
import { openapi } from './docs/openapi.js'
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js'
import cardapioRoutes from './routes/cardapioRoutes.js';
import reservaRoutes from './routes/reservaRoutes.js';
import pedidoRoutes from './routes/pedidoRoutes.js';
import atendimentoRoutes from './routes/atendimentoRoutes.js';


const app = express()

app.use(corsConfig)
app.use(express.json())

app.get('/', (req, res) => {
    return res.json({
        message: 'Aplicação no ar',
        docs: '/docs',
    })
})

// Documentação interativa da API (Swagger)
app.get('/docs.json', (req, res) => res.json(openapi))
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'Restaurante Legal — API' }))

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/cardapio', cardapioRoutes);
app.use('/reservas', reservaRoutes);
app.use('/pedidos', pedidoRoutes);
app.use('/atendimento', atendimentoRoutes); // usado pelo app dos funcionários (smart-printer-sa)

// Sempre por último: 404 em JSON e tratamento de erros padronizado
app.use(rotaNaoEncontrada)
app.use(tratarErros)

const port = process.env.SERVER_PORT || 3000

await conectarBanco()
await sequelize.sync()

// O sync() cria as tabelas novas, mas NÃO adiciona colunas novas em tabelas que já existem.
// Por isso as colunas novas são adicionadas aqui na mão (o IF NOT EXISTS evita erro se elas já existirem).
await sequelize.query('ALTER TABLE "Orders" ADD COLUMN IF NOT EXISTS "reservationId" INTEGER REFERENCES "Reservations" ("id") ON DELETE SET NULL ON UPDATE CASCADE')
await sequelize.query('ALTER TABLE "Orders" ADD COLUMN IF NOT EXISTS "notes" TEXT')
await sequelize.query('ALTER TABLE "MenuItems" ADD COLUMN IF NOT EXISTS "imageUrl" VARCHAR(1000)')

// Banco novo e vazio: cadastra o cardápio e as mesas sozinho, para o site já abrir com dados.
// (Antes era preciso lembrar de rodar "npm run seed:menu" e "npm run seed:tables".)
if (await MenuItem.count() === 0) {
    const total = await seedMenu()
    console.log(`🍽️  Cardápio vazio: ${total} pratos cadastrados automaticamente.`)
}
// Banco que já tinha o cardápio antigo (sem fotos): preenche a foto dos pratos conhecidos
for (const prato of MENU) {
    if (!prato.imageUrl) continue
    await MenuItem.update({ imageUrl: prato.imageUrl }, { where: { title: prato.title, imageUrl: null } })
}
if (await Table.count() === 0) {
    const total = await seedTables()
    console.log(`🪑 Nenhuma mesa cadastrada: ${total} mesas criadas automaticamente.`)
}

app.listen(port, () => {
    console.log(`Aplicação rodando em http://localhost:${port}`)
    console.log(`Documentação da API em http://localhost:${port}/docs`)
})
