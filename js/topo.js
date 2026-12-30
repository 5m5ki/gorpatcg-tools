import { idioma, registrar, trocar } from './idioma.js';

const SECOES = [
  ['top8.html', 'Top 8'],
  ['tabelas.html', 'Tabelas'],
  ['leaderboard.html', 'Leaderboard', true],
  ['historico.html', 'Histórico', true],
];

const pagina = location.pathname.split('/').pop() || 'index.html';
const topo = document.querySelector('.topo');

topo.innerHTML = `
  <div class="centro">
    <a class="marca" href="./"><img src="icone.svg" alt="" width="30" height="30">Cimitarra Astral</a>
    <nav class="secoes" aria-label="Seções" data-t-rotulo>
      ${SECOES.map(([href, nome, parada]) => `<a href="${href}"${href === pagina ? ' aria-current="page"' : ''}${
        parada ? ' class="parada"' : ''} data-t>${nome}</a>`).join('')}
    </nav>
    <div class="idiomas" role="group" aria-label="Idioma" data-t-rotulo>
      <button type="button" lang="pt-BR" value="pt" aria-label="Português">PT</button>
      <button type="button" lang="en" value="en" aria-label="English">EN</button>
    </div>
  </div>`;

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
    Seções: 'Sections',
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
