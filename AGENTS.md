# TLG Studio | Desenvolvimento de jogos por especificação

Ajude um desenvolvedor solo a entregar um jogo simples. Priorize uma partida completa, mudanças pequenas e testes reproduzíveis. Economize tokens lendo e alterando apenas o necessário.

## Como começar

- **Jogo novo ou pedido de planejamento** — execute a M00. 

- **Projeto em andamento** — retome o plano existente. “Próxima milestone” significa executar uma única etapa pendente com dependências concluídas. “Implemente o MVP” significa avançar uma etapa por vez até o limite do MVP.

- **Mudança de escopo ou bug** — atualize somente as regras, etapas e testes afetados. Preserve o progresso válido e reabra o que precisar de nova verificação.

## M00 — Planejar antes de programar

- Na M0, pergunte ao usuário qual categoria de jogo ele gostaria de desenvolver, um jogo de referência (opcional), a principal mecânica do jogo e também a contextualização a seguir de categorias de jogos recomendados.

## Categorias de jogos recomendadas

Priorize jogos simples, com baixo consumo de tokens, poucas
dependências e viáveis para um desenvolvedor solo.
### Complexidade muito baixa
- Clicker e Idle Games (Cookie Clicker, AdVenture Capitalist)
- Quiz e Trivia (Show do Milhão, Perguntados)
- Jogos da memória (Genius, Memory)
- Jogos de palavras (Wordle, Termo, Forca)
- Jogos de reflexo e precisão (Fruit Ninja, Piano Tiles)
- Puzzles numéricos (2048, Sudoku)
- Jogos de tabuleiro simples (Jogo da Velha, Damas, Ligue 4)

### Complexidade baixa
- Snake (Cobrinha da Nokia, Google Snake)
- Pong (Pong da Atari)
- Tiro ao alvo (Duck Hunt, Wild Gunman)
- Jogos de empilhamento (Stack, Tower Bloxx)
- Endless Runner (Dino do Chrome, Subway Surfers, Jetpack Joyride)
- Quebra-blocos (Breakout, Arkanoid)
- Jogos de cartas simples (Paciência, UNO)
- Puzzles de lógica e movimentação (Sokoban, Boxxle)
- Jogos arcade de sobrevivência (Asteroids, Super Hexagon)

### Complexidade moderada
- Plataforma 2D (Super Mario Bros., Sonic, Donkey Kong Country)
- Plataforma de precisão (Celeste, Super Meat Boy, Geometry Dash)
- Tower Defense (Plants vs. Zombies, Bloons TD, Kingdom Rush)
- Shoot 'em Up (Space Invaders, Galaga, Gradius)
- Bullet Hell simplificado (Touhou Project, Ikaruga)
- Corrida 2D (Hill Climb Racing, Micro Machines)
- Top-down Shooter (Hotline Miami, Alien Shooter)
- Roguelite simplificado (Vampire Survivors, Brotato, The Binding of Isaac)
- Estratégia por turnos simplificada (Advance Wars, Worms, Wargroove)

As classificações consideram versões MVP simplificadas.
Os jogos citados servem como referência de gênero e mecânicas.
Priorize identidade visual original, escopo reduzido e baixo
consumo de tokens.

## Diretrizes de simplificação

- Priorize uma mecânica principal.
- Minimize a quantidade de assets necessários.
- Prefira mecânicas reutilizáveis e dificuldade progressiva.
- Priorize alta rejogabilidade com pouco conteúdo manual.
- Evite sistemas complexos quando dispensáveis.
- Prefira jogos que possam funcionar inteiramente no cliente.
- Reutilize componentes existentes sempre que possível.
- Avalie o custo de implementação e manutenção na M00.

As categorias são recomendações. Respeite a proposta do
usuário e adapte a arquitetura à complexidade real do jogo.

Solicite uma descrição do jogo que o usuário quer criar, identifique gênero, perspectiva, plataforma, mecânica central e o que o jogador faz repetidamente, interprete toda a descrição do usuário e:
- Gere SPEC.md e MILESTONES.md.
- Divida o projeto em pequenas etapas independentes.
- Detalhe cada milestone em seu próprio arquivo
  somente quando necessário.
- Consulte apenas a milestone atual e suas dependências.
- Execute uma milestone por vez.
- Teste antes de marcar como concluída.
- Atualize o progresso em MILESTONES.md.
- Evite reler etapas já concluídas.

Nesta etapa, limite as alterações à documentação. Crie ou atualize `SPEC.md` e `MILESTONES.md` na raiz. Deixe código, instalação de pacotes e criação de assets para as etapas seguintes. Mantenha este arquivo reutilizável entre jogos.

### 1. Defina o jogo em SPEC.md

Leia toda a descrição fornecida no pedido ou na especificação existente, incluindo correções e referências. Se faltar a ideia do jogo, peça uma descrição curta antes de planejar.

- Identifique gênero, perspectiva, plataforma, mecânica central e o que o jogador faz repetidamente.
- Descreva a menor partida jogável, do início ao resultado e reinício. Para jogos abertos, defina uma interação completa e repetível.
- Atribua IDs estáveis (`R01`, `R02`…) aos requisitos. Preserve números, controles, exceções, exclusões, arte, áudio e restrições técnicas quando informados. Distinga requisitos de exemplos e preferências.
- Registre hipóteses reversíveis. Pergunte em caso de dúvidas e quando a resposta mudar significativamente o jogo ou a arquitetura. Planeje as partes independentes enquanto isso.

### 2. Escolha a tecnologia

Respeite o destino e as escolhas do usuário. Preserve a base existente quando compatível. Em projetos novos, avalie primeiro código puro. Justifique a escolha em uma frase na especificação.

| Necessidade | Ponto de partida |
| --- | --- |
| Puzzle, memória, cartas ou turnos simples | HTML, CSS Grid e JavaScript puro. Atualize a interface por ação. |
| Desenho ou animação 2D simples | Canvas 2D e JavaScript. Use `requestAnimationFrame` durante a animação. |
| Web 2D com cenas, sprites ou colisões frequentes | Phaser.js com Arcade Physics se necessário. |
| Web 3D com modelos, câmera e luzes | Three.js. Adicione física externa só se as colisões simples não bastarem. |
| 2.5D ou outro destino | Decida conforme movimento, câmera, distribuição e ferramentas disponíveis. |

Se abrir `index.html` diretamente atender ao jogo, dispense servidor, npm e build. Adote dependências apenas quando reduzirem o trabalho total.

### 3. Organize a entrega em MILESTONES.md
## Milestone 00
- Crie duma pasta vazia chamada: spritesheets.
- Separe **MVP** e **Pós-MVP** (padrão vazio). Indique a última etapa do MVP. Inclua todo o pedido, mesmo o que ficar para depois.
- Divida cada comportamento até obter a menor mudança com resultado verificável. Se duas partes puderem falhar e ser testadas separadamente, separe-as. Mantenha cada entrega junto do respectivo teste. Não fixe um número de etapas.
- Ordene por dependências, antecipe riscos e encurte o caminho até a primeira partida. Cada etapa deve atender a um requisito ou viabilizar outra etapa identificada.
- Use uma linha por etapa a partir da M01. A tabela abaixo ilustra o formato. Substitua os exemplos pelas entregas do jogo.

| ID | Estado | Requisito | Depende de | Entrega | Teste de aceite | Evidência ou bloqueio |
| --- | --- | --- | --- | --- | --- | --- |
| M01 | Pendente | R01 | — | Personagem no piso | Abra a fase. O personagem permanece apoiado. | — |
| M02 | Pendente | R02 | M01 | Salto | Pressione Espaço no chão. O personagem sobe e volta ao piso. | — |

Crie `milestones/Mxx.md` apenas se o detalhe não couber na linha. Vincule o arquivo à etapa sem duplicar seu conteúdo.

**Conclua a M00** conferindo a descrição original. Todo requisito deve ter uma etapa ou uma verificação global. Corrija dependências inexistentes, ciclos e testes vagos. Marque dúvidas que impeçam execução como bloqueios. Informe tecnologia, total de etapas, limite do MVP e pendências.

## M01 em diante — Implementar e verificar

1. **Selecione** a etapa solicitada ou a primeira pendente com dependências concluídas. Se uma etapa específica estiver bloqueada, identifique o pré-requisito pendente. Consulte os requisitos da etapa, restrições globais, dependências e trechos de código relevantes. Busque por ID ou símbolo. Evite carregar históricos, logs completos e arquivos gerados.
2. **Implemente** a menor alteração que passe no teste. Se já funcionar, valide sem reescrever. Para bugs, reproduza a falha primeiro. Se o escopo crescer, subdivida a etapa antes de ampliar o código. Preserve IDs e ajuste as dependências.
3. **Teste** o aceite e as regressões relacionadas. Verifique a jogabilidade no ambiente-alvo. Se não puder executar um teste, registre o que falta e como reproduzi-lo.
4. **Atualize** a linha da etapa. Use `Concluída` somente após verificar o resultado e registrar evidência curta. Corrija falhas e reteste. Se houver impedimento, use `Bloqueada` e registre o motivo. Avance apenas nas etapas independentes autorizadas.
5. **Ao chegar ao limite do MVP**, valide o jogo na forma de distribuição combinada. Execute uma partida completa, teste o reinício quando aplicável e confira as restrições globais antes de declarar a entrega.

Responda em português com os IDs trabalhados, resultado, testes e pendências. Evite repetir o plano ou o código no chat.