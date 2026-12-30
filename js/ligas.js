import { carregar, ligasAtivas } from './banco.js';
import { local, registrar, t } from './idioma.js';

registrar({
  en: {
    'Ligas ativas': 'Active leagues',
    'Nenhuma liga ativa no momento': 'No active leagues right now',
    'Quando uma liga começar, ela aparece aqui.': 'When a league starts, it shows up here.',
    'Abrir a liga': 'Open the league',
    'Rodada {rodada} de {rodadas}': 'Round {rodada} of {rodadas}',
    'até {data}': 'until {data}',
  },
});

const JOGOS = { magic: 'Magic', pokemon: 'Pokémon', yugioh: 'Yu-Gi-Oh!', onepiece: 'One Piece' };
const lista = document.querySelector('#ligas');

function cartao(liga) {
  const e = document.createElement(liga.link ? 'a' : 'div');
  e.className = 'liga';
  if (liga.link) e.href = liga.link;
  const capa = new Image(640, 400);
  capa.src = `img/${liga.jogo}.webp`;
  capa.alt = '';
  const nome = document.createElement('h2');
  nome.textContent = liga.nome;
  const linha = partes => {
    const p = document.createElement('p');
    p.textContent = partes.filter(Boolean).join(', ');
    return p;
  };
  const fim = liga.fim && new Date(`${liga.fim}T12:00`).toLocaleDateString(local(), { day: 'numeric', month: 'long' });
  e.append(capa, nome, linha([JOGOS[liga.jogo], liga.formato, liga.local]), linha([
    liga.rodada && t('Rodada {rodada} de {rodadas}', liga), fim && t('até {data}', { data: fim }),
  ]));
  return e;
}

const ligas = ligasAtivas(await carregar());

function mostrar() {
  document.querySelector('#sem-ligas').hidden = ligas.length > 0;
  lista.replaceChildren(...ligas.map(cartao));
}

document.addEventListener('idioma', mostrar);
mostrar();
