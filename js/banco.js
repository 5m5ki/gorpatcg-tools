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
    .sort((a, b) => b.pontos - a.pontos || (b.desempate || 0) - (a.desempate || 0) || b.v - a.v || a.nome.localeCompare(b.nome));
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

// planilha do Google aberta para leitura, com as abas Jogadores, Rodadas e Eventos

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

export async function lerPlanilha(liga) {
  const [gente, rodadas, eventos] = await Promise.all([
    lerAba(liga.planilha, 'Jogadores', 'A:J', 'Jogador'), lerAba(liga.planilha, 'Rodadas', 'A:I', 'Rodada'),
    lerAba(liga.planilha, 'Eventos', 'A:B', 'Rodada'),
  ]);
  const mesas = rodadas.map(([rodada, mesa, , a, b, c, d, e, vencedor]) => (
    { rodada: numero(rodada), mesa, nomes: [a, b, c, d, e].filter(Boolean), vencedor })).filter(m => m.nomes.length);
  return {
    ...liga,
    mesas,
    datas: Object.fromEntries(eventos.map(([rodada, data]) => [numero(rodada), data])),
    rodada: Math.max(0, ...mesas.map(m => m.rodada)) || '',
    jogadores: gente.map(([nome, deck, carta, v, e, d, eventos, , soma, pontos]) => ({
      id: nome, nome, deck, carta, v: numero(v), e: numero(e), d: numero(d), extra: 0,
      desempate: Math.round(1000 * numero(v) / (numero(eventos) || 1)) / 10,
      eventos: numero(eventos), soma: numero(soma), pontos: numero(pontos),
    })),
  };
}
