import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import dotenv from 'dotenv'

// Carrega SEMPRE o backend/.env, não importa de qual pasta o comando foi rodado.
// O "import 'dotenv/config'" procura o .env na pasta atual do terminal: rodando
// "bun server.js" de dentro de backend/src ele não achava nada (issue #63).
const pastaBackend = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

dotenv.config({ path: resolve(pastaBackend, '.env'), quiet: true })
