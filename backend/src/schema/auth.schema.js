import { z } from 'zod'

// Zod 4: a mensagem de campo ausente/tipo errado vai em `error` (o antigo `required_error` foi removido)
export const registerSchema = z.object({
    name: z.string({ error: 'Nome é obrigatório.' }).trim().min(3, 'O nome deve ter no mínimo 3 caracteres.'),
    email: z.string({ error: 'E-mail é obrigatório.' }).trim().email('E-mail em formato inválido.'),
    password: z
        .string({ error: 'Senha é obrigatória.' })
        .min(8, 'A senha deve ter no mínimo 8 caracteres.')
        .regex(/[\W_]/, 'A senha deve ter pelo menos 1 caractere especial (ex: ! @ # $ %).'),
})

// No login a senha NÃO passa pelas regras de cadastro: quem tem uma senha antiga
// (ou o ADMIN criado pelo .env) recebia "Dados inválidos" em vez de conseguir entrar.
export const loginSchema = z.object({
    email: z.string({ error: 'E-mail é obrigatório.' }).trim().email('Formato de e-mail inválido.'),
    password: z.string({ error: 'Senha é obrigatória.' }).min(1, 'Senha é obrigatória.'),
})
