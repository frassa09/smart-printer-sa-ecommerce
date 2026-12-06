export const validateBody = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
        // Mensagens por campo, ex: { password: ['A senha deve ter no mínimo 8 caracteres.'] }
        const formattedErrors = result.error.flatten().fieldErrors

        // A primeira mensagem vai em `error`, que é o que o front-end mostra.
        // Antes ia só "Dados inválidos." e o usuário não sabia o que corrigir (issues #50 e #76).
        const primeiraMensagem = result.error.issues[0]?.message

        return res.status(400).json({
            error: primeiraMensagem || 'Dados inválidos.',
            details: formattedErrors,
        });
    }

    // Com sucesso o Zod devolve os dados já validados (e com espaços removidos) em `data`
    req.body = result.data;
    next()
}
