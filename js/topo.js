import { idioma, registrar, t, trocar } from './idioma.js';

const NOME = 'Nome de teste';

const topo = document.querySelector('.topo');
topo.querySelector('.marca').textContent = NOME;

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
  <a href="https://magic.wizards.com">Magic: The Gathering</a>, <a href="https://scryfall.com">Scryfall</a>, <a href="https://pokemontcg.io">Pokémon TCG API</a>, <a href="https://ygoprodeck.com">YGOPRODeck</a>, <a href="https://optcgapi.com">OPTCG API</a>`;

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
    Liga: 'League',
    Ferramentas: 'Tools',
    'Gerador de Top 8': 'Top 8 generator',
    'Painéis com a arte das cartas para post, story e transmissão.': 'Panels with card art for posts, stories and streams.',
    'Classificação por pontos, todos contra todos e temporada, prontas para postar.':
      'Points standings, round robin and season tables, ready to post.',
    'Classificação, rodadas e metagame do torneio.': 'Standings, rounds and metagame for your tournament.',
    'Torneios que já aconteceram e os que estão em andamento.': 'Past tournaments and the ones in progress.',
    'Verificador de deck': 'Deck checker',
    'Confere se um deck de Yu-Gi-Oh! fecha nos 100 pontos do Genesys.': 'Checks whether a Yu-Gi-Oh! deck fits the 100 points of Genesys.',
    'Ir para o gerador de Top 8': 'Go to the Top 8 generator',
    'Imagens das cartas:': 'Card images:',
  },
});

const pagina = document.title;
const nomear = () => { document.title = [pagina && t(pagina), NOME].filter(Boolean).join(' · '); };
document.addEventListener('idioma', nomear);
nomear();
