import '../config/env.js'
import { Sequelize } from 'sequelize'

const connectionString = process.env.DATABASE_CONNECTION_STRING

// Sem a connection string o Sequelize quebra com um erro difícil de entender
// ("The url argument must be of type string"). Melhor avisar o que falta.
if (!connectionString) {
   console.error(
      '\n❌ A variável DATABASE_CONNECTION_STRING não foi definida.\n' +
      '   1. Copie backend/.env.example para backend/.env\n' +
      '   2. Preencha DATABASE_CONNECTION_STRING com a URL do Postgres (ex: a do Neon)\n'
   )
   process.exit(1)
}

// O Neon (e a maioria dos Postgres na nuvem) exige SSL. O Sequelize não repassa o
// "?sslmode=require" da URL para o driver pg, então ligamos o SSL aqui.
const precisaDeSsl =
   /sslmode=(require|verify-ca|verify-full)|ssl=true/i.test(connectionString) ||
   /neon\.tech/i.test(connectionString)

export const sequelize = new Sequelize(connectionString, {
   dialect: 'postgres',
   logging: false,
   dialectOptions: precisaDeSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
})

// Testa a conexão e explica o erro mais comum em vez de só mostrar o stack trace
export const conectarBanco = async () => {
   try {
      await sequelize.authenticate()
   } catch (error) {
      console.error('\n❌ Não foi possível conectar ao banco de dados.')
      console.error(`   Motivo: ${error.message}`)
      console.error(
         '   Confira se a DATABASE_CONNECTION_STRING do backend/.env está correta,\n' +
         '   se o banco está ligado (o Neon "dorme" quando fica parado) e se há internet.\n'
      )
      process.exit(1)
   }
}

export default sequelize;
