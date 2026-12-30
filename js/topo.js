import { idioma, registrar, trocar } from './idioma.js';

const topo = document.querySelector('.topo');

topo.insertAdjacentHTML('beforeend', `
  <div class="atalhos">
    <a class="casa" href="./" aria-label="Página inicial" data-t-rotulo>
      <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M4 11 12 4l8 7M6 9.5V20h12V9.5"/></svg>
    </a>
    <div class="idiomas" role="group" aria-label="Idioma" data-t-rotulo>
      <button type="button" lang="pt-BR" value="pt" aria-label="Português" title="Português"><img src="img/br.svg" alt="" width="27" height="19"></button>
      <button type="button" lang="en" value="en" aria-label="English" title="English"><img src="img/us.svg" alt="" width="27" height="19"></button>
    </div>
  </div>`);

document.querySelector('footer').innerHTML = `<span data-t>Imagens das cartas:</span>
  <a href="https://scryfall.com">Scryfall</a>, <a href="https://pokemontcg.io">Pokémon TCG API</a>, <a href="https://ygoprodeck.com">YGOPRODeck</a>, <a href="https://optcgapi.com">OPTCG API</a>`;

const botoes = [...topo.querySelectorAll('.idiomas button')];
const marcar = () => botoes.forEach(b => b.setAttribute('aria-pressed', b.value === idioma()));
botoes.forEach(b => b.addEventListener('click', () => trocar(b.value)));
document.addEventListener('idioma', marcar);
marcar();

registrar({
  en: {
    Tabelas: 'Tables',
    Histórico: 'History',
    'Página inicial': 'Home',
    Idioma: 'Language',
    'Em desenvolvimento': 'In development',
    'Histórico · Cimitarra Astral': 'History · Cimitarra Astral',
    Ferramentas: 'Tools',
    'Gerador de Top 8': 'Top 8 generator',
    'Painéis com a arte das cartas para post, story e transmissão.': 'Panels with card art for posts, stories and streams.',
    'Classificação por pontos, todos contra todos e temporada, prontas para postar.':
      'Points standings, round robin and season tables, ready to post.',
    'Classificação, rodadas e metagame do torneio.': 'Standings, rounds and metagame for your tournament.',
    'Torneios que já aconteceram e os que estão em andamento.': 'Past tournaments and the ones in progress.',
    'Ir para o gerador de Top 8': 'Go to the Top 8 generator',
    'Imagens das cartas:': 'Card images:',
    Formatos: 'Formats',
    'Ver as regras': 'See the rules',
    'Commander com teto de R$ 500 no deck, em liga suíça com mesas de 4.': 'Commander with a R$500 deck cap, played as a Swiss league in pods of 4.',
    'O preço é o menor da LigaMagic, sem contar o comandante': 'Price is the lowest on LigaMagic, commander not included',
    'O valor do deck é travado na inscrição': 'The deck price is locked at sign-up',
    'A liga tem 8 eventos, e cada evento é uma rodada': 'The league has 8 events, one round each',
    'Contam os 5 melhores eventos de cada jogador': 'Each player\'s 5 best events count',
    'Quem falta a um evento não perde pontos': 'Missing an event costs no points',
    'Commander jogado para vencer, com os decks mais fortes possíveis.': 'Commander played to win, with the strongest decks possible.',
    '100 cartas, contando o comandante': '100 cards, commander included',
    'Uma cópia de cada carta, fora terrenos básicos': 'One copy of each card, except basic lands',
    '40 pontos de vida, em mesas de 4': '40 life, in pods of 4',
    'Sem limite de preço': 'No price limit',
    'Cartas de Return to Ravnica (2012) em diante.': 'Cards from Return to Ravnica (2012) forward.',
    'Mínimo de 60 cartas': '60 cards minimum',
    'Até 4 cópias de cada carta, fora terrenos básicos': 'Up to 4 copies of each card, except basic lands',
    'Reserva de até 15 cartas': 'Sideboard of up to 15 cards',
    'Partidas de 1 contra 1': 'One-on-one matches',
    'Cartas da Oitava Edição (2003) em diante.': 'Cards from Eighth Edition (2003) forward.',
    'Só cartas que já saíram como comuns.': 'Only cards that have been printed at common.',
  },
});
