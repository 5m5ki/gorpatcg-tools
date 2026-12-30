import { imagem } from './painel.js';
import { JOGOS } from './cartas.js';
import { t, registrar } from './idioma.js';

registrar({
  en: {
    'Tabelas · Cimitarra Astral': 'Tables · Cimitarra Astral',
    'Exportar PNG': 'Export PNG',
    'Tipo de tabela': 'Table type',
    Pontos: 'Points',
    'Todos contra todos': 'Round robin',
    Temporada: 'Season',
    Jogo: 'Game',
    Título: 'Title',
    Detalhe: 'Details',
    'Formato, rodada, local': 'Format, round, venue',
    Classificam: 'Players advancing',
    'Pontos por colocação': 'Points per placement',
    'O último valor vale para as colocações seguintes.': 'The last value applies to every placement after it.',
    'Enviar logo da loja': 'Upload store logo',
    'Remover logo': 'Remove logo',
    'Logo da loja': 'Store logo',
    'Colar jogadores': 'Paste players',
    'Substituir jogadores': 'Replace players',
    'Começar do zero': 'Start over',
    'Uma linha por jogador: nome; deck; V-E-D; carta': 'One line per player: name; deck; W-D-L; card',
    'Uma linha por jogador: nome; deck; carta': 'One line per player: name; deck; card',
    'Sem título': 'Untitled',
    'Pos.': 'Rank',
    Jogador: 'Player',
    Vitórias: 'Wins',
    Empates: 'Draws',
    Derrotas: 'Losses',
    Desempate: 'Tiebreaker',
    Saldo: 'Diff.',
    'V-E-D': 'W-D-L',
    Etapa: 'Event',
    Vitória: 'Win',
    Empate: 'Draw',
    Derrota: 'Loss',
    'A jogar': 'Not played',
    Nome: 'Name',
    'Carta da arte': 'Card for the art',
    'Força dos oponentes, saldo': 'Opponent win rate, game diff.',
    'Placar contra': 'Score against',
    'Remover jogador': 'Remove player',
    'Remover etapa': 'Remove event',
    'na ordem de chegada': 'in finishing order',
    'Um nome por linha, do primeiro ao último': 'One name per line, first to last',
    'Adicionar jogador': 'Add player',
    'Adicionar etapa': 'Add event',
    'Placar do jogador da linha contra o da coluna.': 'Score of the row player against the column player.',
    'Sem espaço para salvar neste navegador. Exporte a imagem antes de sair.': 'No space to save in this browser. Export the image before you leave.',
    'Cartas não encontradas. Confira o nome:': 'Cards not found. Check the name:',
    'Cole pelo menos duas linhas, uma por jogador.': 'Paste at least two lines, one per player.',
    'Apagar os dados desta tabela?': 'Clear the data in this table?',
    'Adicione jogadores antes de exportar.': 'Add players before exporting.',
    'Imagem exportada: 1080 × 1350.': 'Image exported: 1080 × 1350.',
    'Não consegui abrir essa imagem. Use PNG, JPG ou WebP.': 'Could not open that image. Use PNG, JPG or WebP.',
    'Liga de exemplo': 'Sample league',
    'depois de 7 rodadas': 'after 7 rounds',
    'Campeão 10, vice 7, semifinal 5, quartas 3': 'Winner 10, runner-up 7, semifinal 5, quarterfinal 3',
  },
});

const CHAVE = 'tabelas';
const FONTE = 'Archivo, "Helvetica Neue", Arial, sans-serif';
const PLACARES = ['2–0', '2–1', '1–0', '1–1', '0–0', '0–1', '1–2', '0–2'];
const TONS = [['#1f4fe0', '#ffffff'], ['#8fb0ff', '#0b1f5c'], ['#cfe0ff', '#0b2c8a'], ['#e6ecf6', '#3a4454']];
const CORES = {
  vitoria: ['#cfe0ff', '#0b2c8a', 800],
  empate: ['#e3e7ed', '#3a4454', 500],
  derrota: ['#ffffff', '#566070', 500],
  aberto: ['#ebeff5', '#566070', 500],
};
const NOMES = { vitoria: 'Vitória', empate: 'Empate', derrota: 'Derrota', aberto: 'A jogar' };
const EXEMPLO = ['Ana Prado', 'Caio Menezes', 'Lívia Torres', 'Rafael Nunes', 'Júlia Sá', 'Otávio Reis', 'Bia Camargo', 'Téo Vasques'];
const LIMITE = { pontos: 64, todos: 12, temporada: 12 };

const $ = s => document.querySelector(s);
const chaveNome = nome => nome.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const inteiro = v => Math.max(0, parseInt(v, 10) || 0);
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

// dados

const pessoa = (id, dados = {}) => ({ id, nome: '', deck: '', carta: '', arte: '', v: 0, e: 0, d: 0, desempate: '', ...dados });

function novo() {
  return {
    tipo: 'pontos', jogo: 'magic', exemplo: false, prox: 1,
    pontos: { titulo: '', detalhe: '', corte: 8, lista: [] },
    todos: { titulo: '', detalhe: '', lista: [], placares: {} },
    temporada: { titulo: '', detalhe: '', premios: '10, 7, 5, 5, 3, 3, 3, 3, 1', etapas: [''] },
  };
}

function exemplo(jogo = 'magic') {
  const e = novo();
  const { decks } = JOGOS[jogo].exemplo;
  const formato = t(JOGOS[jogo].exemplo.formato);
  const campanhas = [
    [6, 0, 1, '51,2'], [5, 1, 1, '54,4'], [4, 1, 2, '52,9'], [4, 0, 3, '49,7'],
    [3, 1, 3, '50,3'], [2, 1, 4, '51,8'], [1, 1, 5, '48,6'], [0, 1, 6, '46,1'],
  ];
  const placares = [
    '2–1 2–1 2–0 2–1 1–2 2–1 2–0', '2–0 1–2 2–1 2–1 2–0 2–1', '2–1 1–1 2–0 2–1 2–0',
    '2–1 0–2 2–1 2–0', '2–1 2–0 1–2', '2–1 1–1', '2–0',
  ];
  const gente = () => EXEMPLO.map((nome, i) => pessoa(e.prox++, { nome, deck: decks[i][0], carta: decks[i][1] }));
  Object.assign(e, { jogo, exemplo: true });
  Object.assign(e.pontos, { titulo: t('Liga de exemplo'), detalhe: `${formato}, ${t('depois de 7 rodadas')}`, corte: 4, lista: gente() });
  e.pontos.lista.forEach((j, i) => {
    [j.v, j.e, j.d, j.desempate] = campanhas[i];
  });
  Object.assign(e.todos, { titulo: t('Todos contra todos'), detalhe: formato, lista: gente() });
  const ids = e.todos.lista.map(j => j.id);
  placares.forEach((linha, a) => linha.split(' ').forEach((p, k) => {
    e.todos.placares[`${ids[a]}-${ids[a + 1 + k]}`] = p;
  }));
  const etapas = ['10234567', '02143756', '21054367', '01326475', '30412567'];
  Object.assign(e.temporada, {
    titulo: t('Temporada'), detalhe: t('Campeão 10, vice 7, semifinal 5, quartas 3'),
    etapas: etapas.map(o => [...o].map(i => EXEMPLO[i]).join('\n')),
  });
  return e;
}

function lerSalvo() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE));
    return s && { ...novo(), ...s };
  } catch {
    return null;
  }
}

let est = lerSalvo() || exemplo();
let visto = 0;
let salvar = 0;

const atual = () => est[est.tipo];

function avisar(texto = '') {
  $('#aviso').textContent = texto;
}

function mudou() {
  montarFolha();
  clearTimeout(salvar);
  salvar = setTimeout(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(est));
    } catch {
      avisar(t('Sem espaço para salvar neste navegador. Exporte a imagem antes de sair.'));
    }
  }, 300);
}

// contas

const numero = v => parseFloat(String(v).replace(',', '.')) || 0;

function classificar() {
  return est.pontos.lista
    .filter(j => j.nome)
    .map(j => ({ ...j, pontos: j.v * 3 + j.e }))
    .sort((a, b) => b.pontos - a.pontos || numero(b.desempate) - numero(a.desempate) || b.v - a.v);
}

function placar(a, b) {
  const { placares } = est.todos;
  const p = placares[`${a}-${b}`];
  if (p) return p;
  const inverso = placares[`${b}-${a}`];
  return inverso ? inverso.split('–').reverse().join('–') : '';
}

function resultado(p) {
  if (!p) return 'aberto';
  const [a, b] = p.split('–').map(Number);
  return a > b ? 'vitoria' : a < b ? 'derrota' : 'empate';
}

function confrontos() {
  const gente = est.todos.lista.filter(j => j.nome);
  return gente.map(j => {
    const linha = { ...j, v: 0, e: 0, d: 0, saldo: 0 };
    for (const o of gente) {
      const p = o.id !== j.id && placar(j.id, o.id);
      if (!p) continue;
      const [a, b] = p.split('–').map(Number);
      linha.saldo += a - b;
      linha[{ vitoria: 'v', empate: 'e', derrota: 'd' }[resultado(p)]]++;
    }
    linha.pontos = linha.v * 3 + linha.e;
    return linha;
  }).sort((a, b) => b.pontos - a.pontos || b.saldo - a.saldo || b.v - a.v);
}

function somarEtapas() {
  const premios = est.temporada.premios.split(/[,;\s]+/).filter(Boolean).map(inteiro);
  const gente = new Map();
  est.temporada.etapas.forEach((texto, n) => {
    const nomes = texto.split('\n').map(l => l.trim()).filter(Boolean);
    nomes.forEach((nome, i) => {
      const k = chaveNome(nome);
      if (!gente.has(k)) gente.set(k, { nome, etapas: est.temporada.etapas.map(() => null) });
      const g = gente.get(k);
      g.etapas[n] ??= premios[i] ?? premios.at(-1) ?? 0;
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
  if (!j.arte) return null;
  const caixa = el('span', { className: 'recorte' });
  const img = el('img', { alt: '', crossOrigin: 'anonymous' });
  img.addEventListener('load', () => {
    const [x, y, w, h] = enquadrar(img, est.jogo, caixa.clientWidth || 88, caixa.clientHeight || 48);
    Object.assign(img.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
  });
  img.src = j.arte;
  caixa.append(img);
  return caixa;
}

async function completarArtes() {
  const { jogo } = est;
  const faltam = [...est.pontos.lista, ...est.todos.lista].filter(j => j.carta && !j.arte);
  if (!faltam.length) return;
  const nomes = [...new Set(faltam.map(j => j.carta))];
  try {
    const achadas = await JOGOS[jogo].porNome(nomes);
    if (jogo !== est.jogo) return;
    for (const j of faltam) j.arte = achadas[nomes.indexOf(j.carta)]?.arte || '';
    const erradas = nomes.filter((_, i) => !achadas[i]);
    avisar(erradas.length ? `${t('Cartas não encontradas. Confira o nome:')} ${erradas.join(', ')}` : '');
    mudou();
  } catch (e) {
    avisar(e.message);
  }
}

// folha

const celula = (tag, classe, texto) => el(tag, { className: classe }, texto);
const coluna = (texto, classe = '') => el('th', { scope: 'col', className: classe }, texto);

function identificar(j, rec) {
  const deck = [j.deck, rec && el('span', { className: 'campanha' }, j.deck ? `, ${rec}` : rec)].filter(Boolean);
  return el('div', { className: 'pessoa' }, recorte(j), el('span', {}, el('b', {}, j.nome), el('small', {}, ...deck)));
}

function cabecalho() {
  const { titulo, detalhe } = atual();
  const logo = localStorage.getItem('logo');
  return el('div', { className: 'titulo' }, el('h2', {}, titulo || t('Sem título')), el('p', {}, detalhe),
    logo && el('img', {
      className: 'logo', alt: t('Logo da loja'), src: logo,
      onload: e => e.target.classList.toggle('contraste', precisaPlaca(e.target, false)),
    }));
}

function montarPontos() {
  const lista = classificar();
  const comDesempate = lista.some(j => j.desempate);
  const linhas = lista.map((j, i) => {
    const corte = inteiro(est.pontos.corte);
    return el('tr', { className: [i < corte && 'dentro', i === corte - 1 && i < lista.length - 1 && 'corte'].filter(Boolean).join(' ') },
      celula('td', 'lugar', i + 1),
      el('th', { scope: 'row', className: 'nome' }, identificar(j, campanha(j))),
      celula('td', 'so-largo', j.v), celula('td', 'so-largo', j.e), celula('td', 'so-largo', j.d),
      comDesempate ? celula('td', 'so-largo menor', j.desempate) : null,
      celula('td', 'total', j.pontos));
  });
  return [el('table', { className: 'pontos' },
    el('thead', {}, el('tr', {},
      coluna(t('Pos.'), 'lugar'), coluna(t('Jogador'), 'nome'),
      coluna(t('Vitórias'), 'so-largo'), coluna(t('Empates'), 'so-largo'), coluna(t('Derrotas'), 'so-largo'),
      comDesempate ? coluna(t('Desempate'), 'so-largo') : null, coluna(t('Pontos'), 'total'))),
    el('tbody', {}, ...linhas))];
}

function montarTodos() {
  const lista = confrontos();
  const linhas = lista.map((j, i) => el('tr', {},
    celula('td', 'lugar', i + 1),
    el('th', { scope: 'row', className: 'nome' }, identificar({ ...j, arte: '' })),
    ...lista.map(o => {
      if (o.id === j.id) return celula('td', 'jogo diagonal', '');
      const p = placar(j.id, o.id);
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
    el('div', { className: 'resumo' }, identificar({ ...j, deck: j.deck || `${t('Pos.')} ${pos + 1}` }, campanha(j)), el('strong', { title: t('Pontos') }, j.pontos)),
    el('ul', { className: 'jogos-de' }, ...lista.filter(o => o !== j).map(o => {
      const p = placar(j.id, o.id);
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
      ...est.temporada.etapas.map((_, i) => el('th', { scope: 'col', className: 'contra', title: `${t('Etapa')} ${i + 1}` }, `${t('E')}${i + 1}`)),
      coluna(t('Total'), 'soma'))),
    el('tbody', {}, ...linhas)))];
}

const MONTAR = { pontos: montarPontos, todos: montarTodos, temporada: montarTemporada };

function montarFolha() {
  $('#folha').replaceChildren(cabecalho(), ...MONTAR[est.tipo]());
}

// editor

function campo(rotulo, j, chave, props = {}) {
  const input = el('input', { value: j[chave], ...props });
  input.addEventListener('input', () => {
    est.exemplo = false;
    j[chave] = props.type === 'number' ? inteiro(input.value) : input.value;
    mudou();
  });
  return el('label', { className: props.type === 'number' ? '' : 'largo' }, rotulo, input);
}

function camposCarta(j) {
  const rotulo = campo(t('Carta da arte'), j, 'carta', { placeholder: JOGOS[est.jogo].dica });
  rotulo.querySelector('input').addEventListener('change', () => {
    j.arte = '';
    mudou();
    completarArtes();
  });
  return rotulo;
}

function camposPlacar(j) {
  const outros = est.todos.lista.filter(o => o !== j && o.nome);
  return el('fieldset', { className: 'placares largo' }, el('legend', {}, t('Placar contra')), ...outros.map(o => {
    const s = el('select', {}, new Option(t('A jogar'), ''), ...PLACARES.map(p => new Option(p, p)));
    s.value = placar(j.id, o.id);
    s.addEventListener('change', () => {
      est.exemplo = false;
      delete est.todos.placares[`${o.id}-${j.id}`];
      est.todos.placares[`${j.id}-${o.id}`] = s.value;
      mudou();
    });
    return el('label', {}, o.nome, s);
  }));
}

function itemJogador(j, i) {
  const quem = el('span', { className: 'quem' });
  const qual = el('span', { className: 'qual' });
  const rotular = () => {
    quem.textContent = j.nome || `${t('Jogador')} ${i + 1}`;
    qual.textContent = est.tipo === 'pontos' ? campanha(j) : j.deck;
  };
  rotular();
  const corpo = el('div', { className: 'campos' });
  const num = { type: 'number', min: 0, inputMode: 'numeric' };
  const montar = () => corpo.replaceChildren(
    campo(t('Nome'), j, 'nome', { maxLength: 50 }),
    campo(t('Deck'), j, 'deck', { maxLength: 50 }),
    camposCarta(j),
    ...(est.tipo === 'pontos'
      ? [
        el('div', { className: 'tres largo' }, campo(t('Vitórias'), j, 'v', num), campo(t('Empates'), j, 'e', num), campo(t('Derrotas'), j, 'd', num)),
        campo(t('Desempate'), j, 'desempate', { maxLength: 8, placeholder: t('Força dos oponentes, saldo') }),
      ]
      : [camposPlacar(j)]),
    el('button', { type: 'button', className: 'largo discreto', onclick: () => remover(i) }, t('Remover jogador')));
  corpo.addEventListener('input', rotular);
  const det = el('details', { className: 'jogador' }, el('summary', {}, el('b', { className: 'lugar' }, i + 1), quem, qual), corpo);
  det.addEventListener('toggle', () => { if (det.open) montar(); });
  return det;
}

function itemEtapa(texto, i) {
  const area = el('textarea', { rows: 5, value: texto, placeholder: t('Um nome por linha, do primeiro ao último') });
  area.addEventListener('input', () => {
    est.exemplo = false;
    est.temporada.etapas[i] = area.value;
    mudou();
  });
  return el('div', { className: 'etapa' }, el('label', {}, `${t('Etapa')} ${i + 1}, ${t('na ordem de chegada')}`, area),
    est.temporada.etapas.length > 1 ? el('button', { type: 'button', className: 'discreto', onclick: () => remover(i) }, `${t('Remover etapa')} ${i + 1}`) : null);
}

const itens = () => (est.tipo === 'temporada' ? est.temporada.etapas : atual().lista);

function remover(i) {
  est.exemplo = false;
  const [fora] = itens().splice(i, 1);
  if (est.tipo === 'todos') {
    for (const k of Object.keys(est.todos.placares)) {
      if (k.split('-').includes(String(fora.id))) delete est.todos.placares[k];
    }
  }
  montarItens();
  mudou();
}

function montarItens() {
  $('#itens').replaceChildren(...itens().map(est.tipo === 'temporada' ? itemEtapa : itemJogador));
  $('#adicionar').textContent = est.tipo === 'temporada' ? t('Adicionar etapa') : t('Adicionar jogador');
  $('#adicionar').disabled = itens().length >= LIMITE[est.tipo];
}

function preencher() {
  for (const aba of abas) {
    const ativa = aba.dataset.tipo === est.tipo;
    aba.setAttribute('aria-selected', ativa);
    aba.tabIndex = ativa ? 0 : -1;
    if (ativa) $('#painel-editor').setAttribute('aria-labelledby', aba.id);
  }
  for (const e of document.querySelectorAll('[data-so]')) e.hidden = !e.dataset.so.split(' ').includes(est.tipo);
  $('#tirar-logo').hidden = !localStorage.getItem('logo');
  $('.jogos').hidden = est.tipo === 'temporada';
  for (const c of document.querySelectorAll('[data-campo]')) c.value = atual()[c.dataset.campo] ?? '';
  for (const r of document.querySelectorAll('[name=jogo]')) r.checked = r.value === est.jogo;
  const pontos = est.tipo === 'pontos';
  $('#formato-colar').textContent = t(pontos ? 'Uma linha por jogador: nome; deck; V-E-D; carta' : 'Uma linha por jogador: nome; deck; carta');
  $('#colar').placeholder = pontos ? 'Ana Prado; Mono Red; 5-1-1; Lightning Bolt' : 'Ana Prado; Mono Red; Lightning Bolt';
  montarItens();
  montarFolha();
}

const abas = [...document.querySelectorAll('[role=tab]')];
function abrir(aba) {
  est.tipo = aba.dataset.tipo;
  avisar();
  preencher();
  mudou();
}
abas.forEach((aba, i) => {
  aba.addEventListener('click', () => abrir(aba));
  aba.addEventListener('keydown', e => {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!passo) return;
    const outra = abas[(i + passo + abas.length) % abas.length];
    abrir(outra);
    outra.focus();
  });
});

for (const c of document.querySelectorAll('[data-campo]')) {
  c.addEventListener('input', () => {
    est.exemplo = false;
    atual()[c.dataset.campo] = c.value;
    mudou();
  });
}

for (const r of document.querySelectorAll('[name=jogo]')) {
  r.addEventListener('change', () => {
    if (est.exemplo) {
      est = { ...exemplo(r.value), tipo: est.tipo };
    } else {
      est.jogo = r.value;
      for (const j of [...est.pontos.lista, ...est.todos.lista]) j.arte = '';
    }
    avisar();
    preencher();
    mudou();
    completarArtes();
  });
}

$('#adicionar').addEventListener('click', () => {
  est.exemplo = false;
  itens().push(est.tipo === 'temporada' ? '' : pessoa(est.prox++));
  montarItens();
  const ultimo = $('#itens').lastElementChild;
  if (ultimo.matches('details')) ultimo.open = true;
  mudou();
  requestAnimationFrame(() => ultimo.querySelector('input, textarea')?.focus());
});

$('#aplicar').addEventListener('click', () => {
  const linhas = $('#colar').value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, LIMITE[est.tipo]);
  if (linhas.length < 2) {
    avisar(t('Cole pelo menos duas linhas, uma por jogador.'));
    return;
  }
  avisar();
  est.exemplo = false;
  atual().lista = linhas.map(l => {
    const partes = l.split(/[;\t]/).map(p => p.trim());
    const [nome, deck = ''] = partes;
    if (est.tipo === 'todos') return pessoa(est.prox++, { nome, deck, carta: partes[2] || '' });
    const [v, e, d] = (partes[2] || '').split(/[-–/]/).map(inteiro);
    return pessoa(est.prox++, { nome, deck, v: v || 0, e: e || 0, d: d || 0, carta: partes[3] || '' });
  });
  if (est.tipo === 'todos') est.todos.placares = {};
  $('#colar').value = '';
  $('.colar').open = false;
  preencher();
  mudou();
  completarArtes();
});

$('#limpar').addEventListener('click', () => {
  if (!confirm(t('Apagar os dados desta tabela?'))) return;
  est.exemplo = false;
  est[est.tipo] = novo()[est.tipo];
  avisar();
  preencher();
  mudou();
});

// imagem para postar, 1080 × 1350

function escrever(ctx, texto, x, y, larg, tam, { peso = 400, largura = '', cor, lado = 'left' } = {}) {
  let frase = String(texto);
  const min = tam * 0.65;
  const fonte = () => { ctx.font = `${peso} ${largura} ${tam}px ${FONTE}`; };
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
  const [lider, ...resto] = classificar();
  const outros = resto.slice(0, 11);
  const [claro, apoio, ouro] = ['#ffffff', '#b4becc', '#ffc94a'];
  ctx.fillStyle = '#0e1116';
  ctx.fillRect(0, 0, W, H);
  const img = imagem(lider.arte, () => {});
  const topo = img ? 470 : 110;
  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, topo - 110);
    ctx.lineTo(0, topo);
    ctx.clip();
    ctx.drawImage(img, ...enquadrar(img, est.jogo, W, topo));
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
  escrever(ctx, est.pontos.titulo, 60, H - 78, livre, 36, { ...FORTE, largura: 'semi-expanded', cor: claro });
  escrever(ctx, est.pontos.detalhe, 60, H - 44, livre, 22, { cor: apoio });
}

function folhaClara(ctx, W, H) {
  const { titulo, detalhe } = atual();
  ctx.fillStyle = '#f4f6f9';
  ctx.fillRect(0, 0, W, H);
  escrever(ctx, titulo, 60, 124, 960, 72, { ...FORTE, largura: 'semi-expanded', cor: '#0e1116' });
  escrever(ctx, detalhe, 60, 172, 960, 27, { cor: '#566070' });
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
      const p = o.id !== j.id && placar(j.id, o.id);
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
  const n = est.temporada.etapas.length;
  folhaClara(ctx, W, H);
  const x0 = 400;
  const lado = Math.min(110, (W - 60 - 100 - x0) / n);
  const inicio = W - 160 - lado * n;
  const topo = 262;
  const alt = Math.min(112, (H - 150 - topo) / visiveis.length);
  const cinza = '#566070';
  est.temporada.etapas.forEach((_, i) => escrever(ctx, `${t('E')}${i + 1}`, inicio + lado * (i + 0.5), topo - 16, lado, 22, { peso: 600, cor: cinza, lado: 'center' }));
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

const POSTER = { pontos: posterPontos, todos: posterTodos, temporada: posterTemporada };

function esperarArte(url) {
  return new Promise(ok => {
    if (!url || imagem(url, ok)) ok();
  });
}

$('#baixar').addEventListener('click', async () => {
  const vazia = { pontos: () => classificar(), todos: () => confrontos(), temporada: () => somarEtapas().lista }[est.tipo]().length === 0;
  if (vazia) {
    avisar(t('Adicione jogadores antes de exportar.'));
    return;
  }
  const { tipo } = est;
  await Promise.all(['400', '600', '700 semi-condensed', '800', '800 semi-expanded'].map(f => document.fonts.load(`${f} 20px Archivo`, 'Aãő')));
  await esperarArte(localStorage.getItem('logo'));
  if (tipo === 'pontos') await esperarArte(classificar()[0].arte);
  const canvas = el('canvas', { width: 1080, height: 1350 });
  POSTER[tipo](canvas.getContext('2d'), 1080, 1350);
  const nome = chaveNome(est[tipo].titulo).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || tipo;
  canvas.toBlob(blob => {
    const a = el('a', { href: URL.createObjectURL(blob), download: `${nome}.png` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    avisar(t('Imagem exportada: 1080 × 1350.'));
  });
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
    avisar();
  } catch {
    avisar(t('Não consegui abrir essa imagem. Use PNG, JPG ou WebP.'));
  }
  preencher();
});

$('#tirar-logo').addEventListener('click', () => {
  localStorage.removeItem('logo');
  preencher();
});

document.addEventListener('idioma', () => {
  if (est.exemplo) {
    const { tipo } = est;
    est = { ...exemplo(est.jogo), tipo };
  }
  preencher();
  completarArtes();
});

preencher();
completarArtes();
