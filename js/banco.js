// ligas e torneios ficam em dados/torneios.json; quem edita é a admin.html

export const ARQUIVO = 'dados/torneios.json';

export const hoje = () => new Date().toLocaleDateString('sv');
export const semAcento = texto => String(texto).trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export async function carregar() {
  const r = await fetch(ARQUIVO, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${ARQUIVO}: ${r.status}`);
  return r.json();
}

export const ligasAtivas = ({ ligas }, dia = hoje()) => (
  ligas.filter(l => (!l.inicio || l.inicio <= dia) && (!l.fim || l.fim >= dia)));

export const torneiosPassados = ({ torneios }, dia = hoje()) => (
  torneios.filter(x => x.data && x.data <= dia).sort((a, b) => b.data.localeCompare(a.data)));

export function pontuar(liga, j) {
  const [v, e, d] = liga.pontos;
  return j.v * v + j.e * e + j.d * d + j.extra;
}

export function classificar(liga) {
  return liga.jogadores
    .map(j => ({ ...j, pontos: pontuar(liga, j) }))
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
