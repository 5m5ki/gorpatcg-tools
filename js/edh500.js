import { registrar } from './idioma.js';

registrar({
  en: {
    Vitória: 'Win',
    Empate: 'Draw',
    Derrota: 'Loss',
    'Commander com deck de até R$ 500, em uma liga aberta: você joga nos dias em que puder, em mesas sorteadas entre os presentes.':
      'Commander with decks up to R$ 500, in an open league: you play on the days you can, at tables drawn among the players who are there.',
    'O sistema de brackets do Commander não se aplica ao formato. O que limita o deck é o teto de R$ 500 e a lista de banidas.':
      'The Commander brackets system does not apply to this format. Decks are limited by the R$ 500 cap and the banned list.',
    'dias de liga em 2 meses': 'league days over 2 months',
    'sorteios de mesas por dia': 'table draws per day',
    'melhores partidas contam na classificação': 'best games count in the standings',
    'primeiros vão para a mesa final': 'top players go to the final table',
    'Regras do deck': 'Deck rules',
    'Valem as regras normais do Commander: 100 cartas contando o comandante, sem repetir nenhuma além dos terrenos básicos, só com cores da identidade do comandante e respeitando a lista oficial de banidas.':
      'Normal Commander rules apply: 100 cards including the commander, no repeats other than basic lands, only colors in the commander’s identity, and the official banned list.',
    'O que muda é o preço: o deck pode custar no máximo R$ 500, somando o menor preço de cada carta na LigaMagic. O comandante não entra na conta.':
      'What changes is the price: the deck can cost at most R$ 500, adding up the lowest price of each card on LigaMagic, a Brazilian card marketplace. The commander doesn’t count.',
    'Os preços são travados na inscrição. Se uma carta subir depois disso, o deck inscrito continua valendo.':
      'Prices are locked when you sign up. If a card goes up after that, your registered deck is still legal.',
    'Como funciona': 'How it works',
    'A liga dura 2 meses e tem 8 dias de liga, com datas avisadas antes de começar. Você vai nos dias em que puder: nenhum é obrigatório, e ninguém é eliminado.':
      'The league lasts 2 months and has 8 league days, with dates announced before it starts. You come on the days you can: none is mandatory, and nobody gets knocked out.',
    'Cada dia tem 2 sorteios de mesas entre os presentes. No fim de cada partida, os jogadores enviam o resultado: a data, quem jogou e quem venceu.':
      'Each day has 2 table draws among the players who are there. After each game, the players send in the result: the date, who played and who won.',
    'Depois do último dia, os 4 primeiros da classificação jogam a mesa final. Quem vencer é o campeão.':
      'After the last day, the top 4 in the standings play the final table. The winner is the champion.',
    Mesas: 'Tables',
    'Toda mesa tem 3 ou 4 jogadores inscritos, todos contra todos. Mesa com menos de 3 não pode acontecer.':
      'Every table has 3 or 4 registered players, free for all. Tables with fewer than 3 are not allowed.',
    'As mesas são formadas só pelo botão “Sortear mesas”, na página da liga, entre quem está presente. A única exceção é a mesa final.':
      'Tables are only formed by the “Draw tables” button on the league page, among the players who are there. The only exception is the final table.',
    'O sorteio evita ao máximo repetir uma mesa com os mesmos jogadores e, depois disso, repetir adversários. Se não houver outra combinação, como quando só 4 pessoas aparecem, a mesa se repete.':
      'The draw does everything it can to avoid repeating a table with the same players, and after that, repeat opponents. If there is no other combination, such as when only 4 people show up, the table repeats.',
    'Com 5 presentes, sai uma mesa de 3 e duas pessoas aguardam. No segundo sorteio do dia, elas entram primeiro.':
      'With 5 players, there is one table of 3 and two people wait. In the second draw of the day, they go first.',
    'Pontos por partida': 'Points per game',
    Resultado: 'Result',
    Pontos: 'Points',
    'Só de jogar você já marca, porque a derrota também vale 1 ponto. Se a partida terminar sem vencedor, é empate para todos da mesa.':
      'You score just for playing, because a loss is also worth 1 point. If the game ends with no winner, it is a draw for everyone at the table.',
    'Os pontos são os mesmos em mesas de 3 e de 4.':
      'Points are the same at tables of 3 and of 4.',
    'Dias de liga': 'League days',
    'Toda mesa sorteada em um dia de liga vale pontos para todos que jogaram nela. Não há limite de partidas por jogador.':
      'Every table drawn on a league day scores points for everyone who played at it. There is no limit on games per player.',
    'São 8 dias em 2 meses, com 2 sorteios em cada um. Quem vai a todos joga até 16 partidas.':
      'There are 8 days in 2 months, with 2 draws each. Someone who comes to all of them plays up to 16 games.',
    'As datas são avisadas antes de a liga começar, e nenhum dia novo é acrescentado no meio.':
      'Dates are announced before the league starts, and no extra days are added along the way.',
    'Se aparecerem menos de 3 pessoas, o dia é remarcado.':
      'If fewer than 3 people show up, the day is rescheduled.',
    'Quatro dias completos, com 2 partidas em cada um, já bastam para o mínimo da mesa final.':
      'Four full days, with 2 games each, are already enough for the final table minimum.',
    'Depois do segundo sorteio, o dia de liga acabou. Quem quiser pode continuar jogando por diversão, fora da liga.':
      'After the second draw, the league day is over. Anyone who wants to can keep playing for fun, outside the league.',
    'As 10 melhores partidas': 'Best 10 games',
    'A classificação soma só as 10 melhores partidas de cada jogador. Se você jogou mais do que isso, as piores ficam de fora. Se jogou 10 ou menos, todas contam.':
      'The standings add up only each player’s 10 best games. If you played more than that, your worst ones are left out. If you played 10 or fewer, they all count.',
    Exemplo: 'Example',
    'Ana jogou 16 partidas: 5 vitórias, 3 empates e 8 derrotas. A soma de tudo dá 34, mas só as 10 melhores valem: 5 vitórias, 3 empates e 2 derrotas. São 20 + 6 + 2 = 28 pontos.':
      'Ana played 16 games: 5 wins, 3 draws and 8 losses. Everything adds up to 34, but only the best 10 count: 5 wins, 3 draws and 2 losses. That is 20 + 6 + 2 = 28 points.',
    'Beto jogou 10 partidas: 6 vitórias, 1 empate e 3 derrotas. Todas contam: 24 + 2 + 3 = 29 pontos. Ele fica na frente de Ana, mesmo com 6 partidas a menos.':
      'Beto played 10 games: 6 wins, 1 draw and 3 losses. They all count: 24 + 2 + 3 = 29 points. He is ahead of Ana, even with 6 fewer games.',
    'Mesa final': 'Final table',
    'Os 4 melhores da classificação jogam a mesa final, que decide o campeão. Para ter direito à vaga, é preciso ter jogado pelo menos 8 partidas.':
      'The top 4 in the standings play the final table, which decides the champion. To be eligible you need at least 8 games.',
    Desempate: 'Tiebreakers',
    'Se houver empate em pontos na disputa por uma vaga, vale esta ordem:':
      'If players are tied on points for a spot, this is the order:',
    'Maior porcentagem de vitórias.': 'Higher win rate.',
    'Mais vitórias nas mesas em que os empatados se enfrentaram.':
      'More wins at tables where the tied players faced each other.',
    'Mesa extra entre os empatados.': 'An extra table between the tied players.',
    'Por exemplo, Caio também tem 28 pontos, com 6 vitórias e 4 derrotas. Ele venceu 6 de 10, que dá 60%. Ana venceu 5 de 16, que dá 31,3%. Caio fica na frente.':
      'For example, Caio also has 28 points, with 6 wins and 4 losses. He won 6 of 10, which is 60%. Ana won 5 of 16, which is 31.3%. Caio is ahead.',
    'Liga de 1 ou de 2 meses': 'One-month or two-month league',
    'O padrão é 2 meses. Quando a liga for de 1 mês, os números mudam assim, e o resto continua igual:':
      'The default is 2 months. When a league lasts 1 month, these numbers change and everything else stays the same:',
    '2 meses': '2 months',
    '1 mês': '1 month',
    'Sorteios por dia': 'Draws per day',
    'Melhores que contam': 'Best games counted',
    'Mínimo para a mesa final': 'Minimum for the final table',
    'Pontuação máxima': 'Highest possible score',
    'Perguntas comuns': 'Common questions',
    'Meu comandante custa mais de R$ 500. Pode?':
      'My commander costs more than R$ 500. Is that allowed?',
    'Pode. O preço do comandante não conta. O teto vale para o resto do deck.':
      'Yes. The commander’s price doesn’t count. The cap applies to the rest of the deck.',
    'Preciso ir toda semana?': 'Do I have to come every week?',
    'Não. Você joga nos dias de liga em que puder. Quatro dias completos já dão as 8 partidas do mínimo, e cinco dias completam as 10 melhores.':
      'No. You play on the league days you can. Four full days already give you the minimum of 8 games, and five days fill your best 10.',
    'Só apareceram 2 pessoas. E agora?': 'Only 2 people showed up. What now?',
    'O dia é remarcado, porque a mesa precisa de pelo menos 3 jogadores inscritos.':
      'The day is rescheduled, because a table needs at least 3 registered players.',
    'Posso entrar no meio da liga?': 'Can I join halfway through?',
    'Pode. Você começa com zero e soma a partir da primeira partida. Para ir à mesa final, ainda precisa de pelo menos 8 partidas, ou seja, 4 dias completos.':
      'Yes. You start at zero and score from your first game. To reach the final table you still need at least 8 games, which means 4 full days.',
    'Já joguei 10 partidas. Vale a pena continuar?':
      'I’ve played 10 games. Is it worth playing more?',
    'Vale. Um resultado melhor entra no lugar do pior, e seus pontos nunca caem por jogar mais. O que pode mudar é a porcentagem de vitórias, que só é usada para desempatar.':
      'Yes. A better result replaces your worst one, and your points never go down from playing more. What can change is your win rate, which is only used to break ties.',
    'O que é a “soma total” da classificação?': 'What is the “full total” in the standings?',
    'São os pontos de todas as partidas, sem descartar nenhuma. Serve só de curiosidade: a ordem usa a coluna Pontos.':
      'It’s the points from every game, with nothing left out. It’s there for reference: the order uses the Points column.',
    'Quando a classificação atualiza?': 'When are the standings updated?',
    'A página da liga mostra o resultado cerca de um minuto depois de ele ser lançado.':
      'The league page shows a result about a minute after it is entered.',
    'Ver a classificação': 'See the standings',
  },
});
