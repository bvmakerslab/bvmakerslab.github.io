---
title: "Comece pelo fim"
description: "Como descobrir quem vence analisando a partida de trás para a frente."
date: 2026-12-31
autoria: "BVMakers"
published: true
---
Há uma pilha de pedras na mesa. Na sua vez, você tira 1, 2 ou 3. Quem tirar a última vence. Com 21 pedras, você prefere começar ou deixar o outro começar?

Olhar para as 21 pedras não ajuda muito. Olhe para o fim da partida. Com 1, 2 ou 3 pedras, quem tem a vez leva tudo e vence. Com 4, qualquer jogada deixa 1, 2 ou 3 para o adversário. Então 4 é uma posição **perdedora** para quem tem a vez.

Com 5, 6 ou 7 pedras, dá para deixar 4 para o outro. Com 8, não dá. O padrão continua:

**0** · 1 · 2 · 3 · **4** · 5 · 6 · 7 · **8** · 9 · 10 · 11 · **12** · 13 · 14 · 15 · **16** · 17 · 18 · 19 · **20** · 21

As posições perdedoras, em negrito, são os múltiplos de 4. Com 21 pedras, comece: tire 1 e deixe 20. Depois, se o adversário tirar k, você tira 4 − k.

## As duas regras

Em jogos desse tipo, sem sorte, sem empate e com as mesmas jogadas para os dois, toda posição é de um destes tipos:

- **Perdedora:** toda jogada leva a uma posição vencedora para o adversário.
- **Vencedora:** existe pelo menos uma jogada que leva a uma posição perdedora.

Para vencer, basta entregar sempre uma posição perdedora. Tente usar a ideia no jogo das [duas pilhas](/jogos/duas-pilhas/).
