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

// planilha do Google aberta para leitura, com as abas Jogadores, Rodadas e Classificação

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

// mesma conta da aba Classificação, parando na rodada pedida
export function apurar({ regras: [jogar, vitoria, empate, contam], mesas, jogadores }, ate = Infinity) {
  const limite = contam || Infinity;
  return jogadores.map(j => {
    const vencedores = mesas.filter(m => m.vencedor && m.rodada <= ate && m.nomes.includes(j.nome)).map(m => m.vencedor);
    const eventos = vencedores.length;
    const v = vencedores.filter(n => n === j.nome).length;
    const e = vencedores.filter(n => n === 'Empate').length;
    return {
      ...j, v, e, d: eventos - v - e, eventos,
      desempate: eventos ? Math.round(1000 * v / eventos) / 10 : 0,
      soma: eventos * jogar + v * vitoria + e * empate,
      pontos: Math.min(eventos, limite) * jogar + Math.min(v, limite) * vitoria + Math.min(e, Math.max(0, limite - v)) * empate,
    };
  });
}

function linkLigaMagic(texto) {
  const link = URL.canParse(texto) ? new URL(texto) : null;
  return link?.protocol === 'https:' && /(^|\.)ligamagic\.com\.br$/.test(link.hostname) ? link.href : '';
}

export async function lerPlanilha(liga) {
  const [gente, rodadas, valores] = await Promise.all([
    lerAba(liga.planilha, 'Jogadores', 'A:C', 'Jogador'), lerAba(liga.planilha, 'Rodadas', 'A:H', 'Rodada'),
    lerAba(liga.planilha, 'Classificação', 'M:N', 'Regra'),
  ]);
  const mesas = rodadas.map(([rodada, data, mesa, a, b, c, d, vencedor]) => (
    { rodada: numero(rodada), data, mesa, nomes: [a, b, c, d].filter(Boolean), vencedor })).filter(m => m.nomes.length);
  const nova = {
    ...liga,
    mesas,
    regras: valores.map(([, valor]) => numero(valor)),
    rodada: Math.max(0, ...mesas.map(m => m.rodada)) || '',
    jogadores: gente.map(([nome, comandante, link]) => ({
      id: nome, nome, deck: comandante, link: linkLigaMagic(link), extra: 0,
      // com dois comandantes, a arte é a do primeiro
      carta: comandante.split(/ \/\/? | \+ /)[0],
    })),
  };
  return { ...nova, jogadores: apurar(nova) };
}
