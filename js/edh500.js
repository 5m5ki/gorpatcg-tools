import { registrar } from './idioma.js';

registrar({
  en: {
    'Regras do deck': 'Deck rules',
    'Valem as regras normais do Commander: 100 cartas contando o comandante, sem repetir nenhuma além dos terrenos básicos, só com cores da identidade do comandante e respeitando a lista oficial de banidas.':
      'Normal Commander rules apply: 100 cards including the commander, no repeats other than basic lands, only colors in the commander’s identity, and the official banned list.',
    'O que muda é o preço: o deck pode custar no máximo R$ 500, somando o menor preço de cada carta na LigaMagic. O comandante não entra na conta.':
      'What changes is the price: the deck can cost at most R$ 500, adding up the lowest price of each card on LigaMagic, a Brazilian card marketplace. The commander doesn’t count.',
    'Os preços são travados na inscrição. Se uma carta subir depois disso, o deck inscrito continua valendo.':
      'Prices are locked when you sign up. If a card goes up after that, your registered deck is still legal.',
    'Meu comandante custa mais de R$ 500. Pode?':
      'My commander costs more than R$ 500. Is that allowed?',
    'Pode. O preço do comandante não conta. O teto vale para as outras 99 cartas.':
      'Yes. The commander’s price doesn’t count. The cap applies to the other 99 cards.',
    'Commander com deck de até R$ 500, em uma liga suíça de mesas de quatro, feita para quem nem sempre consegue aparecer.':
      'Commander with decks up to R$ 500, in a Swiss league of four-player tables made for people who can’t always show up.',
    'eventos em um ou dois meses': 'events over one or two months',
    'jogadores por mesa, todos contra todos': 'players per table, free for all',
    'melhores eventos contam para cada jogador': 'best events count for each player',
    'eventos no mínimo para concorrer ao título': 'events at least to compete for the title',
    'Como funciona': 'How it works',
    'A liga tem 8 eventos, e cada evento é uma rodada. Você joga uma partida por evento, na mesa em que for sorteado.':
      'The league has 8 events, and each event is one round. You play one game per event, at the table you are drawn into.',
    'Suíço quer dizer que ninguém é eliminado. Quem perde continua jogando, e a cada rodada você tende a enfrentar gente com pontuação parecida com a sua.':
      'Swiss means nobody gets knocked out. If you lose, you keep playing, and each round you tend to face people with a score close to yours.',
    'No fim dos 8 eventos, quem estiver em primeiro na classificação leva o título. Não tem mata-mata.':
      'After the 8 events, whoever is first in the standings takes the title. There are no playoffs.',
    Presença: 'Attendance',
    'Ninguém precisa ir a todos os eventos. No dia, a organização marca quem está presente, e o sorteio usa só essas pessoas.':
      'You don’t have to attend every event. On the day, the organizers mark who is there, and only those players go into the draw.',
    'Quem falta não marca pontos naquele evento e também não perde nada do que já tem. Para concorrer ao título, é preciso ter jogado pelo menos 3 eventos.':
      'If you miss an event you score nothing for it, and you don’t lose anything you already have. To compete for the title you need to have played at least 3 events.',
    Mesas: 'Tables',
    'O sorteio procura juntar jogadores com pontuação parecida e evitar que você enfrente de novo quem já enfrentou. Com pouca gente, alguma repetição pode acontecer.':
      'The draw tries to group players with similar scores and to keep you from facing the same people again. With few players, some repeats can happen.',
    'As mesas são de quatro. Quando o número de presentes não fecha, entram mesas de três. Com cinco presentes, todo mundo joga na mesma mesa.':
      'Tables have four players. When the numbers don’t work out, some tables have three. With five players, everyone plays at one table.',
    Presentes: 'Players',
    'uma de 5': 'one of 5',
    'duas de 3': 'two of 3',
    'uma de 4 e uma de 3': 'one of 4 and one of 3',
    'duas de 4': 'two of 4',
    'três de 3': 'three of 3',
    'uma de 4 e duas de 3': 'one of 4 and two of 3',
    'duas de 4 e uma de 3': 'two of 4 and one of 3',
    'três de 4': 'three of 4',
    'Os pontos são os mesmos em qualquer tamanho de mesa.': 'Points are the same whatever the table size.',
    'Pontos por evento': 'Points per event',
    'Só de jogar, você já ganha 1 ponto. O resultado da mesa soma mais pontos a esse.':
      'Just for playing you get 1 point. Your result at the table adds to it.',
    Resultado: 'Result',
    'Por jogar': 'For playing',
    'Pelo resultado': 'For the result',
    Vitória: 'Win',
    Empate: 'Draw',
    Derrota: 'Loss',
    Ausência: 'Absent',
    'Se a partida terminar sem vencedor, conta como empate para todos da mesa, e cada um fica com 2 pontos.':
      'If the game ends with no winner, it counts as a draw for everyone at the table, and each player gets 2 points.',
    'Os 5 melhores eventos': 'Best 5 events',
    'A classificação soma só os 5 melhores eventos de cada jogador. Se você jogou mais do que isso, os piores ficam de fora. Se jogou 5 ou menos, todos contam.':
      'The standings add up only each player’s 5 best events. If you played more than that, your worst ones are left out. If you played 5 or fewer, they all count.',
    'Assim, faltar algumas vezes não tira ninguém da disputa, e quem vai sempre tem mais chances de trocar um resultado ruim por um bom.':
      'That way, missing a few events doesn’t put anyone out of the race, and those who always show up get more chances to replace a bad result with a good one.',
    Exemplo: 'Example',
    'Ana jogou os 8 eventos: 5 vitórias, 2 empates e 1 derrota. A soma de tudo dá 25, mas só os 5 melhores valem. São as 5 vitórias: 5 × 4 = 20 pontos.':
      'Ana played all 8 events: 5 wins, 2 draws and 1 loss. Everything adds up to 25, but only the best 5 count. Those are her 5 wins: 5 × 4 = 20 points.',
    'Beto jogou 5 eventos: 4 vitórias e 1 empate. Todos contam: 4 × 4 + 2 = 18 pontos.':
      'Beto played 5 events: 4 wins and 1 draw. They all count: 4 × 4 + 2 = 18 points.',
    'Se Beto jogar mais um evento e vencer, o empate sai da conta e a vitória entra no lugar. Ele chega a 20 pontos e empata com Ana, mesmo tendo jogado dois eventos a menos.':
      'If Beto plays one more event and wins, the draw drops out and the win takes its place. He reaches 20 points and ties with Ana, even with two fewer events played.',
    Desempate: 'Tiebreakers',
    'Quando dois jogadores têm os mesmos pontos, fica na frente quem tem a maior porcentagem de vitórias. Para essa conta valem todos os eventos jogados, não só os 5 melhores.':
      'When two players have the same points, the one with the higher win rate is ahead. This uses every event played, not just the best 5.',
    'No exemplo, Ana venceu 5 de 8, que dá 62,5%. Beto venceu 5 de 6, que dá 83,3%. Beto fica na frente.':
      'In the example, Ana won 5 of 8, which is 62.5%. Beto won 5 of 6, which is 83.3%. Beto is ahead.',
    'Se a porcentagem também for igual, passa quem tem mais vitórias. Se nem isso resolver, a organização decide.':
      'If the win rate is also the same, the player with more wins is ahead. If that doesn’t settle it, the organizers decide.',
    'Perguntas comuns': 'Common questions',
    'Faltei a um evento. Perco pontos?': 'I missed an event. Do I lose points?',
    'Não. Você só deixa de marcar naquele dia. Como contam os 5 melhores de 8, dá para faltar a 3 eventos e ainda ter os 5 resultados cheios.':
      'No. You just don’t score that day. Since the best 5 of 8 count, you can miss 3 events and still have a full set of 5 results.',
    'Posso entrar no meio da liga?': 'Can I join halfway through?',
    'Pode. Você começa com zero e soma a partir do primeiro evento que jogar. Para concorrer ao título, ainda precisa jogar pelo menos 3.':
      'Yes. You start at zero and score from the first event you play. To compete for the title you still need to play at least 3.',
    'Já joguei 5 eventos. Vale a pena continuar indo?': 'I’ve played 5 events. Is it worth coming back?',
    'Vale, se algum dos seus 5 não foi vitória: um resultado melhor entra no lugar do pior. Seus pontos nunca caem por jogar mais. O que pode mudar é a porcentagem de vitórias, que só é usada para desempatar.':
      'Yes, if any of your 5 wasn’t a win: a better result replaces your worst one. Your points never go down from playing more. What can change is your win rate, which is only used to break ties.',
    'Qual é a pontuação máxima?': 'What is the highest possible score?',
    '20 pontos, com 5 vitórias.': '20 points, with 5 wins.',
    'Joguei só 2 eventos. Apareço na classificação?': 'I only played 2 events. Do I show up in the standings?',
    'Aparece, com os pontos que fez. Só não concorre ao título enquanto não chegar a 3 eventos.':
      'Yes, with the points you scored. You just can’t win the title until you reach 3 events.',
    'O que é a “soma total” da classificação?': 'What is the “full total” in the standings?',
    'São os pontos de todos os eventos que a pessoa jogou, sem descartar nada. Serve só de curiosidade: a ordem usa a coluna Pontos.':
      'It’s the points from every event a player attended, with nothing left out. It’s there for reference: the order uses the Points column.',
    'Quando a classificação atualiza?': 'When are the standings updated?',
    'A página da liga mostra o resultado cerca de um minuto depois de ele ser lançado.':
      'The league page shows a result about a minute after it is entered.',
    'De onde vem a ideia': 'Where the idea comes from',
    'Contar só os melhores resultados é comum em campeonatos longos. Na Fórmula 1 de 1988 valiam os 11 melhores de 16. Prost somou mais pontos no total, 105 contra 94, mas Senna foi campeão por 90 a 87 na conta dos melhores.':
      'Counting only the best results is common in long championships. In the 1988 Formula 1 season, the best 11 of 16 counted. Prost scored more points overall, 105 to 94, but Senna took the title 90 to 87 on best results.',
    'As regatas de vela fazem parecido: em séries longas, cada barco descarta os piores resultados.':
      'Sailing does something similar: in long series, each boat drops its worst results.',
    'Ver a classificação': 'See the standings',
  },
});
