import { JOGOS } from './cartas.js';

export const TELAS = {
  paisagem: [1920, 1080],
  quadrado: [1600, 1600],
  retrato: [1080, 1350],
  story: [1080, 1920],
};

const TEMAS = {
  claro: { fundo: '#f6f8fa', texto: '#14213d', apoio: '#4b5b78', vazio: '#c3cfdb' },
  noite: { fundo: '#0e1a33', texto: '#f1f5f9', apoio: '#a9b8d0', vazio: '#22355d' },
};

const TITULO = 'Grenze, serif';
const CORPO = '"Alegreya Sans", sans-serif';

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

export function textoSobre(cor) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(cor.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? '#14213d' : '#ffffff';
}

function escrever(ctx, texto, x, y, larg, tam, fonte, peso = 700) {
  if (!texto) return 0;
  const min = tam * 0.6;
  ctx.font = `${peso} ${tam}px ${fonte}`;
  while (ctx.measureText(texto).width > larg && tam > min) {
    tam -= 1;
    ctx.font = `${peso} ${tam}px ${fonte}`;
  }
  if (ctx.measureText(texto).width > larg) {
    while (texto.length > 1 && ctx.measureText(texto + '…').width > larg) texto = texto.slice(0, -1);
    texto = texto.trimEnd() + '…';
  }
  ctx.fillText(texto, x, y);
  return tam;
}

function quebrar(ctx, texto, larg, max, sep = ' ') {
  const linhas = [];
  let atual = '';
  for (const palavra of texto.split(sep)) {
    const teste = atual ? atual + sep + palavra : palavra;
    if (atual && ctx.measureText(teste).width > larg && linhas.length < max - 1) {
      linhas.push(atual);
      atual = palavra;
    } else {
      atual = teste;
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

function linhasIdeais(n, w, h, minimo = 1) {
  let melhor = 1;
  let erro = Infinity;
  for (let k = Math.min(minimo, n); k <= n; k++) {
    const e = Math.abs(Math.log((w / Math.ceil(n / k)) / (h / k) / 0.95));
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

function podio(n, x, y, w, h, vao) {
  const resto = n - 1;
  if (w > h * 1.2) {
    const p = resto < 2 ? 0.5 : resto < 4 ? 0.4 : 0.29;
    const larg = (w - vao) * p;
    return [{ x, y, w: larg, h }, ...emLinhas(resto, x + larg + vao, y, w - larg - vao, h, vao)];
  }
  const p = resto < 4 ? 0.5 : resto < 8 ? 0.36 : 0.27;
  const alt = (h - vao) * p;
  return [{ x, y, w, h: alt }, ...emLinhas(resto, x, y + alt + vao, w, h - alt - vao, vao)];
}

const medidas = new WeakMap();

// tamanho da arte já escalada, usado para arrastar no preview
export const medida = j => medidas.get(j);

function desenharArte(ctx, j, cx, tema, redesenhar, coberto = 0) {
  const { x, y, w, h } = cx;
  ctx.fillStyle = tema.vazio;
  ctx.fillRect(x, y, w, h);
  medidas.delete(j);
  const img = imagem(j.arte, redesenhar);
  if (!img) return;
  const [W, H] = [img.naturalWidth, img.naturalHeight];
  const [, , jw, jh] = JOGOS[j.jogo]?.janela || [0, 0, 1, 1];
  const visivel = h - coberto;
  const ideal = Math.max(w / (W * jw), visivel / (H * jh)) * (j.zoom / 100);
  const escala = Math.max(ideal, w / W, h / H);
  const iw = W * escala;
  const ih = H * escala;
  const dx = Math.max(w - iw, Math.min(0, w / 2 - (iw * j.x) / 100));
  const dy = Math.max(h - ih, Math.min(0, visivel / 2 - (ih * j.y) / 100));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + dx, y + dy, iw, ih);
  ctx.restore();
  medidas.set(j, [iw, ih]);
}

function desenharPosicao(ctx, j, cx, cor, grande) {
  if (!j.pos) return;
  const r = Math.min(cx.w, cx.h) * (grande ? 0.2 : 0.24);
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.moveTo(cx.x, cx.y);
  ctx.lineTo(cx.x + r * 1.2, cx.y);
  ctx.quadraticCurveTo(cx.x + r * 0.95, cx.y + r * 0.95, cx.x, cx.y + r * 1.1);
  ctx.fill();
  ctx.fillStyle = textoSobre(cor);
  ctx.textAlign = 'center';
  escrever(ctx, j.pos, cx.x + r * 0.42, cx.y + r * 0.66, r * 0.7, r * 0.72, TITULO);
}

// cada estilo pinta o fundo do texto e devolve a cor das letras
export const ESTILOS = {
  cimitarra: {
    nome: 'Cimitarra',
    pintar(ctx, { x, y, w, h }, faixa, cor) {
      const pe = y + h;
      const ponta = Math.min(w * 0.14, faixa * (w > h * 1.6 ? 0.4 : 0.7));
      for (const [meio, puxa, tinta] of [[0.62, -0.1, '#ffffff'], [0.66, 0.12, cor]]) {
        ctx.fillStyle = tinta;
        ctx.beginPath();
        ctx.moveTo(x, pe - faixa - ponta * 0.1);
        ctx.quadraticCurveTo(x + w * meio, pe - faixa + ponta * puxa, x + w, pe - faixa - ponta);
        ctx.lineTo(x + w, pe);
        ctx.lineTo(x, pe);
        ctx.fill();
      }
      return textoSobre(cor);
    },
  },
  moldura: {
    nome: 'Moldura',
    separado: true,
    pintar(ctx, { x, y, w, h }, faixa, cor) {
      ctx.fillStyle = cor;
      ctx.fillRect(x, y + h - faixa, w, faixa);
      return textoSobre(cor);
    },
  },
  cheia: {
    nome: 'Arte cheia',
    pintar(ctx, { x, y, w, h }, faixa) {
      const alt = faixa * 1.9;
      const g = ctx.createLinearGradient(0, y + h - alt, 0, y + h);
      g.addColorStop(0, 'rgba(8,14,30,0)');
      g.addColorStop(0.5, 'rgba(8,14,30,.72)');
      g.addColorStop(1, 'rgba(8,14,30,.94)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y + h - alt, w, alt);
      return '#ffffff';
    },
  },
};

function desenharCaixa(ctx, j, cx, est, tema, redesenhar, primeiro) {
  const { x, y, w, h } = cx;
  const escala = est.texto / 100;
  const base = Math.min(w * 0.105, h * (w > h * 1.6 ? 0.105 : 0.12)) * escala;
  const extra = [j.time, j.rec].filter(Boolean).join(' · ');
  const linhas = [
    [j.nome, base, TITULO, 700],
    [j.deck, base * 0.68, CORPO, 700],
    [extra, base * 0.56, CORPO, 500],
  ].filter(l => l[0]);
  const altTexto = linhas.reduce((s, l) => s + l[1] * 1.12, 0);
  const faixa = linhas.length ? altTexto + base * 0.5 : 0;
  const pe = y + h;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const estilo = ESTILOS[est.estilo];
  const arte = estilo.separado ? { x, y, w, h: h - faixa } : cx;
  desenharArte(ctx, j, arte, tema, redesenhar, estilo.separado ? 0 : faixa);

  if (faixa) ctx.fillStyle = estilo.pintar(ctx, cx, faixa, est.cor);
  ctx.textAlign = 'left';
  const margem = Math.max(12, w * 0.05);
  let ty = pe - faixa + base * 0.16;
  for (const [texto, tam, fonte, peso] of linhas) {
    ty += tam * 1.12;
    escrever(ctx, texto, x + margem, ty - tam * 0.2, w - margem * 2, tam, fonte, peso);
  }

  if (est.creditos === 'cartas' && j.artista) {
    ctx.save();
    ctx.translate(x + w - 6, y + 10);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 5;
    ctx.textAlign = 'left';
    escrever(ctx, j.artista, 0, 0, arte.h * 0.7, 15, CORPO, 500);
    ctx.restore();
  }

  desenharPosicao(ctx, j, cx, est.cor, primeiro);
  ctx.restore();
}

function desenharLogo(ctx, img, x, y, larg, alt) {
  const e = Math.min(larg / img.naturalWidth, alt / img.naturalHeight);
  const w = img.naturalWidth * e;
  const h = img.naturalHeight * e;
  ctx.drawImage(img, x, y + (alt - h) / 2, w, h);
  return w;
}

function detalhes(est) {
  const data = est.data && new Date(`${est.data}T12:00`).toLocaleDateString('pt-BR', { dateStyle: 'long' });
  const publico = est.jogadores && `${est.jogadores} jogadores`;
  return [est.formato, data, est.local, publico].filter(Boolean).join('  ·  ');
}

function rodape(ctx, est, lista, W, H, m, cor) {
  const artistas = [...new Set(lista.map(j => j.artista).filter(Boolean))];
  const direitos = [...new Set(lista.filter(j => j.arte).map(j => JOGOS[j.jogo]?.creditos).filter(Boolean))];
  const nomes = est.creditos === 'rodape' && artistas.length ? `Artes: ${artistas.join(', ')}` : '';
  const meio = est.rodape ? W * 0.36 : 0;
  ctx.fillStyle = cor;
  if (est.rodape) {
    ctx.textAlign = 'left';
    escrever(ctx, est.rodape, m, H - m * 0.62, meio - 20, 26, CORPO, 700);
  }
  ctx.textAlign = 'right';
  const larg = W - m * 2 - meio;
  ctx.font = `400 16px ${CORPO}`;
  const linhas = nomes ? quebrar(ctx, nomes, larg, 2) : [];
  linhas.push(...direitos);
  linhas.reverse().forEach((l, i) => escrever(ctx, l, W - m, H - m * 0.5 - i * 19, larg, 16, CORPO, 400));
}

function capa(ctx, est, lista, W, H, tema, redesenhar) {
  const deitado = W > H;
  const [primeiro, ...outros] = lista;
  const tiras = outros.slice(0, 7);
  const m = W * 0.035;
  const altPe = 76;
  const altTira = tiras.length ? H * (deitado ? 0.2 : 0.15) : 0;
  const fim = H - altPe - altTira;
  const cx = deitado ? { x: W * 0.36, y: 0, w: W * 0.64, h: fim } : { x: 0, y: 0, w: W, h: fim * 0.62 };
  desenharArte(ctx, primeiro, cx, tema, redesenhar, deitado ? 0 : fim * 0.1);

  const curva = (d, cor) => {
    ctx.fillStyle = cor;
    ctx.beginPath();
    if (deitado) {
      ctx.moveTo(0, 0);
      ctx.lineTo(W * 0.56, 0);
      ctx.quadraticCurveTo(W * (0.4 + d), fim * 0.45, W * 0.45, fim);
      ctx.lineTo(0, fim);
    } else {
      ctx.moveTo(0, fim * 0.55);
      ctx.quadraticCurveTo(W * 0.55, fim * (0.64 - d), W, fim * 0.44);
      ctx.lineTo(W, fim);
      ctx.lineTo(0, fim);
    }
    ctx.fill();
  };
  curva(0.035, '#ffffff');
  curva(0, est.cor);

  const cor = textoSobre(est.cor);
  const esc = est.texto / 100;
  const larg = deitado ? W * 0.385 : W - m * 2;
  const logo = imagem(est.logo, redesenhar);
  const topo = deitado ? 0 : fim * 0.6;
  let y = topo + m;
  if (logo) {
    desenharLogo(ctx, logo, m, y, larg * 0.6, H * 0.1);
    y += H * 0.115;
  }
  ctx.fillStyle = cor;
  ctx.textAlign = 'left';
  const tam = Math.min(W, H) * (deitado ? 0.2 : 0.15) * esc;
  if (est.canto) {
    y += escrever(ctx, est.canto, m, y + tam * 0.78, larg, tam, TITULO) * 0.98;
  }
  const tn = tam * 0.42;
  ctx.font = `700 ${tn}px ${TITULO}`;
  for (const linha of quebrar(ctx, est.evento, larg, 2)) {
    y += tn * 1.05;
    escrever(ctx, linha, m, y, larg, tn, TITULO);
  }
  const td = tam * 0.21;
  ctx.font = `500 ${td}px ${CORPO}`;
  y += td * 0.4;
  for (const linha of quebrar(ctx, detalhes(est), larg, 3, '  ·  ')) {
    y += td * 1.25;
    escrever(ctx, linha, m, y, larg, td, CORPO, 500);
  }

  const tv = tam * 0.4;
  const vx = deitado ? W * 0.5 : m;
  const vl = W - m - vx;
  const vy = deitado ? fim - tv * 0.95 : fim * 0.42;
  const sombra = ctx.createLinearGradient(0, vy - tv * 2.2, 0, vy + tv);
  sombra.addColorStop(0, 'rgba(8,14,30,0)');
  sombra.addColorStop(1, 'rgba(8,14,30,.88)');
  ctx.save();
  ctx.beginPath();
  if (deitado) {
    ctx.moveTo(W * 0.56, 0);
    ctx.quadraticCurveTo(W * 0.435, fim * 0.45, W * 0.45, fim);
    ctx.lineTo(W, fim);
    ctx.lineTo(W, 0);
  } else {
    ctx.moveTo(0, 0);
    ctx.lineTo(0, fim * 0.55);
    ctx.quadraticCurveTo(W * 0.55, fim * 0.605, W, fim * 0.44);
    ctx.lineTo(W, 0);
  }
  ctx.clip();
  ctx.fillStyle = sombra;
  ctx.fillRect(0, vy - tv * 2.2, W, H);
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = deitado ? 'right' : 'left';
  const ax = deitado ? W - m : m;
  escrever(ctx, [primeiro.pos && `${primeiro.pos}º`, primeiro.nome].filter(Boolean).join('  '), ax, vy, vl, tv, TITULO);
  escrever(ctx, primeiro.deck, ax, vy + tv * 0.62, vl, tv * 0.55, CORPO, 700);

  const caixas = tiras.map((_, i) => ({
    x: (W / tiras.length) * i, y: fim, w: W / tiras.length, h: altTira,
  }));
  caixas.forEach((c, i) => {
    const j = tiras[i];
    ctx.save();
    ctx.beginPath();
    ctx.rect(c.x, c.y, c.w, c.h);
    ctx.clip();
    desenharArte(ctx, j, c, tema, redesenhar);
    const g = ctx.createLinearGradient(0, c.y + c.h * 0.4, 0, c.y + c.h);
    g.addColorStop(0, 'rgba(8,14,30,0)');
    g.addColorStop(1, 'rgba(8,14,30,.92)');
    ctx.fillStyle = g;
    ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    escrever(ctx, j.deck || j.nome, c.x + 10, c.y + c.h - 14, c.w - 20, Math.min(c.w * 0.125, 34) * esc, CORPO, 700);
    desenharPosicao(ctx, j, c, est.cor, false);
    ctx.restore();
  });
  ctx.fillStyle = est.cor;
  ctx.fillRect(0, fim - 3, W, 6);
  rodape(ctx, est, lista, W, H, 40, tema.apoio);
  return [cx, ...caixas];
}

function comCabecalho(montar, destaque) {
  return (ctx, est, lista, W, H, tema, redesenhar) => {
    const largo = W > 1200;
    const story = H > W * 1.5;
    const m = Math.round(Math.min(W, H) * 0.052);
    const topo = story ? 130 : m * 0.8;
    const altCab = largo ? 118 : 112;
    let tx = m;
    const logo = imagem(est.logo, redesenhar);
    if (logo) tx += desenharLogo(ctx, logo, m, topo, W * 0.2, altCab) + 26;

    ctx.fillStyle = tema.texto;
    ctx.textAlign = 'right';
    escrever(ctx, est.canto, W - m, topo + 74, W * 0.3, largo ? 92 : 70, TITULO);
    const usado = est.canto ? Math.min(ctx.measureText(est.canto).width, W * 0.3) + 40 : 0;
    const livre = W - m - tx - usado;
    ctx.textAlign = 'left';
    escrever(ctx, est.evento, tx, topo + 62, livre, largo ? 70 : 56, TITULO);
    ctx.fillStyle = tema.apoio;
    escrever(ctx, detalhes(est), tx, topo + 104, largo ? livre : W - m - tx, largo ? 30 : 27, CORPO, 500);

    const y = topo + altCab + 22;
    const caixas = montar(lista.length, m, y, W - m * 2, H - y - (story ? 190 : m + 44), 16);
    caixas.forEach((c, i) => desenharCaixa(ctx, lista[i], c, est, tema, redesenhar, destaque && i === 0));
    rodape(ctx, est, lista, W, story ? H - 100 : H, m, tema.apoio);
    return caixas;
  };
}

// cada modelo desenha o painel inteiro e devolve as caixas clicáveis, na ordem dos jogadores
export const MODELOS = {
  podio: { nome: 'Pódio', desenhar: comCabecalho(podio, true) },
  grade: { nome: 'Grade', desenhar: comCabecalho(emLinhas, false) },
  capa: { nome: 'Capa de vídeo', desenhar: capa },
};

export function desenhar(canvas, est, redesenhar) {
  const [W, H] = TELAS[est.tela];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  const tema = TEMAS[est.fundo];
  ctx.fillStyle = tema.fundo;
  ctx.fillRect(0, 0, W, H);
  return MODELOS[est.layout].desenhar(ctx, est, est.lista.slice(0, est.top), W, H, tema, redesenhar);
}
