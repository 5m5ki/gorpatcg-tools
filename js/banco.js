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

// quem marca ponto em cada mesa, pela ordem em que foram jogadas; o que passa dos limites é casual
function validar(mesas, { porDia, porGrupo, maximo }) {
  const vezes = {};
  const contar = chave => { vezes[chave] = (vezes[chave] || 0) + 1; return vezes[chave]; };
  return mesas.toSorted((a, b) => a.dia.localeCompare(b.dia)).map(m => {
    const certa = new Set(m.nomes).size === m.nomes.length && ['Empate', ...m.nomes].includes(m.vencedor);
    const pronta = certa && contar(m.nomes.toSorted().join('|')) <= porGrupo;
    return { ...m, vale: pronta ? m.nomes.filter(n => contar(`${m.dia} ${n}`) <= porDia && contar(n) <= maximo) : [] };
  });
}

// mesma conta da aba Classificação, parando no dia pedido
export function apurar({ regras, mesas, jogadores }, ate = '9999') {
  const { vitoria, empate, derrota, melhores } = regras;
  const jogadas = mesas.filter(m => m.dia <= ate);
  const lista = jogadores.map(j => {
    const vencedores = jogadas.filter(m => m.vale.includes(j.nome)).map(m => m.vencedor);
    const partidas = vencedores.length;
    const v = vencedores.filter(n => n === j.nome).length;
    const e = vencedores.filter(n => n === 'Empate').length;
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
    confronto: jogadas.filter(m => m.vencedor === j.nome && m.vale.includes(j.nome)
      && lista.some(o => o.nome !== j.nome && m.vale.includes(o.nome) && empatados(o, j))).length,
  }));
}

function linkLigaMagic(texto) {
  const link = URL.canParse(texto) ? new URL(texto) : null;
  return link?.protocol === 'https:' && /(^|\.)ligamagic\.com\.br$/.test(link.hostname) ? link.href : '';
}

export async function lerPlanilha(liga) {
  const [gente, linhas, valores] = await Promise.all([
    lerAba(liga.planilha, 'Jogadores', 'A:C', 'Jogador'), lerAba(liga.planilha, 'Mesas', 'A:F', 'Data'),
    lerAba(liga.planilha, 'Classificação', 'M:N', 'Regra'),
  ]);
  const [vitoria, empate, derrota, maximo, melhores, minimo, porDia, porGrupo, vagas] = valores.map(([, valor]) => numero(valor));
  const regras = { vitoria, empate, derrota, maximo, melhores, minimo, porDia, porGrupo, vagas };
  const mesas = validar(linhas.map(([data, a, b, c, d, vencedor]) => (
    { dia: data.split('/').reverse().join('-'), nomes: [a, b, c, d].filter(Boolean), vencedor })).filter(m => m.nomes.length > 2), regras);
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
