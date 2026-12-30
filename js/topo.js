import { idioma, registrar, trocar } from './idioma.js';

const topo = document.querySelector('.topo');

topo.insertAdjacentHTML('afterbegin', `
  <a class="casa" href="./" aria-label="Página inicial" data-t-rotulo>
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 3 2.5 11.2l1.3 1.5L5 11.7V20a1 1 0 0 0 1 1h4.2v-6h3.6v6H18a1 1 0 0 0 1-1v-8.3l1.2 1 1.3-1.5z"/></svg>
  </a>`);
topo.insertAdjacentHTML('beforeend', `
  <div class="idiomas" role="group" aria-label="Idioma" data-t-rotulo>
    <button type="button" lang="pt-BR" value="pt" aria-label="Português" title="Português"><img src="img/br.svg" alt="" width="30" height="21"></button>
    <button type="button" lang="en" value="en" aria-label="English" title="English"><img src="img/us.svg" alt="" width="30" height="21"></button>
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
    'Ferramentas para torneios de card game': 'Tools for card game tournaments',
    'Magic, Pokémon, Yu-Gi-Oh! e One Piece. Preencha os resultados e exporte a imagem em PNG.':
      'Magic, Pokémon, Yu-Gi-Oh! and One Piece. Fill in the results and export the image as PNG.',
    'Gerador de Top 8': 'Top 8 generator',
    'Painéis com a arte das cartas para post, story e transmissão.': 'Panels with card art for posts, stories and streams.',
    'Classificação por pontos, todos contra todos e temporada, prontas para postar.':
      'Points standings, round robin and season tables, ready to post.',
    'Classificação, rodadas e metagame do torneio.': 'Standings, rounds and metagame for your tournament.',
    'Ranking dos jogadores ao longo da temporada.': 'Player ranking across the season.',
    'Torneios que já aconteceram e os que estão em andamento.': 'Past tournaments and the ones in progress.',
    'Ir para o gerador de Top 8': 'Go to the Top 8 generator',
    'Imagens das cartas:': 'Card images:',
  },
});
