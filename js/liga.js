import { apurar, carregar, classificar, lerPlanilha, ligasAtivas, placar, pontuar, resultado, semAcento } from './banco.js';
import { JOGOS } from './cartas.js';
import { local, registrar, t } from './idioma.js';
import { imagem } from './painel.js';
import { gravar, letra } from './planilha.js';

registrar({
  en: {
    'Liga · Cimitarra Astral': 'League · Cimitarra Astral',
    Liga: 'League',
    'Tabela de exemplo, com nomes e resultados inventados. Ela sai daqui quando a primeira liga começar.':
      'Sample table with made-up names and results. It goes away once the first league starts.',
    'Exportar planilha': 'Export spreadsheet',
    Chave: 'Bracket',
    Torneio: 'Tournament',
    Mesas: 'Tables',
    Rodada: 'Round',
    'Baixar imagem da rodada': 'Download round image',
    'Classificação após a rodada {rodada}': 'Standings after round {rodada}',
    'Classificação parcial': 'Standings so far',
    'Mesa {mesa}': 'Table {mesa}',
    'Vitória de {nome}': '{nome} won',
    'Não consegui ler os resultados agora. A tabela pode estar desatualizada.': 'Could not read the results right now. The table may be out of date.',
    'Ver no Challonge': 'View on Challonge',
    Extra: 'Bonus',
    Carta: 'Card',
    'Mais informações da liga': 'More about the league',
    'Rodada {rodada} de {rodadas}': 'Round {rodada} of {rodadas}',
    'Rodada {rodada}': 'Round {rodada}',
    'Esta liga ainda não tem resultados.': 'This league has no results yet.',
    'Não consegui abrir as ligas. Recarregue a página.': 'Could not open the leagues. Reload the page.',
    'Exportar PNG': 'Export PNG',
    'Tipo de tabela': 'Table type',
    Pontos: 'Points',
    'Todos contra todos': 'Round robin',
    Temporada: 'Season',
    'Enviar logo da loja': 'Upload store logo',
    'Remover logo': 'Remove logo',
    'Logo da loja': 'Store logo',
    'Pos.': 'Rank',
    Jogador: 'Player',
    Vitórias: 'Wins',
    Empates: 'Draws',
    Derrotas: 'Losses',
    Desempate: 'Tiebreaker',
    Eventos: 'Events',
    '% de vitórias': 'Win rate',
    'Soma total': 'Full total',
    Formato: 'Format',
    Saldo: 'Diff.',
    'V-E-D': 'W-D-L',
    Etapa: 'Event',
    Vitória: 'Win',
    Empate: 'Draw',
    Derrota: 'Loss',
    'A jogar': 'Not played',
    'Placar do jogador da linha contra o da coluna.': 'Score of the row player against the column player.',
    'Cartas não encontradas. Confira o nome:': 'Cards not found. Check the name:',
    'Imagem exportada: 1080 × 1350.': 'Image exported: 1080 × 1350.',
    'Não consegui abrir essa imagem. Use PNG, JPG ou WebP.': 'Could not open that image. Use PNG, JPG or WebP.',
    'Liga de exemplo': 'Sample league',
  },
});

const TONS = [['#1f4fe0', '#ffffff'], ['#8fb0ff', '#0b1f5c'], ['#cfe0ff', '#0b2c8a'], ['#e6ecf6', '#3a4454']];
const CORES = {
  vitoria: ['#cfe0ff', '#0b2c8a', 800],
  empate: ['#e3e7ed', '#3a4454', 500],
  derrota: ['#ffffff', '#566070', 500],
  aberto: ['#ebeff5', '#566070', 500],
};
// formatos com página de regras
const PAGINAS = {
  EDH500: 'edh500.html', cEDH: 'cedh.html', Pioneer: 'pioneer.html', Modern: 'modern.html', Pauper: 'pauper.html',
};
const NOMES = { vitoria: 'Vitória', empate: 'Empate', derrota: 'Derrota', aberto: 'A jogar' };
const EXEMPLO = ['Ana Prado', 'Caio Menezes', 'Lívia Torres', 'Rafael Nunes', 'Júlia Sá', 'Otávio Reis', 'Bia Camargo', 'Téo Vasques'];

const $ = s => document.querySelector(s);
const iniciais = nome => {
  const p = nome.trim().split(/\s+/);
  return (p.length > 1 ? p[0][0] + p.at(-1)[0] : p[0].slice(0, 2)).toUpperCase();
};

function el(tag, props = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k in e) e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...filhos.filter(f => f != null));
  return e;
}

// liga aberta

const pessoa = (id, dados) => ({ id, nome: '', deck: '', carta: '', v: 0, e: 0, d: 0, extra: 0, desempate: '', ...dados });

function exemplo(tipo = 'pontos') {
  const { decks, formato } = JOGOS.magic.exemplo;
  const campanhas = [
    [6, 0, 1, 51.2], [5, 1, 1, 54.4], [4, 1, 2, 52.9], [4, 0, 3, 49.7],
    [3, 1, 3, 50.3], [2, 1, 4, 51.8], [1, 1, 5, 48.6], [0, 1, 6, 46.1],
  ];
  const placares = {};
  [
    '2–1 2–1 2–0 2–1 1–2 2–1 2–0', '2–0 1–2 2–1 2–1 2–0 2–1', '2–1 1–1 2–0 2–1 2–0',
    '2–1 0–2 2–1 2–0', '2–1 2–0 1–2', '2–1 1–1', '2–0',
  ].forEach((linha, a) => linha.split(' ').forEach((p, k) => { placares[`${a}-${a + 1 + k}`] = p; }));
  return {
    id: '', tipo, jogo: 'magic', nome: t('Liga de exemplo'), formato: t(formato), local: '', rodada: 7, rodadas: 7, link: '',
    pontos: [3, 1, 0], corte: 4, premios: '10, 7, 5, 5, 3, 3, 3, 3, 1', placares,
    jogadores: EXEMPLO.map((nome, i) => {
      const [v, e, d, desempate] = campanhas[i];
      return pessoa(String(i), { nome, deck: decks[i][0], carta: decks[i][1], v, e, d, desempate });
    }),
    etapas: ['10234567', '02143756', '21054367', '01326475', '30412567'].map(o => [...o].map((i, k) => ({ pos: k + 1, nome: EXEMPLO[i] }))),
  };
}

let dados = { ligas: [], torneios: [] };
let liga = null;
let visto = '';
const artes = {};

function preparar(l) {
  const etapas = dados.torneios.filter(x => x.liga === l.id).sort((a, b) => a.data.localeCompare(b.data));
  return { ...l, etapas: etapas.map(x => x.top), chaves: [l, ...etapas].filter(x => x.challonge) };
}

function avisar(texto = '') {
  $('#aviso').textContent = texto;
}

const detalhe = (formato = liga.formato) => [
  JOGOS[liga.jogo].nome, formato, liga.local,
  liga.tipo !== 'temporada' && liga.rodada && t(liga.rodadas ? 'Rodada {rodada} de {rodadas}' : 'Rodada {rodada}', liga),
].filter(Boolean).join(', ');

// contas

function confrontos() {
  const gente = liga.jogadores;
  return gente.map(j => {
    const linha = { ...j, v: 0, e: 0, d: 0, saldo: 0 };
    for (const o of gente) {
      const p = o.id !== j.id && placar(liga, j.id, o.id);
      if (!p) continue;
      const [a, b] = p.split('–').map(Number);
      linha.saldo += a - b;
      linha[{ vitoria: 'v', empate: 'e', derrota: 'd' }[resultado(p)]]++;
    }
    linha.pontos = pontuar(liga, linha);
    return linha;
  }).sort((a, b) => b.pontos - a.pontos || b.saldo - a.saldo || b.v - a.v || a.nome.localeCompare(b.nome));
}

function somarEtapas() {
  const premios = liga.premios.split(/[,;\s]+/).filter(Boolean).map(Number);
  const gente = new Map();
  liga.etapas.forEach((top, n) => {
    top.forEach(({ nome, pos }, i) => {
      const k = semAcento(nome);
      if (!gente.has(k)) gente.set(k, { nome, etapas: liga.etapas.map(() => null) });
      gente.get(k).etapas[n] ??= premios[(pos || i + 1) - 1] ?? premios.at(-1) ?? 0;
    });
  });
  const faixas = [...new Set(premios)].sort((a, b) => b - a);
  const tom = v => (v == null || v === faixas.at(-1) && faixas.length > 4 ? null : TONS[Math.min(faixas.indexOf(v), 3)]);
  const melhores = g => g.etapas.map(v => v ?? 0).sort((a, b) => b - a);
  const lista = [...gente.values()].map(g => ({ ...g, total: g.etapas.reduce((s, v) => s + (v ?? 0), 0) }));
  lista.sort((a, b) => {
    if (a.total !== b.total) return b.total - a.total;
    const [x, y] = [melhores(a), melhores(b)];
    const i = x.findIndex((v, k) => v !== y[k]);
    return i < 0 ? a.nome.localeCompare(b.nome) : y[i] - x[i];
  });
  return { lista, tom };
}

const LISTA = { pontos: () => classificar(liga), todos: confrontos, temporada: () => somarEtapas().lista };
const arteDe = j => artes[`${liga.jogo} ${j.carta}`];

const comSinal = n => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const campanha = j => `${j.v}-${j.e}-${j.d}`;

// arte

// escala e posição para a janela da arte cobrir uma caixa de w por h
function enquadrar(img, jogo, w, h) {
  const [W, H] = [img.naturalWidth, img.naturalHeight];
  const [jx, jy, jw, jh] = JOGOS[jogo].janela || [0, 0, 1, 1];
  const e = Math.max(w / (W * jw), h / (H * jh));
  const x = w / 2 - W * e * (jx + jw / 2);
  const y = JOGOS[jogo].janela ? -H * e * jy : (h - H * e) * 0.1;
  return [x, y, W * e, H * e];
}

function recorte(j) {
  const arte = arteDe(j);
  if (!arte) return null;
  const caixa = el('span', { className: 'recorte' });
  const img = el('img', { alt: '', crossOrigin: 'anonymous' });
  img.addEventListener('load', () => {
    const [x, y, w, h] = enquadrar(img, liga.jogo, caixa.clientWidth || 88, caixa.clientHeight || 48);
    Object.assign(img.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
  });
  img.src = arte;
  caixa.append(img);
  return caixa;
}

async function completarArtes() {
  const { jogo, tipo, jogadores } = liga;
  if (tipo !== 'pontos') return;
  const nomes = [...new Set(jogadores.map(j => j.carta).filter(c => c && !artes[`${jogo} ${c}`]))];
  if (!nomes.length) return;
  try {
    const achadas = await JOGOS[jogo].porNome(nomes);
    nomes.forEach((c, i) => { artes[`${jogo} ${c}`] = achadas[i]?.arte || ''; });
    montarFolha();
    const erradas = nomes.filter((_, i) => !achadas[i]);
    if (erradas.length) avisar(`${t('Cartas não encontradas. Confira o nome:')} ${erradas.join(', ')}`);
  } catch (e) {
    avisar(e.message);
  }
}

// folha

const celula = (tag, classe, texto) => el(tag, { className: classe }, texto);
const coluna = (texto, classe = '') => el('th', { scope: 'col', className: classe }, texto);

function identificar(j, rec) {
  const nome = j.link ? el('a', { href: j.link, target: '_blank', rel: 'noopener' }, j.deck || 'Deck') : j.deck;
  const deck = [nome, rec && el('span', { className: 'campanha' }, nome ? `, ${rec}` : rec)].filter(Boolean);
  return el('div', { className: 'pessoa' }, recorte(j), el('span', {}, el('b', {}, j.nome), el('small', {}, ...deck)));
}

function cabecalho() {
  const logo = localStorage.getItem('logo');
  const pagina = PAGINAS[liga.formato];
  const formato = liga.formato && el('p', { className: 'formato' }, `${t('Formato')} `,
    pagina ? el('a', { href: pagina }, liga.formato) : el('b', {}, liga.formato));
  return el('div', { className: 'titulo' }, el('div', {}, el('h2', {}, liga.nome), formato || null), el('p', {}, detalhe('')),
    logo && el('img', {
      className: 'logo', alt: t('Logo da loja'), src: logo,
      onload: e => e.target.classList.toggle('contraste', precisaPlaca(e.target, false)),
    }));
}

function montarPontos() {
  const lista = classificar(liga);
  const comDesempate = lista.some(j => j.desempate !== '');
  const comEventos = lista.some(j => j.eventos != null);
  const linhas = lista.map((j, i) => {
    const { corte } = liga;
    return el('tr', { className: [i < corte && 'dentro', i === corte - 1 && i < lista.length - 1 && 'corte'].filter(Boolean).join(' ') },
      celula('td', 'lugar', i + 1),
      el('th', { scope: 'row', className: 'nome' }, identificar(j, campanha(j))),
      celula('td', 'so-largo', j.v), celula('td', 'so-largo', j.e), celula('td', 'so-largo', j.d),
      comEventos ? celula('td', 'so-largo', j.eventos) : null,
      comDesempate ? celula('td', 'so-largo menor', j.desempate === '' ? '' : j.desempate.toLocaleString(local()) + (comEventos ? '%' : '')) : null,
      comEventos ? celula('td', 'so-largo menor', j.soma.toLocaleString(local())) : null,
      celula('td', 'total', j.pontos.toLocaleString(local())));
  });
  return [el('table', { className: 'pontos' },
    el('thead', {}, el('tr', {},
      coluna(t('Pos.'), 'lugar'), coluna(t('Jogador'), 'nome'),
      coluna(t('Vitórias'), 'so-largo'), coluna(t('Empates'), 'so-largo'), coluna(t('Derrotas'), 'so-largo'),
      comEventos ? coluna(t('Eventos'), 'so-largo') : null,
      comDesempate ? coluna(t(comEventos ? '% de vitórias' : 'Desempate'), 'so-largo') : null,
      comEventos ? coluna(t('Soma total'), 'so-largo') : null, coluna(t('Pontos'), 'total'))),
    el('tbody', {}, ...linhas))];
}

function montarTodos() {
  const lista = confrontos();
  const linhas = lista.map((j, i) => el('tr', {},
    celula('td', 'lugar', i + 1),
    el('th', { scope: 'row', className: 'nome' }, identificar({ ...j, carta: '' })),
    ...lista.map(o => {
      if (o.id === j.id) return celula('td', 'jogo diagonal', '');
      const p = placar(liga, j.id, o.id);
      return celula('td', `jogo ${resultado(p)}`, p);
    }),
    celula('td', '', campanha(j)), celula('td', 'menor', comSinal(j.saldo)), celula('td', 'total', j.pontos)));
  const tabela = el('div', { className: 'rolar completa' }, el('table', { className: 'grade' },
    el('thead', {}, el('tr', {}, coluna(t('Pos.'), 'lugar'), coluna(t('Jogador'), 'nome'),
      ...lista.map(o => el('th', { scope: 'col', className: 'contra', title: o.nome }, iniciais(o.nome))),
      coluna(t('V-E-D')), coluna(t('Saldo')), coluna(t('Pontos'), 'total'))),
    el('tbody', {}, ...linhas)));
  const legenda = el('ul', { className: 'legenda' }, ...Object.keys(CORES)
    .map(r => el('li', {}, el('i', { className: r }), t(NOMES[r]))));
  return [tabela, legenda, montarIndividual(lista)];
}

function montarIndividual(lista) {
  const pos = Math.max(0, lista.findIndex(j => j.id === visto));
  const j = lista[pos];
  if (!j) return '';
  return el('div', { className: 'individual' },
    el('div', { className: 'fichas' }, ...lista.map(o => el('button', {
      type: 'button', 'aria-label': o.nome, 'aria-pressed': o === j,
      onclick: () => {
        visto = o.id;
        montarFolha();
        document.querySelector('.fichas [aria-pressed=true]').focus();
      },
    }, iniciais(o.nome)))),
    el('div', { className: 'resumo' }, identificar({ ...j, carta: '', deck: j.deck || `${t('Pos.')} ${pos + 1}` }, campanha(j)), el('strong', { title: t('Pontos') }, j.pontos)),
    el('ul', { className: 'jogos-de' }, ...lista.filter(o => o !== j).map(o => {
      const p = placar(liga, j.id, o.id);
      const r = resultado(p);
      return el('li', { className: r }, el('span', {}, el('b', {}, o.nome), t(NOMES[r])), el('strong', {}, p));
    })));
}

function montarTemporada() {
  const { lista, tom } = somarEtapas();
  const maior = lista[0]?.total || 1;
  const linhas = lista.map((g, i) => el('tr', {},
    celula('td', 'lugar', i + 1),
    el('th', { scope: 'row', className: 'nome' }, el('b', {}, g.nome)),
    ...g.etapas.map(v => {
      const c = tom(v);
      const ficha = el('span', { className: 'ganho' }, v ?? '–');
      if (c) Object.assign(ficha.style, { background: c[0], color: c[1] });
      return el('td', {}, ficha);
    }),
    el('td', { className: 'soma' }, el('div', { className: 'medidor' }, el('b', {}, g.total),
      el('span', {}, el('i', { style: `width: ${(g.total / maior) * 100}%` }))))));
  return [el('div', { className: 'rolar' }, el('table', { className: 'etapas' },
    el('thead', {}, el('tr', {}, coluna(t('Pos.'), 'lugar'), coluna(t('Jogador'), 'nome'),
      ...liga.etapas.map((_, i) => el('th', { scope: 'col', className: 'contra', title: `${t('Etapa')} ${i + 1}` }, `${t('E')}${i + 1}`)),
      coluna(t('Total'), 'soma'))),
    el('tbody', {}, ...linhas)))];
}

const MONTAR = { pontos: montarPontos, todos: montarTodos, temporada: montarTemporada };

function montarFolha() {
  const vazia = !LISTA[liga.tipo]().length;
  $('#baixar').disabled = $('#planilha').disabled = vazia;
  $('#folha').replaceChildren(cabecalho(), ...(vazia ? [el('p', {}, t('Esta liga ainda não tem resultados.'))] : MONTAR[liga.tipo]()));
}

function nomeRodada(rodada) {
  const [dia, mes, ano] = (liga.mesas.find(m => m.rodada === rodada && m.data)?.data || '').split('/');
  const data = ano && new Date(ano, mes - 1, dia).toLocaleDateString(local(), { day: '2-digit', month: '2-digit' });
  return [t('Rodada {rodada}', { rodada }), data].filter(Boolean).join(', ');
}

function montarMesas(rodada) {
  const mesas = liga.mesas || [];
  const rodadas = [...new Set(mesas.map(m => m.rodada))].sort((a, b) => b - a);
  const aberta = rodadas.includes(rodada) ? rodada : rodadas[0];
  $('#mesas').hidden = !mesas.length;
  $('#rodada').replaceChildren(...rodadas.map(r => new Option(nomeRodada(r), r)));
  $('#rodada').value = aberta;
  $('#lista-mesas').replaceChildren(...mesas.filter(m => m.rodada === aberta).map(({ mesa, nomes, vencedor }) => (
    el('div', { className: 'mesa' },
      el('h3', {}, t('Mesa {mesa}', { mesa }), el('small', {}, vencedor ? (nomes.includes(vencedor) ? '' : t('Empate')) : t('A jogar'))),
      el('ul', {}, ...nomes.map(nome => (nome === vencedor
        ? el('li', { className: 'venceu', title: t('Vitória de {nome}', { nome }) }, `${nome} · ${t('Vitória')}`)
        : el('li', {}, nome))))))));
}

$('#rodada').addEventListener('change', e => montarMesas(Number(e.target.value)));

async function atualizar() {
  if (!liga?.planilha || document.hidden) return;
  const antes = liga;
  try {
    const nova = await lerPlanilha(antes);
    if (liga !== antes) return;
    avisar();
    if (JSON.stringify(nova) === JSON.stringify(antes)) return;
    const vendo = Number($('#rodada').value);
    liga = nova;
    montarFolha();
    // rodada nova abre sozinha; fora isso, fica na que a pessoa escolheu
    montarMesas(nova.rodada === antes.rodada ? vendo : nova.rodada);
    completarArtes();
  } catch {
    if (liga === antes) avisar(t('Não consegui ler os resultados agora. A tabela pode estar desatualizada.'));
  }
}

setInterval(atualizar, 60000);
document.addEventListener('visibilitychange', atualizar);

// só aceita torneio de usuário; os de organização, em outro subdomínio, não abrem dentro da página
function moduloChallonge(link) {
  const { hostname, pathname } = new URL(link);
  const partes = pathname.split('/').filter(Boolean);
  if (partes.length > 1 && /^[a-z]{2}(_[A-Z]{2})?$/.test(partes[0])) partes.shift();
  return /^(www\.)?challonge\.com$/.test(hostname) ? `https://challonge.com/${partes[0]}/module?scale_to_fit=1&show_standings=1` : '';
}

function mostrarChave(i) {
  const { challonge } = liga.chaves[i];
  const modulo = moduloChallonge(challonge);
  $('#challonge').href = challonge;
  $('#chaves iframe').hidden = !modulo;
  if (modulo) $('#chaves iframe').src = modulo;
}

function montarChaves() {
  const chaves = liga.chaves || [];
  $('#chaves').hidden = !chaves.length;
  $('#torneio').hidden = chaves.length < 2;
  $('#torneio').replaceChildren(...chaves.map((x, i) => new Option(x.nome, i)));
  if (chaves.length) mostrarChave(0);
}

$('#torneio').addEventListener('change', e => mostrarChave(e.target.value));

function abrir(nova) {
  liga = nova;
  visto = '';
  avisar();
  const real = liga.id !== '';
  $('#tipos').hidden = $('#nota').hidden = real;
  for (const b of $('#tipos').children) b.setAttribute('aria-pressed', b.dataset.tipo === liga.tipo);
  $('#ligas').replaceChildren(...dados.ligas.map(l => new Option(l.nome, l.id)));
  $('#ligas').value = liga.id;
  $('#escolha-liga').hidden = dados.ligas.length < 2;
  $('#info').hidden = !/^https?:\/\//.test(liga.link);
  $('#info a').href = liga.link;
  $('#tirar-logo').hidden = !localStorage.getItem('logo');
  $('#folha').hidden = false;
  $('#planilha').hidden = Boolean(liga.planilha);
  montarFolha();
  montarMesas();
  montarChaves();
  completarArtes();
  atualizar();
}

for (const b of $('#tipos').children) b.addEventListener('click', () => abrir(exemplo(b.dataset.tipo)));

$('#ligas').addEventListener('change', e => {
  history.replaceState(null, '', `?id=${e.target.value}`);
  abrir(preparar(dados.ligas.find(l => l.id === e.target.value)));
});

// imagem para postar, 1080 × 1350

function escrever(ctx, texto, x, y, larg, tam, { peso = 400, largura = '', cor, lado = 'left' } = {}) {
  let frase = String(texto);
  const min = tam * 0.65;
  const fonte = () => { ctx.font = `${peso} ${largura} ${tam}px ${peso >= 700 ? 'Titulo' : 'Texto'}, sans-serif`; };
  fonte();
  while (ctx.measureText(frase).width > larg && tam > min) {
    tam -= 1;
    fonte();
  }
  if (ctx.measureText(frase).width > larg) {
    while (frase.length > 1 && ctx.measureText(`${frase}…`).width > larg) frase = frase.slice(0, -1);
    frase = `${frase.trimEnd()}…`;
  }
  if (cor) ctx.fillStyle = cor;
  ctx.textAlign = lado;
  ctx.fillText(frase, x, y);
  return ctx.measureText(frase).width;
}

const FORTE = { peso: 800 };
const NOME = { peso: 700, largura: 'semi-condensed' };

// logo clara em fundo claro, ou escura em fundo escuro, ganha uma placa de contraste
function precisaPlaca(img, escuro) {
  const c = el('canvas', { width: 40, height: 40 });
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, 40, 40);
  const { data } = ctx.getImageData(0, 0, 40, 40);
  let soma = 0;
  let peso = 0;
  for (let i = 0; i < data.length; i += 4) {
    soma += (data[i] * 0.21 + data[i + 1] * 0.72 + data[i + 2] * 0.07) * data[i + 3];
    peso += data[i + 3];
  }
  const media = peso ? soma / peso : 128;
  return escuro ? media < 90 : media > 205;
}

// devolve a largura que sobra para o texto do rodapé
function desenharLogo(ctx, W, H, escuro) {
  const logo = imagem(localStorage.getItem('logo'), () => {});
  if (!logo) return W - 120;
  const e = Math.min(260 / logo.naturalWidth, 72 / logo.naturalHeight);
  const [w, h] = [logo.naturalWidth * e, logo.naturalHeight * e];
  const y = H - 68 - h / 2;
  const folga = precisaPlaca(logo, escuro) ? 12 : 0;
  const x = W - 60 - w - folga;
  if (folga) {
    ctx.fillStyle = escuro ? '#ffffff' : '#0e1116';
    ctx.beginPath();
    ctx.roundRect(x - folga, y - folga, w + folga * 2, h + folga * 2, 6);
    ctx.fill();
  }
  ctx.drawImage(logo, x, y, w, h);
  return x - folga - 84;
}

function risco(ctx, y, cor, alt = 1) {
  ctx.fillStyle = cor;
  ctx.fillRect(60, y, 960, alt);
}

function posterPontos(ctx, W, H) {
  const [lider, ...resto] = classificar(liga);
  const outros = resto.slice(0, 11);
  const [claro, apoio, ouro] = ['#ffffff', '#b4becc', '#ffc94a'];
  ctx.fillStyle = '#0e1116';
  ctx.fillRect(0, 0, W, H);
  const img = imagem(arteDe(lider), () => {});
  const topo = img ? 470 : 110;
  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, topo - 110);
    ctx.lineTo(0, topo);
    ctx.clip();
    ctx.drawImage(img, ...enquadrar(img, liga.jogo, W, topo));
    ctx.restore();
  }
  const base = topo + 100;
  escrever(ctx, 1, 60, base, 90, 130, { ...FORTE, cor: ouro });
  const larg = escrever(ctx, lider.pontos, W - 60, base, 240, 116, { ...FORTE, cor: ouro, lado: 'right' });
  escrever(ctx, lider.nome, 164, base - 42, W - 244 - larg, 62, { ...NOME, peso: 800, cor: claro });
  escrever(ctx, [lider.deck, campanha(lider)].filter(Boolean).join(', '), 164, base, W - 244 - larg, 28, { cor: apoio });

  const inicio = base + 26;
  const alt = Math.min(88, (H - 150 - inicio) / outros.length);
  const tam = Math.min(36, alt * 0.48);
  outros.forEach((j, i) => {
    const y = inicio + i * alt;
    const linha = y + alt / 2 + tam * 0.35;
    escrever(ctx, i + 2, 60, linha, 60, tam * 1.05, { ...FORTE, cor: apoio });
    const n = escrever(ctx, j.nome, 128, linha, 420, tam, { ...NOME, cor: claro });
    escrever(ctx, j.deck, 146 + n, linha, 640 - n, tam * 0.68, { cor: apoio });
    escrever(ctx, campanha(j), 924, linha, 130, tam * 0.7, { cor: apoio, lado: 'right' });
    escrever(ctx, j.pontos, W - 60, linha, 90, tam * 1.16, { ...FORTE, cor: claro, lado: 'right' });
    risco(ctx, y + alt - 1, '#323a47');
  });
  const livre = desenharLogo(ctx, W, H, true);
  escrever(ctx, liga.nome, 60, H - 78, livre, 36, { ...FORTE, largura: 'semi-expanded', cor: claro });
  escrever(ctx, detalhe(), 60, H - 44, livre, 22, { cor: apoio });
}

function folhaClara(ctx, W, H) {
  ctx.fillStyle = '#f4f6f9';
  ctx.fillRect(0, 0, W, H);
  escrever(ctx, liga.nome, 60, 124, 960, 72, { ...FORTE, largura: 'semi-expanded', cor: '#0e1116' });
  escrever(ctx, detalhe(), 60, 172, 960, 27, { cor: '#566070' });
  return desenharLogo(ctx, W, H, false);
}

function posterTodos(ctx, W, H) {
  const lista = confrontos();
  const livre = folhaClara(ctx, W, H);
  const n = lista.length;
  const x0 = 330;
  const lado = (W - 60 - 90 - x0) / n;
  const topo = 270;
  const alt = Math.min(112, (H - 170 - topo) / n);
  const cinza = '#566070';
  lista.forEach((o, i) => escrever(ctx, iniciais(o.nome), x0 + lado * (i + 0.5), topo - 16, lado, 22, { peso: 600, cor: cinza, lado: 'center' }));
  escrever(ctx, t('Pontos'), W - 60, topo - 16, 90, 20, { peso: 600, cor: cinza, lado: 'right' });
  lista.forEach((j, i) => {
    const y = topo + i * alt;
    const meio = y + alt / 2;
    escrever(ctx, i + 1, 60, meio + 11, 40, 32, { ...FORTE, cor: i ? '#0e1116' : '#1f4fe0' });
    escrever(ctx, j.nome, 108, meio - 1, x0 - 122, 27, { ...NOME, cor: '#0e1116' });
    escrever(ctx, [j.deck, campanha(j)].filter(Boolean).join(', '), 108, meio + 24, x0 - 122, 19, { largura: 'semi-condensed', cor: cinza });
    lista.forEach((o, k) => {
      const p = o.id !== j.id && placar(liga, j.id, o.id);
      const [fundo, cor, peso] = CORES[resultado(p)];
      ctx.fillStyle = o.id === j.id ? '#0e1116' : fundo;
      ctx.fillRect(x0 + lado * k, y, lado - 2, alt - 2);
      if (p) escrever(ctx, p, x0 + lado * (k + 0.5), meio + 9, lado - 8, 26, { peso, cor, lado: 'center' });
    });
    escrever(ctx, j.pontos, W - 60, meio + 13, 80, 38, { ...FORTE, cor: '#0e1116', lado: 'right' });
  });
  escrever(ctx, t('Placar do jogador da linha contra o da coluna.'), 60, H - 60, livre, 21, { cor: cinza });
}

function posterTemporada(ctx, W, H) {
  const { lista, tom } = somarEtapas();
  const visiveis = lista.slice(0, 16);
  const n = liga.etapas.length;
  folhaClara(ctx, W, H);
  const x0 = 400;
  const lado = Math.min(110, (W - 60 - 100 - x0) / n);
  const inicio = W - 160 - lado * n;
  const topo = 262;
  const alt = Math.min(112, (H - 150 - topo) / visiveis.length);
  const cinza = '#566070';
  liga.etapas.forEach((_, i) => escrever(ctx, `${t('E')}${i + 1}`, inicio + lado * (i + 0.5), topo - 16, lado, 22, { peso: 600, cor: cinza, lado: 'center' }));
  escrever(ctx, t('Total'), W - 60, topo - 16, 90, 22, { peso: 600, cor: cinza, lado: 'right' });
  visiveis.forEach((g, i) => {
    const y = topo + i * alt;
    const meio = y + alt / 2;
    escrever(ctx, i + 1, 60, meio + 11, 50, 32, { ...FORTE, cor: i ? '#0e1116' : '#1f4fe0' });
    escrever(ctx, g.nome, 118, meio + 11, inicio - 134, 32, { ...NOME, cor: '#0e1116' });
    g.etapas.forEach((v, k) => {
      const c = tom(v);
      if (c) {
        ctx.fillStyle = c[0];
        ctx.fillRect(inicio + lado * k + 4, y + 5, lado - 8, alt - 11);
      }
      escrever(ctx, v ?? '–', inicio + lado * (k + 0.5), meio + 9, lado - 8, 26, { peso: 700, cor: c ? c[1] : cinza, lado: 'center' });
    });
    escrever(ctx, g.total, W - 60, meio + 14, 90, 40, { ...FORTE, cor: '#0e1116', lado: 'right' });
    risco(ctx, y + alt - 1, '#d5dbe3');
  });
}

function cartaoMesa(ctx, { mesa, nomes, vencedor }, x, y, w, h, tam) {
  const [claro, apoio, ouro] = ['#ffffff', '#b4becc', '#ffc94a'];
  const [jogar, vitoria, empate] = liga.regras;
  const cabeca = Math.min(58, h * 0.3);
  const campeao = liga.jogadores.find(j => j.nome === vencedor);
  const img = campeao && imagem(arteDe(campeao), () => {});
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.clip();
  ctx.fillStyle = '#171c25';
  ctx.fillRect(x, y, w, h);
  if (img) {
    const [ix, iy, iw, ih] = enquadrar(img, liga.jogo, w, h);
    ctx.drawImage(img, x + ix, y + iy, iw, ih);
    const sombra = ctx.createLinearGradient(x, 0, x + w, 0);
    sombra.addColorStop(0, 'rgb(14 17 22 / .92)');
    sombra.addColorStop(1, 'rgb(14 17 22 / .74)');
    ctx.fillStyle = sombra;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
  const estado = vencedor ? (campeao ? '' : t('Empate')) : t('A jogar');
  escrever(ctx, t('Mesa {mesa}', { mesa }), x + 24, y + cabeca * 0.72, w / 2, Math.min(26, cabeca * 0.5), { ...NOME, cor: apoio });
  if (estado) escrever(ctx, estado, x + w - 24, y + cabeca * 0.72, w / 2 - 40, Math.min(24, cabeca * 0.48), { cor: apoio, lado: 'right' });
  const alt = (h - cabeca - 10) / Math.max(nomes.length, 3);
  nomes.forEach((nome, i) => {
    const linha = y + cabeca + alt * (i + 0.5) + tam * 0.35;
    const venceu = nome === vencedor;
    escrever(ctx, nome, x + 24, linha, w - 130, tam, { ...NOME, peso: venceu ? 800 : 600, cor: venceu ? ouro : claro });
    if (!vencedor) return;
    const pontos = jogar + (venceu ? vitoria : vencedor === 'Empate' ? empate : 0);
    escrever(ctx, `+${pontos.toLocaleString(local())}`, x + w - 24, linha, 90, tam * 1.05, { ...FORTE, cor: venceu ? ouro : claro, lado: 'right' });
  });
}

function posterRodada(ctx, W, H, rodada) {
  const mesas = liga.mesas.filter(m => m.rodada === rodada);
  const jogadas = mesas.filter(m => m.vencedor).length;
  const [claro, apoio, ouro] = ['#ffffff', '#b4becc', '#ffc94a'];
  ctx.fillStyle = '#0e1116';
  ctx.fillRect(0, 0, W, H);
  escrever(ctx, nomeRodada(rodada), 60, 132, 960, 84, { ...FORTE, largura: 'semi-expanded', cor: claro });
  escrever(ctx, [liga.nome, liga.formato].filter(Boolean).join(', '), 60, 182, 960, 30, { cor: apoio });

  const topo = 222;
  const fim = H - 130;
  const colunas = mesas.length > 6 ? 3 : mesas.length > (jogadas ? 1 : 3) ? 2 : 1;
  const linhas = Math.ceil(mesas.length / colunas);
  const espaco = jogadas ? (fim - topo) * 0.62 : fim - topo;
  const h = Math.min(jogadas ? 264 : 420, espaco / linhas - 20);
  const tam = Math.min(48, (h - Math.min(58, h * 0.3) - 10) / 4 * 0.74);
  mesas.forEach((m, i) => {
    const linha = Math.floor(i / colunas);
    // a última linha ocupa a largura toda
    const nela = Math.min(colunas, mesas.length - linha * colunas);
    const w = (960 - 20 * (nela - 1)) / nela;
    cartaoMesa(ctx, m, 60 + (i % colunas) * (w + 20), topo + linha * (h + 20), w, h, tam);
  });

  if (jogadas) {
    const inicio = topo + linhas * (h + 20) + 52;
    const titulo = jogadas < mesas.length ? 'Classificação parcial' : 'Classificação após a rodada {rodada}';
    escrever(ctx, t(titulo, { rodada }), 60, inicio, 960, 34, { ...FORTE, cor: claro });
    const lista = classificar({ jogadores: apurar(liga, rodada) }).filter(j => j.eventos);
    const cabem = Math.floor((fim - inicio - 20) / 42);
    const lados = lista.length > cabem ? 2 : 1;
    const porLado = Math.min(cabem, Math.ceil(lista.length / lados));
    const alt = Math.min(62, (fim - inicio - 20) / porLado);
    const larg = lados === 2 ? 460 : 960;
    const letra = Math.min(32, alt * 0.56);
    lista.slice(0, porLado * lados).forEach((j, i) => {
      const x = 60 + Math.floor(i / porLado) * 500;
      const y = inicio + 20 + (i % porLado) * alt;
      const linha = y + alt / 2 + letra * 0.35;
      escrever(ctx, i + 1, x, linha, 50, letra * 1.05, { ...FORTE, cor: i ? apoio : ouro });
      escrever(ctx, j.nome, x + 58, linha, larg - 230, letra, { ...NOME, cor: claro });
      escrever(ctx, campanha(j), x + larg - 84, linha, 80, letra * 0.72, { cor: apoio, lado: 'right' });
      escrever(ctx, j.pontos.toLocaleString(local()), x + larg, linha, 74, letra * 1.12, { ...FORTE, cor: i ? claro : ouro, lado: 'right' });
      ctx.fillStyle = '#323a47';
      ctx.fillRect(x, y + alt - 1, larg, 1);
    });
  }
  desenharLogo(ctx, W, H, true);
}

const POSTER = { pontos: posterPontos, todos: posterTodos, temporada: posterTemporada };

// planilha

const COLUNAS = [
  ['id', 'ID', 11], ['nome', 'Jogador', 26], ['deck', 'Deck', 26], ['carta', 'Carta', 26], ['v', 'Vitórias', 10], ['e', 'Empates', 10],
  ['d', 'Derrotas', 10], ['extra', 'Extra', 10], ['desempate', 'Desempate', 12],
];

const PLANILHA = {
  pontos() {
    const [v, e, d] = liga.pontos;
    return [
      [...COLUNAS.map(c => t(c[1])), t('Pontos')],
      ...classificar(liga).map((j, i) => [...COLUNAS.map(([k]) => j[k]), {
        formula: `E${i + 2}*${v}+F${i + 2}*${e}+G${i + 2}*${d}+H${i + 2}`, valor: j.pontos,
      }]),
    ];
  },
  todos() {
    const lista = confrontos();
    const dados = COLUNAS.slice(0, 4);
    return [
      [...dados.map(c => t(c[1])), ...lista.map(j => j.nome)],
      ...lista.map(j => [...dados.map(([k]) => j[k]), ...lista.map(o => (
        o === j ? '' : { placar: placar(liga, j.id, o.id).replace('–', '-') }))]),
    ];
  },
  temporada() {
    const fim = letra(liga.etapas.length);
    return [
      [t('Jogador'), ...liga.etapas.map((_, i) => `${t('E')}${i + 1}`), t('Total')],
      ...somarEtapas().lista.map((g, i) => [g.nome, ...g.etapas, { formula: `SUM(B${i + 2}:${fim}${i + 2})`, valor: g.total }]),
    ];
  },
};

const nomeArquivo = () => semAcento(liga.nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'liga';

function salvarArquivo(blob, extensao, nome = nomeArquivo()) {
  const a = el('a', { href: URL.createObjectURL(blob), download: `${nome}.${extensao}` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

$('#planilha').addEventListener('click', () => {
  const linhas = PLANILHA[liga.tipo]();
  const larguras = linhas[0].map((_, i) => (liga.tipo === 'temporada' ? (i ? 10 : 26) : COLUNAS[i]?.[2] ?? 12));
  salvarArquivo(gravar(liga.nome, linhas, larguras), 'xlsx');
});

// png

function esperarArte(url) {
  return new Promise(ok => {
    if (!url || imagem(url, ok)) ok();
  });
}

async function exportar(desenhar, jogadores, nome) {
  await Promise.all(['400 20px Texto', '600 20px Texto', '700 20px Titulo', '800 20px Titulo'].map(f => document.fonts.load(f, 'Aãő')));
  await esperarArte(localStorage.getItem('logo'));
  await Promise.all(jogadores.map(j => esperarArte(arteDe(j))));
  const canvas = el('canvas', { width: 1080, height: 1350 });
  desenhar(canvas.getContext('2d'), 1080, 1350);
  canvas.toBlob(blob => {
    salvarArquivo(blob, 'png', nome);
    avisar(t('Imagem exportada: 1080 × 1350.'));
  });
}

$('#baixar').addEventListener('click', () => {
  exportar(POSTER[liga.tipo], liga.tipo === 'pontos' ? classificar(liga).slice(0, 1) : []);
});

$('#baixar-rodada').addEventListener('click', () => {
  const rodada = Number($('#rodada').value);
  const vencedores = liga.mesas.filter(m => m.rodada === rodada).map(m => m.vencedor);
  exportar((ctx, W, H) => posterRodada(ctx, W, H, rodada), liga.jogadores.filter(j => vencedores.includes(j.nome)),
    `${nomeArquivo()}-rodada-${rodada}`);
});

$('#logo').addEventListener('change', async e => {
  const [arquivo] = e.target.files;
  e.target.value = '';
  if (!arquivo) return;
  try {
    const img = await createImageBitmap(arquivo);
    const k = Math.min(1, 500 / Math.max(img.width, img.height));
    const c = el('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    localStorage.setItem('logo', c.toDataURL());
    abrir(liga);
  } catch {
    avisar(t('Não consegui abrir essa imagem. Use PNG, JPG ou WebP.'));
  }
});

$('#tirar-logo').addEventListener('click', () => {
  localStorage.removeItem('logo');
  abrir(liga);
});

document.addEventListener('idioma', () => {
  if (liga) abrir(liga.id ? liga : exemplo(liga.tipo));
});

try {
  dados = await carregar();
  const pedida = new URLSearchParams(location.search).get('id');
  const recentes = dados.ligas.toSorted((a, b) => b.inicio.localeCompare(a.inicio));
  const primeira = recentes.find(l => l.id === pedida) || ligasAtivas({ ligas: recentes })[0] || recentes[0];
  abrir(primeira ? preparar(primeira) : exemplo());
} catch {
  avisar(t('Não consegui abrir as ligas. Recarregue a página.'));
}
