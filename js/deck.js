import { semAcento } from './banco.js';
import { YGO } from './cartas.js';
import { registrar, t } from './idioma.js';

registrar({
  en: {
    'Verificador de deck': 'Deck checker',
    'Confere se um deck de Yu-Gi-Oh! segue as regras do Genesys.': 'Checks whether a Yu-Gi-Oh! deck follows the Genesys rules.',
    'Lista do deck': 'Deck list',
    'Cole aqui o conteúdo do YDK ou a lista de cartas, uma por linha': 'Paste the YDK contents or the card list here, one card per line',
    Verificar: 'Check',
    'Abrir arquivo YDK': 'Open YDK file',
    'Pontos consultados na hora, no YGOPRODeck.': 'Points looked up live on YGOPRODeck.',
    'Lista oficial da Konami': 'Official Konami list',
    'Conferindo o deck…': 'Checking the deck…',
    'Cole a lista ou abra um arquivo YDK.': 'Paste the list or open a YDK file.',
    'O site não consegue abrir o link da LigaYugioh. Abra o deck lá, copie as cartas e cole aqui.':
      'The site cannot open LigaYugioh links. Open the deck there, copy the cards and paste them here.',
    'O banco de cartas não respondeu. Tente de novo.': 'The card database did not respond. Try again.',
    'Deck válido': 'Valid deck',
    'Deck inválido': 'Invalid deck',
    'Deck não verificado': 'Deck not checked',
    '{n} de {limite} pontos': '{n} of {limite} points',
    'Passou {n} pontos do limite': '{n} points over the limit',
    'Main Deck com {n} cartas, e o certo é de 40 a 60': 'Main Deck has {n} cards; it must have 40 to 60',
    '{parte} com {n} cartas, e o máximo é 15': '{parte} has {n} cards; the maximum is 15',
    'Link ou Pêndulo não pode: {cartas}': 'Link and Pendulum are not allowed: {cartas}',
    'Mais de 3 cópias: {cartas}': 'More than 3 copies: {cartas}',
    'Carta não reconhecida. Confira o nome ou use o nome em inglês: {cartas}': 'Card not recognized. Check the name or use the English one: {cartas}',
  },
});

const LIMITE = 100;
const PARTES = { main: 'Main Deck', extra: 'Extra Deck', side: 'Side Deck' };
const DO_EXTRA = /fusion|synchro|xyz|link/;
const $ = s => document.querySelector(s);

// leitura da lista

function lerYdke(link) {
  const lista = [];
  link.trim().slice(7).split('!').slice(0, 3).forEach((trecho, i) => {
    const bytes = Uint8Array.from(atob(trecho), c => c.charCodeAt(0));
    const ids = new Uint32Array(bytes.buffer, 0, bytes.length >> 2);
    for (const id of ids) lista.push({ parte: Object.keys(PARTES)[i], qtd: 1, id });
  });
  return lista;
}

function ler(texto) {
  if (/^\s*ydke:\/\//.test(texto)) return lerYdke(texto);
  const ydk = /^\s*#main/mi.test(texto);
  const lista = [];
  let parte = 'main';
  let solta = 0;
  for (const linha of texto.split(/\r?\n/).map(l => l.trim()).filter(Boolean)) {
    const titulo = linha.match(/^[#!]?(main|extra|side|maybe)(?:\s*(?:deck|board))?\s*:?\s*(?:\(?\d+\)?)?$/i);
    if (titulo) {
      parte = titulo[1].toLowerCase();
      continue;
    }
    if (ydk) {
      if (/^\d+$/.test(linha)) lista.push({ parte, qtd: 1, id: Number(linha) });
      continue;
    }
    // no texto copiado da LigaYugioh, quantidade, nome e preço vêm em linhas separadas
    if (/^(R\$\s*)?[\d.]+,\d{2}$/.test(linha)) continue;
    if (/^\d{1,2}$/.test(linha)) {
      solta = Number(linha);
      continue;
    }
    if (/^(monstros?|monsters?|magias?|spells?|armadilhas?|traps?)\s*:?\s*(\(?\d+\)?)?$/i.test(linha)) continue;
    const [, antes, nome, depois] = linha.match(/^(?:(\d{1,2})\s*x?\s+)?(.+?)(?:\s+x\s*(\d))?$/i);
    lista.push({ parte, qtd: Number(antes || depois || solta || 1), nome });
    solta = 0;
  }
  return lista.filter(c => c.parte !== 'maybe');
}

// busca

async function consultar(campo, valores, extra = {}) {
  const lotes = [];
  for (let i = 0; i < valores.length; i += 40) lotes.push(valores.slice(i, i + 40));
  const paginas = await Promise.all(lotes.map(async lote => {
    const r = await fetch(`${YGO}?${new URLSearchParams({
      [campo]: lote.join(campo === 'id' ? ',' : '|'), misc: 'yes', format: 'genesys', ...extra,
    })}`);
    // nenhuma carta encontrada
    if (r.status === 400) return [];
    if (!r.ok) throw new Error(r.status);
    return (await r.json()).data;
  }));
  return paginas.flat().filter(c => c.misc_info[0].formats?.includes('TCG') && Number.isInteger(c.misc_info[0].genesys_points));
}

// "Mago Negro (Arkana)" é outra arte do Mago Negro
const semArte = nome => nome.replace(/\s*\([^)]*\)$/, '');

async function reconhecer(lista) {
  const achadas = new Map();
  const ids = [...new Set(lista.filter(c => c.id).map(c => c.id))];
  for (const c of await consultar('id', ids)) {
    for (const i of c.card_images) achadas.set(i.id, c);
  }
  const faltam = () => [...new Set(lista.filter(c => c.nome && !achar(c)).map(c => c.nome))];
  const achar = c => achadas.get(c.id ?? semAcento(c.nome));
  for (const [nomear, extra] of [[n => n, {}], [n => n, { language: 'pt' }], [semArte, {}], [semArte, { language: 'pt' }]]) {
    const nomes = faltam();
    const cartas = new Map((await consultar('name', nomes.map(nomear), extra)).map(c => [semAcento(c.name), c]));
    for (const n of nomes) {
      const c = cartas.get(semAcento(nomear(n)));
      if (c) achadas.set(semAcento(n), c);
    }
  }
  return lista.map(c => ({ ...c, carta: achar(c) }));
}

// regras

function conferir(lista) {
  const cartas = new Map();
  const copias = {};
  const tamanho = { main: 0, extra: 0, side: 0 };
  for (const { parte, qtd, id, nome, carta } of lista) {
    const tipo = carta?.frameType || '';
    const onde = parte === 'main' && DO_EXTRA.test(tipo) ? 'extra' : parte;
    const titulo = carta?.name || nome || String(id);
    const chave = `${onde} ${titulo}`;
    const c = cartas.get(chave) || {
      onde, nome: titulo, qtd: 0, pontos: carta?.misc_info[0].genesys_points ?? 0,
      fora: /link|pendulum/.test(tipo), desconhecida: !carta,
    };
    c.qtd += qtd;
    cartas.set(chave, c);
    tamanho[onde] += qtd;
    // nomes diferentes que contam como a mesma carta dividem o limite de 3
    const vale = carta?.misc_info[0].treated_as || titulo;
    copias[vale] = (copias[vale] || 0) + qtd;
  }
  const todas = [...cartas.values()];
  const total = todas.reduce((s, c) => s + c.qtd * c.pontos, 0);
  const nomes = teste => [...new Set(todas.filter(teste).map(c => c.nome))].join(', ');
  const fora = nomes(c => c.fora);
  const demais = Object.keys(copias).filter(n => copias[n] > 3).join(', ');
  const desconhecidas = nomes(c => c.desconhecida);
  const problemas = [
    total > LIMITE && t('Passou {n} pontos do limite', { n: total - LIMITE }),
    fora && t('Link ou Pêndulo não pode: {cartas}', { cartas: fora }),
    demais && t('Mais de 3 cópias: {cartas}', { cartas: demais }),
    (tamanho.main < 40 || tamanho.main > 60) && t('Main Deck com {n} cartas, e o certo é de 40 a 60', { n: tamanho.main }),
    ...['extra', 'side'].map(p => tamanho[p] > 15 && t('{parte} com {n} cartas, e o máximo é 15', { parte: PARTES[p], n: tamanho[p] })),
  ].filter(Boolean);
  return { todas, tamanho, total, problemas, desconhecidas };
}

// tela

function el(tag, classe, ...filhos) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  e.append(...filhos);
  return e;
}

let ultima = null;

function mostrar() {
  if (!ultima) return;
  const { todas, tamanho, total, problemas, desconhecidas } = conferir(ultima);
  const estado = problemas.length ? 'invalido' : desconhecidas ? 'duvida' : 'valido';
  const titulo = { invalido: 'Deck inválido', duvida: 'Deck não verificado', valido: 'Deck válido' }[estado];
  const [antes, depois] = t('{n} de {limite} pontos', { limite: LIMITE }).split('{n}');
  const barra = el('i', '');
  barra.style.width = `${Math.min(100, (total / LIMITE) * 100)}%`;
  const avisos = [...problemas, desconhecidas && t('Carta não reconhecida. Confira o nome ou use o nome em inglês: {cartas}', { cartas: desconhecidas })].filter(Boolean);
  const partes = Object.keys(PARTES).filter(p => tamanho[p]).map(p => (
    el('div', '', el('h3', '', `${PARTES[p]} `, el('small', '', `(${tamanho[p]})`)),
      el('ul', '', ...todas.filter(c => c.onde === p)
        .sort((a, b) => b.fora - a.fora || b.desconhecida - a.desconhecida || b.qtd * b.pontos - a.qtd * a.pontos || a.nome.localeCompare(b.nome))
        .map(c => el('li', c.fora || c.desconhecida ? 'erro' : '', el('span', '', c.qtd), el('span', '', c.nome),
          el('span', 'custo', c.desconhecida ? '?' : c.pontos ? c.qtd * c.pontos : '')))))));
  $('#resultado').className = estado;
  $('#resultado').hidden = false;
  $('#resultado').replaceChildren(
    el('div', 'placar', el('h2', '', t(titulo)), el('p', '', antes, el('b', '', total), depois)),
    el('div', 'medida', barra),
    ...(avisos.length ? [el('ul', 'problemas', ...avisos.map(a => el('li', '', a)))] : []),
    el('div', 'partes', ...partes));
}

const avisar = (texto = '') => { $('#aviso').textContent = texto; };

async function verificar() {
  const texto = $('#lista').value;
  ultima = null;
  $('#resultado').hidden = true;
  if (/^\s*https?:\/\/\S+\s*$/.test(texto)) {
    avisar(t('O site não consegue abrir o link da LigaYugioh. Abra o deck lá, copie as cartas e cole aqui.'));
    return;
  }
  const lista = ler(texto);
  if (!lista.length) {
    avisar(t('Cole a lista ou abra um arquivo YDK.'));
    return;
  }
  avisar(t('Conferindo o deck…'));
  try {
    const cartas = await reconhecer(lista);
    // a lista pode ter mudado durante a busca
    if ($('#lista').value !== texto) return;
    ultima = cartas;
    avisar();
    mostrar();
  } catch {
    avisar(t('O banco de cartas não respondeu. Tente de novo.'));
  }
}

$('#verificar').addEventListener('submit', e => {
  e.preventDefault();
  verificar();
});

$('#arquivo').addEventListener('change', async e => {
  const [arquivo] = e.target.files;
  if (!arquivo) return;
  $('#lista').value = await arquivo.text();
  e.target.value = '';
  verificar();
});

document.addEventListener('idioma', mostrar);
