---
title: "O número de ouro em duas pilhas"
description: "Um jogo com pedras inteiras governado por um número irracional."
date: 2026-12-31
autoria: "BVMakers"
published: true
---
Este texto conta a solução do jogo das [duas pilhas](/jogos/duas-pilhas/). Se puder, jogue antes.

No jogo das duas pilhas, algumas posições condenam quem tem a vez: 1 e 2, 3 e 5, 4 e 7, 6 e 10. À primeira vista, a lista parece não ter regra. Divida o maior número pelo menor em cada par:

| Par | Pilhas | Maior ÷ menor |
| --- | --- | --- |
| 1º | 1 e 2 | 2,000 |
| 2º | 3 e 5 | 1,667 |
| 3º | 4 e 7 | 1,750 |
| 4º | 6 e 10 | 1,667 |
| 5º | 8 e 13 | 1,625 |
| 10º | 16 e 26 | 1,625 |
| 50º | 80 e 130 | 1,625 |
| 100º | 161 e 261 | 1,621 |

As divisões oscilam, mas se aproximam de 1,618… Esse é o **número de ouro**, φ = (1 + √5)/2, o único número positivo que satisfaz φ² = φ + 1.

Ele não está ali por enfeite. O par de número n é formado pelas partes inteiras de nφ e de nφ². Para n = 5, nφ ≈ 8,09 e nφ² ≈ 13,09, o que dá o par 8 e 13.

## Por que justo esse número?

A lista de posições perdedoras precisa cumprir duas exigências: usar cada inteiro positivo uma única vez e ter diferenças 1, 2, 3, 4 e assim por diante. Se os pares são as partes inteiras de nα e nβ, a segunda exigência pede β = α + 1. A primeira pede 1/α + 1/β = 1.

Junte as duas e chegue a α² = α + 1. A única solução positiva é o número de ouro.

## A dama no lugar das pedras

O mesmo jogo pode ser jogado com uma dama de xadrez que só anda para a esquerda, para baixo ou na diagonal entre essas duas direções. As coordenadas da dama fazem o papel das pilhas, e vence quem a leva ao canto. Rufus Isaacs criou essa versão por volta de 1960, sem conhecer o trabalho de Wythoff.

Para saber mais: [Wythoff's game, na Wikipédia](https://en.wikipedia.org/wiki/Wythoff%27s_game), e [Wythoff's Nim, no Cut the Knot](https://cut-the-knot.org/pythagoras/withoff.shtml) (em inglês).
