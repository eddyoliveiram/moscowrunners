# Moscowrunners

Título provisório. Jogo de plataforma 2D de corrida infinita para navegador. Dino do Chrome é referência para o ritmo de observar, saltar e aterrissar. A identidade visual vem das imagens do projeto.

## Partida mínima

No MVP, Eddy espera na areia. A partir da M16, ele aguarda fora da tela e entra pela esquerda com o primeiro salto. O primeiro comando inicia a partida. Eddy avança sozinho. O jogador observa a próxima barreira e escolhe quando saltar para ir o mais longe possível. Ao bater, Eddy cai, a distância congela e aparece o resultado. Um novo comando inicia outra tentativa do zero.

## Requisitos

- R01 — Câmera lateral 2D. Eddy corre para a direita em posição horizontal estável enquanto a pista passa para a esquerda, sem linha de chegada.
- R02 — Pular é a única ação. Um comando no chão produz um salto de altura fixa. Ignorar comandos no ar e impedir novos saltos por pressão contínua.
- R03 — Aceitar clique ou toque na área de jogo e a tecla Espaço. Cada acionamento gera um único comando. Até a M21, também há o botão PULAR. A partir da M22, remover esse botão e reservar as interações com os ajustes de áudio exclusivamente para a interface.
- R04 — No MVP, repetir barreiras de madeira sobre piso contínuo. A partir da M19, variar os perigos e o terreno conforme R13. Dar tempo para aterrissar e saltar de novo. Contato com um obstáculo ou queda em um buraco encerra a corrida. Passar por cima mantém a partida.
- R05 — Mostrar metros inteiros no topo central e a distância final na derrota. Reiniciar com pista livre, distância zerada e velocidade inicial, sem recarregar.
- R06 — Navegador de computador e celular em formato panorâmico. Ocupar a área visível como um jogo de celular, sem rolagem, distorção ou controles cortados. Preservar a área jogável e adaptar as laterais decorativas às telas mais largas.
- R07 — Eddy é o único personagem jogável. Seguir [a referência do personagem](spritesheets/personagem_eddy.jpeg) nas poses de espera, corrida, salto e queda. Preservar cabelo escuro, bigode, regata azul-marinho, bermuda verde, relógio e sandálias.
- R08 — Uma pista na ilha de Mosqueiro, Belém do Pará. Seguir [a referência do cenário](spritesheets/mapa_referencia.jpeg) com praia ensolarada, areia no primeiro plano, água, barcos, vegetação e quiosques ao fundo. Manter o estilo ilustrado e a pista legível.

- R09 — Entrada em cena (M16, pós-MVP). Ao iniciar ou reiniciar, o primeiro comando faz Eddy saltar de fora da borda esquerda visível até a posição normal de corrida. Usar as poses de salto e ignorar comandos adicionais durante o voo. Manter a pista parada e o placar em 0 m até o pouso. Ao tocar a areia, Eddy começa a correr automaticamente, sem outro comando.

- R10 — Cenário animado da Praia do Ariramba (M17, pós-MVP). Recriar a paisagem com a maior fidelidade possível à composição, luz, cores, profundidade e riqueza de detalhes de R08. Usar a imagem apenas como guia visual. Desenhar a plataforma de areia e o fundo em camadas independentes, com divisão nítida. Animar elementos da paisagem mesmo com a pista parada antes da partida. A geração procedural é opcional.

- R11 — Animação de Eddy (M18, pós-MVP). Tornar inequívoca a corrida para a direita, com passadas alternadas, apoio sincronizado com a areia e movimento coordenado do corpo. Ligar corrida, impulso, voo, pouso e retomada em movimento contínuo, inclusive na entrada. Preservar a identidade de R07, a resposta imediata ao comando e a física do jogo.

- R12 — Placa da Praia do Ariramba (M19, pós-MVP). Integrar a placa à paisagem de fundo, visível e legível na largada. Ela acompanha a orla em paralaxe, atrás da pista e do personagem, sem colisão.

- R13 — Pista procedural (M19, pós-MVP). Combinar barreiras, novos objetos de praia, buracos reais e variações de relevo. Gerar percursos variados com largada segura, perigos visíveis com antecedência e espaço para pousar e saltar novamente. Manter o pulo como única ação e garantir um caminho possível em toda sequência.

- R14 — Proporções para celular (M20, pós-MVP). Ampliar Eddy e os obstáculos em relação à tela, com prioridade para celulares na horizontal. Tornar a silhueta, os apoios dos pés e os limites dos perigos fáceis de reconhecer durante a corrida. Adaptar o enquadramento à área visível, preservando as proporções da arte, a leitura antecipada da pista, a precisão das colisões e o acesso aos controles.

- R15 — Tela cheia no celular (M21, pós-MVP). Solicitar tela cheia por padrão no primeiro toque válido para iniciar a partida na horizontal, quando o navegador permitir. O mesmo gesto inicia a entrada de Eddy. Se o recurso estiver indisponível, for recusado ou o jogador sair da tela cheia, continuar na área visível do navegador, sem insistir ou interromper a partida. Preservar o comportamento no computador.

- R16 — Interface minimalista (M22, pós-MVP). Durante a corrida, manter apenas o contador central de metros e um acesso discreto aos ajustes de áudio. Destacar os algarismos, preservar o contraste sobre a paisagem e manter a distância final legível na derrota.

- R17 — Marcos de distância (M22, pós-MVP). Animar o contador a cada 100 m completos. Nos múltiplos de 1.000 m, exibir uma única comemoração mais expressiva. Manter a corrida e a contagem contínuas, sem encobrir perigos.

- R18 — Áudio de jogo (M22, pós-MVP). Sincronizar passos suaves na areia com a corrida de Eddy. Criar música de ação original com a identidade da praia de Mosqueiro. Usar efeitos breves e agradáveis de pulo e impacto quando ajudarem a perceber a ação. Manter a execução offline.

- R19 — Volume (M22, pós-MVP). Permitir ajustar e silenciar música, passos e efeitos de forma independente. Guardar as preferências localmente quando possível e manter o jogo utilizável sem áudio ou armazenamento.

## Decisões reversíveis e custo

Assumimos vista lateral, partida e reinício pelo mesmo comando de salto, atalho Espaço, velocidade constante e distância como pontuação. A Praia do Ariramba, a posição dos controles e as barreiras seguem a imagem. Os 642 m são ilustrativos. Buracos e troncos ficam fora do MVP. Em retrato, orientar o jogador a girar o celular.

HTML, CSS e JavaScript puro com Canvas 2D e requestAnimationFrame atendem à animação e às colisões simples, com execução local por index.html sem servidor, pacotes ou build. Usar tempo decorrido e coordenadas lógicas de 16:9 para manter o salto consistente.

O maior trabalho será preparar a arte. Os JPEGs são referências e devem permanecer intactos. Separar as poses de Eddy do fundo branco e alinhar os pés. Preparar cenário contínuo sem o Eddy, placar, botão ou obstáculos impressos na imagem. Reutilizar uma barreira e uma pista reduz o custo de manutenção.
