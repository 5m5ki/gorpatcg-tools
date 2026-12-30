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
const conferida = ({ nomes, vencedor, desistiram, sairam }) => new Set(nomes).size === nomes.length
  && ['Empate', ...nomes].includes(vencedor) && [...desistiram, ...sairam].every((n, i, l) => nomes.includes(n) && n !== vencedor && l.indexOf(n) === i);

// mesma conta da aba Classificação, parando no dia pedido
export function apurar({ regras, mesas, jogadores }, ate = '9999') {
  const { vitoria, empate, derrota, melhores } = regras;
  const jogadas = mesas.filter(m => m.dia <= ate && m.certa);
  const lista = jogadores.map(j => {
    const suas = jogadas.filter(m => m.nomes.includes(j.nome));
    const partidas = suas.length;
    // abandono é derrota sem ponto; quem desistiu fica com a derrota mesmo no empate
    const abandonos = suas.filter(m => m.sairam.includes(j.nome)).length;
    const v = suas.filter(m => m.vencedor === j.nome).length;
    const e = suas.filter(m => m.vencedor === 'Empate' && ![...m.desistiram, ...m.sairam].includes(j.nome)).length;
    const d = partidas - v - e;
    const contamV = Math.min(v, melhores);
    const contamE = Math.min(e, melhores - contamV);
    return {
      ...j, v, e, d, partidas,
      desempate: partidas ? Math.round(1000 * v / partidas) / 10 : 0,
      soma: v * vitoria + e * empate + (d - abandonos) * derrota,
      pontos: contamV * vitoria + contamE * empate + Math.min(d - abandonos, melhores - contamV - contamE) * derrota,
    };
  });
  const empatados = (a, b) => a.pontos === b.pontos && a.desempate === b.desempate;
  return lista.map(j => ({
    ...j,
    confronto: jogadas.filter(m => m.vencedor === j.nome
      && lista.some(o => o.nome !== j.nome && m.nomes.includes(o.nome) && empatados(o, j))).length,
  }));
}

function linkLigaMagic(texto) {
  const link = URL.canParse(texto) ? new URL(texto) : null;
  return link?.protocol === 'https:' && /(^|\.)ligamagic\.com\.br$/.test(link.hostname) ? link.href : '';
}

export async function lerPlanilha(liga) {
  const [gente, linhas, valores] = await Promise.all([
    lerAba(liga.planilha, 'Jogadores', 'A:C', 'Jogador'), lerAba(liga.planilha, 'Mesas', 'A:H', 'Data'),
    lerAba(liga.planilha, 'Classificação', 'M:N', 'Regra'),
  ]);
  const regra = nome => numero(valores.find(l => l[0] === nome)?.[1]);
  const regras = {
    vitoria: regra('Vitória'), empate: regra('Empate'), derrota: regra('Derrota'),
    melhores: regra('Melhores que contam'), minimo: regra('Mínimo para a mesa final'), vagas: regra('Vagas na mesa final'),
    dias: regra('Dias de liga'), porDia: regra('Sorteios por dia'),
  };
  const nomesDe = texto => (texto ? texto.split(', ') : []);
  const mesas = linhas.map(([data, a, b, c, d, vencedor, desistiram, sairam]) => ({
    dia: data.split('/').reverse().join('-'), nomes: [a, b, c, d].filter(Boolean), vencedor,
    desistiram: nomesDe(desistiram), sairam: nomesDe(sairam),
  }))
    .filter(m => m.nomes.length > 2).map(m => ({ ...m, certa: conferida(m) })).sort((a, b) => a.dia.localeCompare(b.dia));
  const nova = {
    ...liga,
    mesas,
    regras,
    ultimo: mesas.at(-1)?.dia || '',
    jogadores: gente.map(([nome, comandante, link]) => ({
      id: nome, nome, deck: comandante, link: linkLigaMagic(link), extra: 0,
      // com dois comandantes, a arte é a do primeiro
      carta: comandante.split(/ \/\/? | \+ /)[0],
    })),
  };
  return { ...nova, jogadores: apurar(nova) };
}
