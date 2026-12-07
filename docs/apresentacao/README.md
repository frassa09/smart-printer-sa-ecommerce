# Apresentação: Manutenção de Sistemas

Apresentação do projeto **Restaurante Legal** para a matéria de Manutenção de Sistemas: como as issues do repositório foram tratadas usando os 4 tipos de manutenção (corretiva, adaptativa, perfectiva e preventiva).

- **[apresentacao.pdf](apresentacao.pdf)**: os 11 slides em PDF, abre direto no GitHub.
- **[index.html](index.html)**: a versão para apresentar. Baixe a pasta e abra no navegador; use as setas do teclado (ou clique) para trocar de slide e F11 para tela cheia.

## Roteiro

1. **Restaurante Legal**: Apresentar rapidamente: o projeto é um site de restaurante, e a ideia aqui é mostrar como as issues abertas pelos usuários foram resolvidas usando os conceitos da matéria.
2. **Um site de restaurante com reservas e pedido antecipado**: Explicar o projeto em 30 segundos: o cliente reserva a mesa, escolhe os pratos antes, e o pedido chega impresso na cozinha.
3. **67 issues abertas no GitHub**: Esse foi o ponto de partida. O primeiro passo foi a triagem: ler tudo, juntar as duplicadas e classificar cada problema por tipo de manutenção.
4. **Os 4 tipos de manutenção**: Relembrar rapidamente os 4 tipos. Nos próximos slides, cada um aparece com exemplos reais das issues.
5. **Corretiva**: O caso do preço é bom de comentar: somar valores em ponto flutuante gera 116,6999. A correção foi somar em centavos (inteiros) e formatar só na hora de mostrar.
6. **Adaptativa**: Nenhum desses era um bug no código original: o que mudou foi o ambiente, como versão de biblioteca, banco na nuvem e sistema operacional.
7. **Perfectiva**: As melhorias ficaram no conteúdo e nos dados: fotos, pratos novos e um jeito mais fácil de cadastrar o cardápio. O layout e as cores do site continuaram os mesmos.
8. **O cardápio, antes e depois**: O layout é o mesmo: a diferença são as fotos nos pratos e o preço formatado em reais.
9. **Preventiva**: A preventiva é a menos visível. A documentação e as mensagens claras ajudam o próximo desenvolvedor, que pode ser eu mesmo daqui a alguns meses.
10. **O fluxo no GitHub**: Ponto interessante: o PR tinha "Closes #N" para cada issue, então o GitHub fechou todas sozinho no momento do merge.
11. **O que mudou**: O segundo PR (#80) desfez as mudanças de visual do primeiro e manteve só as fotos: um exemplo de controlar o escopo da manutenção. A #9 depende do hardware ESP32 e ficou para uma próxima versão.
