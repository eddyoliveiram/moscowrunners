# Plano de entrega

M00 concluída. [Especificação](SPEC.md) e referências conferidas. Usar formas provisórias até a integração da arte.

## MVP até M15

| ID | Estado | Requisito | Depende de | Entrega | Teste de aceite | Evidência ou bloqueio |
| --- | --- | --- | --- | --- | --- | --- |
| M01 | Concluída | R06 | — | Tela panorâmica e piso | Abrir index.html em 1280×720 e 844×390. Piso visível e círculo de teste sem deformação ou rolagem. | Edge local nas duas resoluções, com celular emulado. Sem rolagem, areia nos dois cantos inferiores e variação de até 1 px entre os diâmetros rasterizados. |
| M02 | Concluída | R01 | M01 | Corrida automática | Clicar para iniciar. Em 10 s, marcas do piso passam à esquerda e Eddy mantém a posição horizontal. | Edge 1280×720, 10,1 s. Marca passou de x=240 a 176 e 115. Marcador de Eddy centrado em x=320. Segundo clique não reiniciou a corrida. |
| M03 | Concluída | R02, R03 | M02 | Salto por clique | Primeiro clique inicia e salta. Clicar no ar não altera a trajetória. Segurar até pousar não repete o salto. | Edge 1280×720 e 844×390. Primeiro clique iniciou corrida e salto. Clique no ar preservou o início do salto. Novo salto após pouso, sem repetição ao segurar por 1 s ou soltar. |
| M04 | Concluída | R04 | M03 | Barreiras recorrentes | Saltar cinco barreiras consecutivas com tempo no chão entre saltos. Conferir a entrada da sexta. | Edge 1280×720 e 844×390, tempo simulado em passos de 10 ms. Cinco saltos sem contato, 1 s no chão entre eles e sexta barreira visível. |
| M05 | Concluída | R04 | M04 | Fim por colisão | Passar acima da primeira barreira e atingir a segunda. A pista para apenas no impacto. | Edge 1280×720 e 844×390, tempo simulado. Eddy passou pela primeira e a pista parou no contato com a segunda, mesmo com atraso entre quadros. Cinco saltos da M04 passaram sem colisão. |
| M06 | Concluída | R05 | M05 | Distância e resultado | Conferir aumento em metros inteiros no topo e valor final imóvel por 3 s após bater. | Edge 1280×720 e 844×390. Placar centralizado no topo de 0 a 18 m em corrida simulada. Após a colisão, distância e imagem permaneceram iguais por 3,05 s. |
| M07 | Concluída | R05 | M06 | Reinício | Após perder, clicar novamente. Verificar zero inicial, salto, pista livre e nova derrota sem recarregar. | Edge 1280×720 e 844×390. Três partidas simuladas por resolução sem recarregar. Reinícios após colisão no chão e no ar com 0 m, pista inicial livre, salto e nova derrota aos 18 m. |
| M08 | Concluída | R03 | M03 | Toque na tela | No celular, tocar na pista para saltar. Manter o dedo até pousar sem novo salto ou rolagem. | Toque emulado no Edge em 740×360 e 844×390. Arrastar e manter por 1,1 s não repetiu o salto nem rolou a página. Novo toque após soltar iniciou outro salto. |
| M09 | Concluída | R03 | M08 | Botão PULAR | Tocar e clicar no botão inferior direito em tentativas separadas. Contar um comando por acionamento. | Edge com mouse em 1280×720 e toque emulado em 844×390. Botão inteiro no canto inferior direito. Um comando por acionamento, inclusive ao segurar por 950 ms. |
| M10 | Concluída | R03 | M03 | Teclado | Segurar Espaço até pousar. Confirmar um salto e novo salto apenas após soltar e pressionar novamente. | Edge 1280×720 e 844×390, com foco na página e no botão PULAR. Repetição simulada até após o pouso gerou um único salto. Soltar e pressionar de novo gerou o segundo. Clique e toque emulado preservados. |
| M11 | Concluída | R06 | M01 | Rotação e ajuste da tela | Girar de paisagem para retrato e voltar. Aviso aparece e some. Conferir pista e controles completos em 16:9 e 20:9. | Edge emulado em 1280×720 e 800×360. Aviso só em retrato, com distância e salto pausados por 1 s. Na volta, corrida retomada, pista e botão completos, sem rolagem ou distorção. |
| M12 | Concluída | R07 | M02 | Eddy em espera e corrida | Comparar roupa e rosto com o JPEG. Observar três ciclos sem fundo branco ou pés afundando no piso. | Edge local 1280×720. Conferidas 13 capturas, espera e três ciclos de quatro quadros. Rosto e roupa do JPEG preservados, sem fundo branco, recortes vizinhos ou sandálias abaixo do piso. |
| M13 | Concluída | R07 | M12, M05 | Poses de salto e queda | Conferir pose aérea, retorno à corrida ao pousar e queda ao colidir. | Edge 1280×720. Capturas aos 100, 400 e 680 ms mostram subida, ápice e descida. Corrida aos 850 ms e Eddy sentado na areia após a colisão. |
| M14 | Concluída | R08, R04 | M04 | Praia do Ariramba e barreiras de madeira | Comparar com a referência por duas repetições do cenário. Conferir continuidade, barreiras visíveis e ausência de elementos impressos duplicados. | Edge 1280×720, 2 ciclos de 12.288 unidades. Quatro emendas espelhadas sem lacunas. Barreiras de madeira visíveis, sem Eddy, placar ou controles impressos no fundo. |
| M15 | Bloqueada | R01, R02, R03, R04, R05, R06, R07, R08 | M07, M09, M10, M11, M13, M14 | Validação final | Executar o roteiro abaixo nos dois dispositivos e registrar navegadores, telas e resultados. | Edge 159 offline, Windows 1280×720 e emulação móvel 800×360. Ambos passaram com controles alternados, três barreiras, colisão na quarta aos 50 m e reinício em 0 m. Um Eddy e um placar, pista livre da interface. Falta repetir o roteiro em celular físico, indisponível no ambiente. |

### Roteiro da M15

Abrir index.html localmente no computador sem rede. Testar também no navegador de celular em paisagem com os mesmos arquivos. Em ambos, iniciar, superar três barreiras, bater, conferir a distância e reiniciar. Alternar toque na pista e botão no celular, clique e Espaço no computador. Confirmar que a interface não cobre Eddy ou a próxima barreira e que há um único personagem e um único placar.

## Pós-MVP

| ID | Estado | Requisito | Depende de | Entrega | Teste de aceite | Evidência ou bloqueio |
| --- | --- | --- | --- | --- | --- | --- |
| M16 | Concluída | R09, R01, R02, R03, R05, R07 | M07, M13 | Entrada de Eddy com salto pela esquerda | Em 16:9 e 20:9, abrir com a pista vazia. Acionar o salto e conferir que Eddy cruza a borda esquerda em arco contínuo até a posição de corrida. Tocar no ar não altera o salto. A pista e o placar de 0 m só avançam após o pouso, sem novo comando. Colidir e reiniciar para conferir a mesma entrada. | Edge 1280×720 e 800×360 emulado. Entrada e reinício em 800 ms, toque aos 150 ms ignorado, 0 m até pousar e corrida automática. Primeira barreira superada, colisão na segunda. |
