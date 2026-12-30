// ligas e torneios ficam em dados/torneios.json

const ARQUIVO = 'dados/torneios.json';

const hoje = () => new Date().toLocaleDateString('sv');
export const semAcento = texto => String(texto).trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export async function carregar() {
  const r = await fetch(ARQUIVO, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${ARQUIVO}: ${r.status}`);
  return r.json();
}

export const ligasAtivas = ({ ligas }, dia = hoje()) => (
  ligas.filter(l => (!l.inicio || l.inicio <= dia) && (!l.fim || l.fim >= dia)));

export function pontuar(liga, j) {
  const [v, e, d] = liga.pontos;
  return j.v * v + j.e * e + j.d * d + j.extra;
}

export function classificar(liga) {
  return liga.jogadores
    .map(j => ({ ...j, pontos: j.pontos ?? pontuar(liga, j) }))
    .sort((a, b) => b.pontos - a.pontos || (b.desempate || 0) - (a.desempate || 0) || (b.confronto ?? b.v) - (a.confronto ?? a.v) || a.nome.localeCompare(b.nome));
}

// placar de a contra b, guardado uma vez só por confronto
export function placar({ placares }, a, b) {
  const inverso = placares[`${b}-${a}`];
  return placares[`${a}-${b}`] || (inverso ? inverso.split('–').reverse().join('–') : '');
}

export function resultado(p) {
  if (!p) return 'aberto';
  const [a, b] = p.split('–').map(Number);
  return a > b ? 'vitoria' : a < b ? 'derrota' : 'empate';
}

// planilha do Google aberta para leitura, com as abas Jogadores, Mesas e Classificação

function lerCsv(texto) {
  const linhas = [[]];
  for (const [, aspas, solto, fim] of texto.matchAll(/(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/g)) {
    linhas.at(-1).push((aspas?.replaceAll('""', '"') ?? solto).trim());
    if (!fim) break;
    if (fim !== ',') linhas.push([]);
  }
  return linhas;
}

async function lerAba(link, aba, colunas, titulo) {
  const id = link.match(/\/d\/([\w-]+)/)[1];
  const r = await fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?${new URLSearchParams({ tqx: 'out:csv', headers: 1, sheet: aba, range: colunas })}`, { cache: 'no-store' });
  const [cabeca, ...linhas] = lerCsv(await r.text());
  // aba com outro nome não dá erro: o Google devolve a primeira
  if (!r.ok || cabeca[0] !== titulo) throw new Error(aba);
  return linhas.filter(l => l[0]);
}

const numero = v => Number((v || '0').replace(',', '.')) || 0;

// resultado com vencedor de fora da mesa ou jogador repetido não entra até ser corrigido
const conferida = ({ nomes, vencedor }) => new Set(nomes).size === nomes.length && ['Empate', ...nomes].includes(vencedor);

// mesma conta da aba Classificação, parando no dia pedido
export function apurar({ regras, mesas, jogadores }, ate = '9999') {
  const { vitoria, empate, derrota, melhores } = regras;
  const jogadas = mesas.filter(m => m.dia <= ate && m.certa);
  const lista = jogadores.map(j => {
    const suas = jogadas.filter(m => m.nomes.includes(j.nome));
    const partidas = suas.length;
    const v = suas.filter(m => m.vencedor === j.nome).length;
    const e = suas.filter(m => m.vencedor === 'Empate').length;
    const d = partidas - v - e;
    const contamV = Math.min(v, melhores);
    const contamE = Math.min(e, melhores - contamV);
    return {
      ...j, v, e, d, partidas,
      desempate: partidas ? Math.round(1000 * v / partidas) / 10 : 0,
      soma: v * vitoria + e * empate + d * derrota,
      pontos: contamV * vitoria + contamE * empate + Math.min(d, melhores - contamV - contamE) * derrota,
    };
  });
  const empatados = (a, b) => a.pontos === b.pontos && a.desempate === b.desempate;
  return lista.map(j => ({
    ...j,
    confronto: jogadas.filter(m => m.vencedor === j.nome
      && lista.some(o => o.nome !== j.nome && m.nomes.includes(o.nome) && empatados(o, j))).length,
  }));
}

function linkDaLiga(texto) {
  const link = URL.canParse(texto) ? new URL(texto) : null;
  return link?.protocol === 'https:' && /(^|\.)liga(magic|yugioh)\.com\.br$/.test(link.hostname) ? link.href : '';
}

const media = lista => (lista.length ? Math.round(1e8 * lista.reduce((s, v) => s + v, 0) / lista.length) / 1e6 : 0);

// 1 contra 1: mesma conta da aba Classificação da planilha, parando na rodada pedida
export function apurarSuico({ regras, mesas, jogadores }, ate = Infinity) {
  const jogadas = mesas.filter(m => Number(m.dia) <= ate && m.certa && m.vencedor);
  const suas = nome => jogadas.filter(m => m.nomes.includes(nome));
  const rivais = nome => suas(nome).flatMap(m => m.nomes.filter(n => n !== nome));
  const lista = jogadores.map(j => {
    const partidas = suas(j.nome);
    const v = partidas.filter(m => m.vencedor === j.nome).length;
    const byes = partidas.filter(m => m.nomes.length === 1).length;
    return {
      ...j, v, e: 0, d: partidas.length - v, partidas: partidas.length,
      pontos: (v - byes) * regras.vitoria + byes * regras.bye + (partidas.length - v) * regras.derrota,
      aproveitamento: partidas.length > byes ? (v - byes) / (partidas.length - byes) : 0,
    };
  });
  const dos = (nomes, campo) => nomes.map(n => lista.find(j => j.nome === n)?.[campo] ?? 0);
  for (const j of lista) j.desempate = media(dos(rivais(j.nome), 'aproveitamento'));
  for (const j of lista) j.confronto = media(dos(rivais(j.nome), 'desempate')) / 100;
  return lista;
}

async function lerSuico(liga) {
  const [gente, linhas, valores] = await Promise.all([
    lerAba(liga.planilha, 'Jogadores', 'A:F', 'Jogador'), lerAba(liga.planilha, 'Partidas', 'A:F', 'Data'),
    lerAba(liga.planilha, 'Classificação', 'L:M', 'Regra'),
  ]);
  const regra = nome => numero(valores.find(l => l[0] === nome)?.[1]);
  const regras = { vitoria: regra('Vitória'), empate: 0, derrota: regra('Derrota'), bye: regra('Bye') };
  const mesas = linhas.filter(l => l[1] && l[2] && l[3]).map(([, dia, a, b, resultado, situacao]) => {
    const [x, y] = resultado.split(' x ').map(Number);
    const bye = b === 'Bye';
    return {
      dia, nomes: bye ? [a] : [a, b], placar: bye ? 'Bye' : resultado,
      vencedor: bye || x > y ? a : y > x ? b : resultado,
      certa: situacao === 'Ok',
    };
  }).sort((a, b) => a.dia - b.dia);
  const capas = {};
  for (const [, deck, carta] of gente) capas[semAcento(deck)] ||= carta;
  const nova = {
    ...liga,
    mesas,
    regras,
    rodada: mesas.filter(m => m.certa).at(-1)?.dia || '',
    rodadas: regra('Rodadas') || '',
    ultimo: mesas.at(-1)?.dia || '',
    jogadores: gente.map(([nome, deck, , link, pontosDeck, situacao]) => ({
      id: nome, nome, deck, link: linkDaLiga(link), extra: 0, pontosDeck, situacao,
      // decks iguais usam a mesma arte
      carta: capas[semAcento(deck)],
    })),
  };
  return { ...nova, jogadores: apurarSuico(nova) };
}

export async function lerPlanilha(liga) {
  if (liga.tipo === 'suico') return lerSuico(liga);
  const [gente, linhas, valores] = await Promise.all([
    lerAba(liga.planilha, 'Jogadores', 'A:C', 'Jogador'), lerAba(liga.planilha, 'Mesas', 'A:F', 'Data'),
    lerAba(liga.planilha, 'Classificação', 'M:N', 'Regra'),
  ]);
  const regra = nome => numero(valores.find(l => l[0] === nome)?.[1]);
  const regras = {
    vitoria: regra('Vitória'), empate: regra('Empate'), derrota: regra('Derrota'),
    melhores: regra('Melhores que contam'), minimo: regra('Mínimo para a mesa final'), vagas: regra('Vagas na mesa final'),
    dias: regra('Dias de liga'), porDia: regra('Sorteios por dia'),
  };
  const mesas = linhas.map(([data, a, b, c, d, vencedor]) => (
    { dia: data.split('/').reverse().join('-'), nomes: [a, b, c, d].filter(Boolean), vencedor }))
    .filter(m => m.nomes.length > 2).map(m => ({ ...m, certa: conferida(m) })).sort((a, b) => a.dia.localeCompare(b.dia));
  const nova = {
    ...liga,
    mesas,
    regras,
    ultimo: mesas.at(-1)?.dia || '',
    jogadores: gente.map(([nome, comandante, link]) => ({
      id: nome, nome, deck: comandante, link: linkDaLiga(link), extra: 0,
      // com dois comandantes, a arte é a do primeiro
      carta: comandante.split(/ \/\/? | \+ /)[0],
    })),
  };
  return { ...nova, jogadores: apurar(nova) };
}
