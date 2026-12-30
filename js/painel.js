import { JOGOS } from './cartas.js';
import { idioma, local, registrar, t } from './idioma.js';

registrar({
  en: {
    'Imagens:': 'Images:',
    '{n} jogadores': '{n} players',
    'Artes: {nomes}': 'Art: {nomes}',
    '1º lugar': '1st place',
    Quartas: 'Quarterfinals',
    Semifinal: 'Semifinals',
    Final: 'Final',
  },
});

export const TELAS = {
  paisagem: [1920, 1080],
  quadrado: [1600, 1600],
  retrato: [1080, 1350],
  story: [1080, 1920],
};

export const TEMAS = {
  noite: {
    nome: 'Noite', destaque: '#ffc94a', fundo: '#0e1116', texto: '#ffffff', apoio: '#b4becc',
    vazio: '#262d38', cartao: '#262d38', apagado: '#181d25', linha: '#4b5667',
  },
  claro: {
    nome: 'Claro', destaque: '#1f4fe0', fundo: '#f4f6f9', texto: '#0e1116', apoio: '#566070',
    vazio: '#d3dae4', cartao: '#ffffff', apagado: '#e9edf3', linha: '#9aa6b6',
  },
  gelo: {
    nome: 'Gelo', destaque: '#1f4fe0', fundo: '#dfe7f3', texto: '#0e1116', apoio: '#4f596a',
    vazio: '#c2cede', cartao: '#ffffff', apagado: '#edf1f7', linha: '#93a2b8',
  },
  roxo: {
    nome: 'Roxo', destaque: '#ffc94a', fundo: '#1b1433', texto: '#ffffff', apoio: '#c3bcdb',
    vazio: '#352a5e', cartao: '#382c63', apagado: '#271e48', linha: '#6f63a0',
  },
  vermelho: {
    nome: 'Vermelho', destaque: '#ffffff', fundo: '#a50f23', texto: '#ffffff', apoio: '#ffe1e1',
    vazio: '#7d0a19', cartao: '#c12a3d', apagado: '#8f0b1c', linha: '#e08a95',
  },
};

const imagens = new Map();

export function imagem(url, aoCarregar) {
  if (!url) return null;
  let img = imagens.get(url);
  if (!img) {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = aoCarregar;
    img.onerror = () => {
      imagens.delete(url);
      aoCarregar(url);
    };
    img.src = url;
    imagens.set(url, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}

export function carregando() {
  return [...imagens.values()].some(img => !img.complete);
}

function brilho(cor) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(cor.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const textoSobre = cor => (brilho(cor) > 0.3 ? '#0e1116' : '#ffffff');

function corNaFaixa({ cor, tema }) {
  const [a, b] = [brilho(cor), brilho(tema.fundo)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05) >= 4.5 ? tema.fundo : textoSobre(cor);
}

// larguras da Archivo
const ESTREITA = 'condensed';
const MEDIA = 'semi-condensed';
const NORMAL = 'normal';
const LARGA = 'semi-expanded';

const fonte = (tam, peso, largura) => `${peso} ${largura} ${tam}px Archivo, sans-serif`;

function escrever(ctx, texto, x, y, larg, tam, { cor, peso = 400, largura = NORMAL, lado = 'left' }) {
  if (!texto) return 0;
  const min = tam * 0.62;
  ctx.fillStyle = cor;
  ctx.textAlign = lado;
  ctx.font = fonte(tam, peso, largura);
  while (ctx.measureText(texto).width > larg && tam > min) {
    tam -= 1;
    ctx.font = fonte(tam, peso, largura);
  }
  if (ctx.measureText(texto).width > larg) {
    while (texto.length > 1 && ctx.measureText(texto + '…').width > larg) texto = texto.slice(0, -1);
    texto = texto.trimEnd() + '…';
  }
  ctx.fillText(texto, x, y);
  return ctx.measureText(texto).width;
}

function quebrar(ctx, texto, larg, max, sep = ' ') {
  const linhas = [];
  let atual = '';
  for (const parte of texto.split(sep)) {
    const teste = atual ? atual + sep + parte : parte;
    if (atual && ctx.measureText(teste).width > larg && linhas.length < max - 1) {
      linhas.push(atual);
      atual = parte;
    } else {
      atual = teste;
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

const medidas = new WeakMap();

// tamanho da arte já escalada, usado para arrastar no preview
export const medida = j => medidas.get(j);

function poligono(ctx, pontos) {
  ctx.beginPath();
  pontos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

function arte({ ctx, tema, redesenhar }, j, cx, { corte, raio = 0 } = {}) {
  const { x, y, w, h } = cx;
  ctx.save();
  if (corte) {
    poligono(ctx, corte);
  } else {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, raio);
  }
  ctx.clip();
  if (ctx.globalAlpha === 1) {
    ctx.fillStyle = tema.vazio;
    ctx.fillRect(x, y, w, h);
  }
  medidas.delete(j);
  const img = imagem(j.arte, redesenhar);
  if (img) {
    const [W, H] = [img.naturalWidth, img.naturalHeight];
    const [, jy, jw, jh] = JOGOS[j.jogo]?.janela || [0, 0, 1, 1];
    const ideal = Math.max(w / (W * jw), h / (H * jh)) * (j.zoom / 100);
    const escala = Math.max(ideal, w / W, h / H);
    const iw = W * escala;
    const ih = H * escala;
    // em caixas baixas o rosto costuma estar acima do meio da arte
    const desvio = Math.abs(j.y / 100 - jy - jh / 2);
    const sobe = Math.max(0, ih * jh - h) * 0.25 * Math.max(0, 1 - desvio * 4);
    const dx = Math.max(w - iw, Math.min(0, w / 2 - (iw * j.x) / 100));
    const dy = Math.max(h - ih, Math.min(0, h / 2 - (ih * j.y) / 100 + sobe));
    ctx.drawImage(img, x + dx, y + dy, iw, ih);
    medidas.set(j, [iw, ih]);
  }
  ctx.restore();
}

const legenda = j => [j.deck, j.time, j.rec].filter(Boolean).join(', ');

function rotulo({ ctx, tema }, j, x, y, w, nome, op = {}) {
  const { num = nome * 1.8, deck = nome * 0.72, largura = MEDIA, peso = 700, linhas = 1 } = op;
  const { corNum = tema.texto, corNome = tema.texto, corDeck = tema.apoio, centro = 0, coluna } = op;
  ctx.font = fonte(num, 800, NORMAL);
  const recuo = coluna ?? (j.pos ? ctx.measureText(j.pos).width + nome * 0.5 : 0);
  ctx.font = fonte(nome, peso, largura);
  const partes = quebrar(ctx, j.nome, w - recuo, linhas);
  const abaixo = legenda(j);
  const alt = Math.max(num * 0.72, partes.length * nome + (abaixo ? deck * 1.2 : 0));
  if (centro) y += (centro - alt) / 2;
  escrever(ctx, j.pos, x, y + (centro ? (alt + num * 0.7) / 2 : num * 0.72), recuo || w, num, { cor: corNum, peso: 800 });
  let ty = y + nome * 0.78;
  for (const parte of partes) {
    escrever(ctx, parte, x + recuo, ty, w - recuo, nome, { cor: corNome, peso, largura });
    ty += nome;
  }
  escrever(ctx, abaixo, x + recuo, ty - nome + deck * 1.25, w - recuo, deck, { cor: corDeck, largura: MEDIA });
}

function detalhes(est) {
  const oque = idioma() === 'pt'
    ? [est.canto, est.formato].filter(Boolean).join(' de ')
    : [est.formato, est.canto].filter(Boolean).join(' ');
  const data = est.data && new Date(`${est.data}T12:00`).toLocaleDateString(local(), { dateStyle: 'long' });
  return [oque, est.local, data, est.jogadores && t('{n} jogadores', { n: est.jogadores })].filter(Boolean).join(', ');
}

// a logo da loja encosta no canto direito do cabeçalho
function logotipo({ ctx, est, redesenhar }, direita, y, larg, alt) {
  const img = imagem(est.logo, redesenhar);
  if (!img) return 0;
  const folga = est.placa ? alt * 0.12 : 0;
  const e = Math.min((larg - folga * 2) / img.naturalWidth, (alt - folga * 2) / img.naturalHeight);
  const w = img.naturalWidth * e;
  const h = img.naturalHeight * e;
  const x = direita - w - folga;
  const ly = y + (alt - h) / 2;
  if (est.placa) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x - folga, ly - folga, w + folga * 2, h + folga * 2, 6);
    ctx.fill();
  }
  ctx.drawImage(img, x, ly, w, h);
  return w + folga * 2;
}

// devolve a altura usada
function cabecalho(p, x, y, w, tam, lateral) {
  const { ctx, est, tema, redesenhar } = p;
  const info = detalhes(est);
  const titulo = { cor: tema.texto, peso: 800, largura: LARGA };
  if (lateral && !imagem(est.logo, redesenhar)) {
    const menor = tam * 0.38;
    const usado = escrever(ctx, est.evento, x, y + tam * 0.95, w * 0.62, tam, titulo);
    const livre = w - usado - 50;
    ctx.font = fonte(menor, 400, NORMAL);
    const linhas = quebrar(ctx, info, livre, 2, ', ');
    linhas.forEach((l, i) => {
      const ty = y + tam * 0.95 - (linhas.length - 1 - i) * menor * 1.25;
      escrever(ctx, l, x + w, ty, livre, menor, { cor: tema.apoio, lado: 'right' });
    });
    return tam * 1.15;
  }
  const menor = tam * (lateral ? 0.38 : 0.44);
  const alt = tam * (lateral ? 1.55 : 1.75);
  const logo = logotipo(p, x + w, y, w * (lateral ? 0.2 : 0.28), alt);
  const larg = w - (logo && logo + tam * 0.5);
  ctx.font = fonte(menor, 400, NORMAL);
  const linhas = quebrar(ctx, info, larg, 2, ', ');
  escrever(ctx, est.evento, x, y + tam * 0.85, larg, tam, titulo);
  linhas.forEach((l, i) => {
    escrever(ctx, l, x, y + tam * 0.98 + menor * (1.1 + i * 1.25), larg, menor, { cor: tema.apoio });
  });
  return Math.max(tam * 1.05 + menor * 1.25 * linhas.length, logo && alt);
}

const LAMINA = new Path2D('M5 27C18 25 26 16 27 3c-5 9-12 15-21 18zM9 4l1.3 3.7L14 9l-3.7 1.3L9 14l-1.3-3.7L4 9l3.7-1.3z');

const letraRodape = p => Math.min(p.W, p.H) * 0.016;
const altRodape = p => letraRodape(p) * 3.5;

function rodape(p, x, base, w) {
  const tam = letraRodape(p);
  const { ctx, est, lista, tema, cor } = p;
  ctx.save();
  ctx.translate(x + w - tam * 1.7, base - tam * 1.35);
  ctx.scale(tam * 0.055, tam * 0.055);
  ctx.fillStyle = cor;
  ctx.fill(LAMINA);
  ctx.restore();

  const direita = x + w - tam * 2.6;
  const usado = est.rodape
    ? escrever(ctx, est.rodape, direita, base, w * 0.4, tam * 1.3, { cor: tema.texto, peso: 700, lado: 'right' }) + 30
    : 0;
  const artistas = [...new Set(lista.map(j => j.artista).filter(Boolean))];
  const direitos = [...new Set(lista.filter(j => j.arte).map(j => JOGOS[j.jogo]?.creditos.replace('Imagens:', t('Imagens:'))).filter(Boolean))];
  const texto = [artistas.length && t('Artes: {nomes}', { nomes: artistas.join(', ') }), ...direitos].filter(Boolean).join('. ').replace('..', '.');
  const larg = w - tam * 2.6 - usado;
  ctx.font = fonte(tam, 400, NORMAL);
  const linhas = quebrar(ctx, texto, larg, 2);
  linhas.forEach((l, i) => {
    escrever(ctx, l, x, base - (linhas.length - 1 - i) * tam * 1.3, larg, tam, { cor: tema.apoio });
  });
}

// modelos

function linhasIdeais(n, w, h) {
  let melhor = 1;
  let erro = Infinity;
  for (let k = 1; k <= n; k++) {
    const e = Math.abs(Math.log((w / Math.ceil(n / k)) / (h / k)));
    if (e < erro) [melhor, erro] = [k, e];
  }
  return melhor;
}

function emLinhas(n, x, y, w, h, vao) {
  if (!n) return [];
  const linhas = linhasIdeais(n, w, h);
  const base = Math.floor(n / linhas);
  const sobra = n % linhas;
  const alt = (h - vao * (linhas - 1)) / linhas;
  const caixas = [];
  for (let l = 0; l < linhas; l++) {
    const qtd = base + (l >= linhas - sobra ? 1 : 0);
    const larg = (w - vao * (qtd - 1)) / qtd;
    for (let c = 0; c < qtd; c++) {
      caixas.push({ x: x + c * (larg + vao), y: y + l * (alt + vao), w: larg, h: alt });
    }
  }
  return caixas;
}

function comLegenda(p, j, cx, nome, op = {}) {
  const faixa = nome * (op.num ? 2.3 : 2.05);
  arte(p, j, { ...cx, h: cx.h - faixa }, { raio: op.raio ?? 6 });
  rotulo(p, j, cx.x, cx.y + cx.h - faixa + nome * 0.42, cx.w, nome, op);
}

const nomeNaCaixa = (cx, texto) => Math.min(42, Math.max(18, Math.min(cx.w * 0.1, cx.h * 0.095))) * texto;

function podio(p) {
  const { lista, W, H, cor, texto } = p;
  const deitado = W > H;
  const m = W * (deitado ? 0.033 : 0.045);
  const topo = p.story ? 110 : m * 0.85;
  const y = topo + cabecalho(p, m, topo, W - m * 2, deitado ? 60 : W * 0.056, deitado) + (deitado ? 34 : 30);
  const base = p.story ? H - 90 : H - m * 0.65;
  const h = base - altRodape(p) - y;
  const w = W - m * 2;
  const n = lista.length - 1;
  const nome = Math.min(W, H) * 0.041 * texto;
  let caixas;
  if (deitado) {
    const larg = w * (n < 2 ? 0.49 : n < 4 ? 0.4 : 0.312);
    caixas = [{ x: m, y, w: larg, h }, ...emLinhas(n, m + larg + 32, y, w - larg - 32, h, 24)];
  } else {
    const alt = h * (n < 4 ? 0.5 : n < 8 ? 0.4 : 0.3);
    caixas = [{ x: m, y, w, h: alt }, ...emLinhas(n, m, y + alt + 26, w, h - alt - 26, 22)];
  }
  caixas.forEach((cx, i) => {
    if (i) comLegenda(p, lista[i], cx, nomeNaCaixa(cx, texto));
    else comLegenda(p, lista[0], cx, nome, { num: nome * 2.1, corNum: cor });
  });
  rodape(p, m, base, w);
  return caixas;
}

function grade(p) {
  const { lista, W, H, cor, texto } = p;
  const deitado = W > H;
  const m = W * (deitado ? 0.033 : 0.045);
  const topo = p.story ? 110 : m * 0.85;
  const y = topo + cabecalho(p, m, topo, W - m * 2, deitado ? 60 : W * 0.056, deitado) + (deitado ? 34 : 30);
  const base = p.story ? H - 90 : H - m * 0.65;
  const caixas = emLinhas(lista.length, m, y, W - m * 2, base - altRodape(p) - y, 24);
  caixas.forEach((cx, i) => {
    comLegenda(p, lista[i], cx, nomeNaCaixa(cx, texto), i ? {} : { corNum: cor });
  });
  rodape(p, m, base, W - m * 2);
  return caixas;
}

function laminasDeitadas(p) {
  const { ctx, lista, W, H, tema, cor, texto } = p;
  const m = 60;
  const y0 = 56 + cabecalho(p, m, 56, W - m * 2, 72, true) + 30;
  const base = H - 44;
  const n = lista.length;
  const corte = n > 8 ? Math.min(6, Math.ceil(n / 2)) : n;
  const fileiras = [lista.slice(0, corte), lista.slice(corte)].filter(f => f.length);
  const vao = 10;
  const altTexto = (fileiras.length > 1 ? 128 : 178) * Math.max(1, texto);
  const altFila = (base - 40 - y0) / fileiras.length;
  const altArte = altFila - altTexto;
  const inc = altArte * 0.18;
  const caixas = [];
  fileiras.forEach((fila, f) => {
    const y = y0 + f * altFila;
    const pesos = fila.map((_, i) => (f ? 150 : [400, 220, 200, 200][i] || 150));
    const livre = W - m * 2 - inc - vao * (fila.length - 1);
    const total = pesos.reduce((a, b) => a + b);
    let x = m;
    fila.forEach((j, i) => {
      const w = (livre * pesos[i]) / total;
      arte(p, j, { x, y, w: w + inc, h: altArte }, {
        corte: [[x + inc, y], [x + inc + w, y], [x + w, y + altArte], [x, y + altArte]],
      });
      const campeao = !f && !i;
      const um = fileiras.length > 1;
      const num = (campeao ? (um ? 44 : 64) : um ? 30 : 40) * texto;
      const nome = (campeao ? (um ? 34 : 48) : um ? 22 : 28) * texto;
      let ty = y + altArte + 18 + num * 0.72;
      escrever(ctx, j.pos, x, ty, w - 8, num, { cor: campeao ? cor : tema.apoio, peso: 800 });
      ty += nome * 1.1;
      escrever(ctx, j.nome, x, ty, w - 8, nome, { cor: tema.texto, peso: 700, largura: ESTREITA });
      escrever(ctx, legenda(j), x, ty + nome * 0.95, w - 8, Math.max(nome * 0.58, 18 * texto), { cor: tema.apoio, largura: MEDIA });
      caixas.push({ x: x + inc / 2, y, w, h: altFila });
      x += w + vao;
    });
  });
  rodape(p, m, base, W - m * 2);
  return caixas;
}

function laminasEmPe(p) {
  const { ctx, lista, W, H, cor, texto } = p;
  const m = W * 0.052;
  const topo = p.story ? 100 : m * 0.9;
  const y0 = topo + cabecalho(p, m, topo, W - m * 2, W * 0.072, false) + (p.story ? 44 : 26);
  const base = p.story ? H - 80 : H - m * 0.7;
  const vao = 10;
  const n = lista.length;
  const pesos = lista.map((_, i) => [n > 8 ? 300 : 440, 210, 170, 170][i] || 122);
  const livre = base - altRodape(p) - y0 - vao * (n - 1);
  const total = pesos.reduce((a, b) => a + b);
  const larg = W * 0.565;
  let y = y0;
  const caixas = lista.map((j, i) => {
    const h = (livre * pesos[i]) / total;
    const inc = h * 0.3;
    const x = W - larg;
    arte(p, j, { x, y, w: larg, h }, { corte: [[x + inc, y], [W, y], [W, y + h], [x, y + h]] });
    const nome = Math.min(h * (n > 8 ? 0.4 : i ? 0.3 : 0.24), W * (i ? 0.044 : 0.066)) * texto;
    const num = nome * (i ? 1.55 : 2);
    ctx.font = fonte(num, 800, NORMAL);
    rotulo(p, j, m, y, x - m - 14, nome, {
      num, deck: nome * (i ? 0.64 : 0.5), largura: ESTREITA, linhas: i ? 1 : 2, centro: h,
      corNum: i ? undefined : cor, coluna: i ? W * 0.075 : undefined,
    });
    const cx = { x: 0, y, w: W, h };
    y += h + vao;
    return cx;
  });
  rodape(p, m, base, W - m * 2);
  return caixas;
}

function laminas(p) {
  return p.W > p.H ? laminasDeitadas(p) : laminasEmPe(p);
}

function faixaCampeao(p, j, x, y, w, h, nome) {
  const { ctx, cor } = p;
  ctx.fillStyle = cor;
  ctx.fillRect(x, y, w, h);
  const tinta = corNaFaixa(p);
  rotulo(p, j, x + 60, y, w - 100, nome, {
    num: nome * 2.1, deck: nome * 0.5, peso: 800, corNum: tinta, corNome: tinta, corDeck: tinta, centro: h,
  });
}

function larguraFaixa({ ctx }, j, nome, max) {
  ctx.font = fonte(nome * 2.1, 800, NORMAL);
  const num = ctx.measureText(j.pos).width + nome * 0.5;
  ctx.font = fonte(nome, 800, MEDIA);
  const largNome = ctx.measureText(j.nome).width;
  ctx.font = fonte(nome * 0.5, 400, MEDIA);
  return Math.min(max, num + Math.max(largNome, ctx.measureText(legenda(j)).width) + 116);
}

function capa(p) {
  const { ctx, lista, W, H, tema, cor, texto } = p;
  const [campeao, ...outros] = lista;
  const deitado = W > H;
  const nome = (deitado ? 60 : W * 0.052) * texto;
  const altFaixa = nome * 2.35;
  const cx = deitado ? { x: 0, y: 0, w: 1080, h: H } : { x: 0, y: 0, w: W, h: H * (outros.length > 8 ? 0.36 : 0.45) };
  const inc = deitado ? 130 : cx.h * 0.13;
  arte(p, campeao, cx, {
    corte: deitado
      ? [[0, 0], [cx.w, 0], [cx.w - inc, H], [0, H]]
      : [[0, 0], [W, 0], [W, cx.h - inc], [0, cx.h]],
  });
  const yFaixa = deitado ? H - 64 - altFaixa : cx.h - inc - altFaixa - 20;
  faixaCampeao(p, campeao, 0, yFaixa, larguraFaixa(p, campeao, nome, cx.w - inc - 40), altFaixa, nome);

  const m = deitado ? 64 : W * 0.052;
  const x = deitado ? 1100 : m;
  const w = W - m - x;
  const topo = deitado ? 52 : cx.h + 22;
  const y0 = topo + cabecalho(p, x, topo, w, deitado ? 54 : W * 0.052, false) + 22;
  const base = p.story ? H - 80 : H - 38;
  const vao = 12;
  const colunas = outros.length > 8 ? 2 : 1;
  const fileiras = Math.ceil(outros.length / colunas);
  const largCol = (w - 28 * (colunas - 1)) / colunas;
  const h = Math.min(outros.length < 4 ? 280 : 170, (base - altRodape(p) - y0 - vao * (fileiras - 1)) / fileiras);
  const larg = Math.min(largCol * (deitado ? 0.38 : 0.46), h * (deitado ? 2.7 : 6));
  const num = Math.min(h * 0.5, 60);
  const caixas = outros.map((j, i) => {
    const y = y0 + (i % fileiras) * (h + vao);
    const x0 = x + Math.floor(i / fileiras) * (largCol + 28);
    const coluna = num * 1.5;
    const folga = 26 / colunas;
    escrever(ctx, j.pos, x0, y + h / 2 + num * 0.36, coluna, num, { cor: i < 3 ? cor : tema.apoio, peso: 800 });
    arte(p, j, { x: x0 + coluna, y, w: larg, h }, { raio: 6 });
    const tx = x0 + coluna + larg + folga;
    rotulo(p, { ...j, pos: '' }, tx, y, x0 + largCol - tx, Math.min(h * (deitado ? 0.34 : 0.42), 48 / colunas ** 0.7) * texto, {
      deck: Math.min(h * (deitado ? 0.22 : 0.28), 31 / colunas ** 0.6) * texto, centro: h,
    });
    return { x: x0, y, w: largCol, h };
  });
  rodape(p, x, base, w);
  return [cx, ...caixas];
}

function mosaico(p) {
  const { lista, W, H, texto } = p;
  const [campeao, ...outros] = lista;
  const deitado = W > H;
  const nome = (deitado ? 54 : W * 0.046) * texto;
  const altFaixa = nome * 2.4;
  const cx = deitado
    ? { x: 0, y: 0, w: W * 0.42, h: H - altFaixa }
    : { x: 0, y: 0, w: W, h: H * (outros.length > 8 ? 0.28 : 0.39) };
  arte(p, campeao, cx);
  faixaCampeao(p, campeao, 0, cx.h, cx.w, altFaixa, nome);

  const m = W * (deitado ? 0.025 : 0.044);
  const x = deitado ? cx.w + m : m;
  const w = W - m - x;
  const topo = deitado ? 48 : cx.h + altFaixa + 28;
  const y0 = topo + cabecalho(p, x, topo, w, deitado ? 54 : W * 0.046, false) + 24;
  const base = p.story ? H - 80 : H - 34;
  const caixas = emLinhas(outros.length, x, y0, w, base - altRodape(p) - y0, 20);
  caixas.forEach((c, i) => {
    comLegenda(p, outros[i], c, Math.min(34, Math.max(18, Math.min(c.w * 0.095, c.h * 0.115))) * texto, { largura: ESTREITA, raio: 0 });
  });
  rodape(p, x, base, w);
  return [{ ...cx, h: cx.h + altFaixa }, ...caixas];
}

// quem venceu cada jogador: o vice perdeu a final, 3 e 4 a semifinal, 5 a 8 as quartas
export const ALGOZES = [null, 0, 1, 0, 3, 2, 1, 0];
export const vagasNaChave = top => (top >= 8 ? 8 : top >= 4 ? 4 : 2);

function chave(p) {
  const { ctx, W, H, tema, cor, texto } = p;
  const vagas = vagasNaChave(p.lista.length);
  const lista = p.lista.slice(0, vagas);
  const fases = Math.log2(vagas);
  const deitado = W > H;
  const m = W * (deitado ? 0.033 : 0.044);
  const topo = p.story ? 110 : m * 0.85;
  const w = W - m * 2;
  let y0 = topo + cabecalho(p, m, topo, w, deitado ? 60 : W * 0.056, deitado) + 34;
  const base = p.story ? H - 90 : H - 40;
  const caixas = [];

  const vao = w * (deitado ? 0.039 : 0.05);
  const colunas = fases + (deitado ? 1 : 0);
  const larg = Math.min((w - vao * (colunas - 1)) / colunas, w * (deitado ? 0.36 : fases === 1 ? 0.62 : 0.45));
  const cartao = deitado
    ? { x: m + (larg + vao) * fases, w: larg, h: Math.min(505, larg * 1.26) }
    : { x: m, w, h: (base - y0) * (p.story ? 0.36 : 0.32), y: y0 };
  if (!deitado) y0 += cartao.h + 26;
  const fim = base - altRodape(p);
  if (deitado) cartao.y = (y0 + 34 + fim - cartao.h) / 2;

  const passo = (fim - y0 - 34) / (vagas / 2);
  const altJogo = Math.min(passo * 0.86, fases < 3 ? 280 : 210);
  const h = (altJogo - 3) / 2;
  const meios = [];

  const lado = (i, x, y, venceu, pontos) => {
    const j = lista[i];
    ctx.fillStyle = venceu ? tema.cartao : tema.apagado;
    ctx.fillRect(x, y, larg, h);
    const foto = larg * 0.27;
    if (!venceu) ctx.globalAlpha = 0.55;
    arte(p, j, { x, y, w: foto, h });
    ctx.globalAlpha = 1;
    const nome = Math.min(h * 0.31, larg * 0.075) * texto;
    const tx = x + foto + larg * 0.035;
    const reserva = pontos ? larg * 0.15 : 10;
    rotulo(p, { ...j, pos: '', time: '', rec: '' }, tx, y, x + larg - reserva - tx, nome, {
      centro: h, peso: venceu ? 700 : 500, corNome: venceu ? tema.texto : tema.apoio,
    });
    escrever(ctx, pontos, x + larg - larg * 0.075, y + h / 2 + nome * 0.48, larg * 0.13, nome * 1.35, {
      cor: venceu ? (brilho(tema.cartao) > 0.8 && brilho(cor) > 0.5 ? tema.texto : cor) : tema.apoio, peso: 800, lado: 'center',
    });
    if (!venceu) caixas[i] = { x, y, w: larg, h };
  };

  const jogo = (perdedor, fase, y) => {
    const j = lista[perdedor];
    const x = m + fase * (larg + vao);
    const [ganhos, perdas] = (j.placar || '').split(/\s*[-x]\s*/i);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y - altJogo / 2, larg, altJogo, 6);
    ctx.clip();
    lado(j.algoz, x, y - altJogo / 2, true, ganhos);
    lado(perdedor, x, y + 1.5, false, perdas);
    ctx.restore();
    return y;
  };

  // monta da final para as quartas, seguindo quem cada um venceu
  const ordem = [[[0, 1]]];
  for (let f = 1; f < fases; f++) {
    ordem.unshift(ordem[0].flat().map(v => {
      const inicio = 2 ** f;
      return [v, lista.findIndex((j, i) => i >= inicio && i < inicio * 2 && j.algoz === v)];
    }));
  }
  ordem.forEach((jogos, f) => {
    const bloco = passo * 2 ** f;
    meios[f] = jogos.map(([, perdedor], k) => jogo(perdedor, f, y0 + 34 + bloco * (k + 0.5)));
    const nomes = ['Final', 'Semifinal', 'Quartas'];
    escrever(ctx, t(nomes[fases - 1 - f]), m + f * (larg + vao), meios[f][0] - altJogo / 2 - 12, larg, Math.max(20, larg * 0.055), {
      cor: tema.apoio, peso: 500,
    });
  });

  ctx.strokeStyle = tema.linha;
  ctx.lineWidth = 2;
  for (let f = 0; f < fases - 1; f++) {
    meios[f].forEach((y, k) => {
      const x = m + f * (larg + vao) + larg;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + vao / 2, y);
      ctx.lineTo(x + vao / 2, meios[f + 1][k >> 1]);
      ctx.lineTo(x + vao, meios[f + 1][k >> 1]);
      ctx.stroke();
    });
  }

  const [campeao] = lista;
  const nome = (deitado ? Math.min(46, larg * 0.115) : Math.min(W * 0.05, cartao.h * 0.135)) * texto;
  const altFaixa = nome * 3.4;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cartao.x, cartao.y, cartao.w, cartao.h, 6);
  ctx.clip();
  arte(p, campeao, { ...cartao, h: cartao.h - altFaixa });
  ctx.fillStyle = cor;
  ctx.fillRect(cartao.x, cartao.y + cartao.h - altFaixa, cartao.w, altFaixa);
  ctx.restore();
  const tinta = corNaFaixa(p);
  const tx = cartao.x + nome * 0.6;
  const tw = cartao.w - nome * 1.2;
  const ty = cartao.y + cartao.h - altFaixa;
  escrever(ctx, campeao.pos && t('1º lugar'), tx, ty + nome * 0.92, tw, nome * 0.5, { cor: tinta, peso: 500 });
  escrever(ctx, campeao.nome, tx, ty + nome * 1.98, tw, nome, { cor: tinta, peso: 700, largura: MEDIA });
  escrever(ctx, legenda(campeao), tx, ty + nome * 2.75, tw, nome * 0.55, { cor: tinta });
  caixas[0] = cartao;
  rodape(p, m, base, w);
  return caixas;
}

// cada modelo desenha o painel inteiro e devolve as áreas clicáveis, na ordem dos jogadores
export const MODELOS = {
  laminas: { nome: 'Lâminas', tema: 'noite', desenhar: laminas },
  podio: { nome: 'Pódio', tema: 'claro', desenhar: podio },
  capa: { nome: 'Capa', tema: 'roxo', desenhar: capa },
  chave: { nome: 'Chave', tema: 'gelo', desenhar: chave },
  mosaico: { nome: 'Mosaico', tema: 'vermelho', desenhar: mosaico },
  grade: { nome: 'Grade', tema: 'claro', desenhar: grade },
};

export function desenhar(canvas, est, redesenhar) {
  const [W, H] = TELAS[est.tela];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  const tema = TEMAS[est.fundo];
  ctx.fillStyle = tema.fundo;
  ctx.fillRect(0, 0, W, H);
  return MODELOS[est.layout].desenhar({
    ctx, est, W, H, tema, redesenhar,
    cor: est.cor,
    texto: est.texto / 100,
    story: est.tela === 'story',
    lista: est.lista.slice(0, est.top),
  });
}
