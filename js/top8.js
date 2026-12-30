import { TELAS, MODELOS, ESTILOS, desenhar, imagem, carregando, medida } from './painel.js';
import { JOGOS } from './cartas.js';

const CHAVE = 'top8';
const POSICOES = [1, 2, 3, 3, 5, 5, 5, 5, 9, 9, 9, 9, 9, 9, 9, 9];
const $ = s => document.querySelector(s);

const vaga = i => ({
  nome: '', deck: '', pos: String(POSICOES[i]), rec: '', time: '',
  jogo: '', carta: '', arte: '', artista: '', zoom: 100, x: 50, y: 50,
});

function novo() {
  return {
    jogo: 'magic', exemplo: false, evento: '', formato: '', data: '', local: '', jogadores: '', canto: 'Top 8', rodape: '',
    top: 8, layout: 'podio', tela: 'paisagem', fundo: 'claro', estilo: 'cimitarra',
    cor: '#2449b0', texto: 100, creditos: 'rodape', arquivo: 'png', logo: '',
    lista: POSICOES.map((_, i) => vaga(i)),
  };
}

function exemplo(jogo = 'magic') {
  const e = novo();
  const [formato, jogadores] = JOGOS[jogo].exemplo;
  Object.assign(e, {
    jogo, formato, exemplo: true, evento: 'Torneio de exemplo', local: 'Sua loja', jogadores: '32',
    data: new Date().toLocaleDateString('sv'),
  });
  jogadores.forEach(([nome, deck, carta], i) => Object.assign(e.lista[i], { nome, deck, carta }));
  return e;
}

const visual = ({ layout, tela, fundo, estilo, cor, texto, creditos, arquivo, logo }) => (
  { layout, tela, fundo, estilo, cor, texto, creditos, arquivo, logo });

function usarArte(j, jogo, a) {
  const [x, y, w, h] = JOGOS[jogo]?.janela || [0, 0, 1, 1];
  Object.assign(j, {
    jogo, carta: a.carta, arte: a.arte, artista: a.artista,
    zoom: 100, x: Math.round((x + w / 2) * 100), y: Math.round((y + h / 2) * 100),
  });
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
let caixas = [];
let quadro = 0;
let salvar = 0;
let baixarDepois = false;

const canvas = $('#painel');
const aviso = $('#aviso');

function avisar(texto = '') {
  aviso.textContent = texto;
}

function redesenhar(falhou) {
  if (typeof falhou === 'string') avisar('Uma das imagens não carregou. Escolha a arte de novo.');
  cancelAnimationFrame(quadro);
  quadro = requestAnimationFrame(() => {
    caixas = desenhar(canvas, est, redesenhar);
    if (baixarDepois && !carregando()) baixar();
    const nomes = est.lista.slice(0, est.top).filter(j => j.nome).map(j => `${j.pos} ${j.nome}, ${j.deck}`);
    canvas.setAttribute('aria-label', `${est.evento}. ${nomes.join('; ')}`);
  });
}

function mudou() {
  redesenhar();
  clearTimeout(salvar);
  salvar = setTimeout(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(est));
    } catch {
      avisar('Sem espaço para salvar neste navegador. Baixe o painel antes de sair.');
    }
  }, 300);
}

async function completarArtes() {
  const faltam = est.lista.filter(j => j.carta && !j.arte);
  if (!faltam.length) return;
  const atual = est;
  const { jogo } = est;
  const nomes = [...new Set(faltam.map(j => j.carta))];
  try {
    const achadas = await JOGOS[jogo].porNome(nomes);
    if (atual !== est || jogo !== est.jogo) return;
    const erradas = nomes.filter((_, i) => !achadas[i]);
    for (const j of faltam) {
      const a = achadas[nomes.indexOf(j.carta)];
      if (a) usarArte(j, jogo, a);
    }
    if (erradas.length) avisar(`Cartas não encontradas: ${erradas.join(', ')}. Confira o nome ou busque a arte.`);
    montarJogadores();
    mudou();
  } catch (e) {
    avisar(e.message);
  }
}

function preencherCampos() {
  for (const campo of document.querySelectorAll('[data-campo]')) {
    campo.value = est[campo.dataset.campo];
  }
  $('#valor-texto').textContent = `${est.texto}%`;
  $('#tirar-logo').hidden = !est.logo;
  for (const r of document.querySelectorAll('[name=jogo]')) r.checked = r.value === est.jogo;
  $('#formatos').replaceChildren(...JOGOS[est.jogo].formatos.map(f => new Option(f, f)));
  montarJogadores();
}

function rotular(det, j, i) {
  det.querySelector('.lugar').textContent = j.pos || i + 1;
  det.querySelector('.quem').textContent = j.nome || `Jogador ${i + 1}`;
  det.querySelector('.qual').textContent = j.deck;
}

function montarJogadores() {
  const area = $('#jogadores');
  const aberto = [...area.children].findIndex(d => d.open);
  const itens = est.lista.slice(0, est.top).map((j, i) => {
    const det = $('#modelo-jogador').content.firstElementChild.cloneNode(true);
    det.open = i === aberto;
    rotular(det, j, i);
    for (const campo of det.querySelectorAll('[data-j]')) {
      const chave = campo.dataset.j;
      campo.value = j[chave];
      campo.addEventListener('input', () => {
        est.exemplo = false;
        j[chave] = campo.type === 'range' ? Number(campo.value) : campo.value;
        rotular(det, j, i);
        mudou();
      });
    }
    const botao = det.querySelector('.arte');
    if (j.arte) botao.querySelector('img').src = j.arte;
    else botao.querySelector('img').remove();
    botao.querySelector('span').textContent = j.arte ? j.carta : 'Escolher arte';
    botao.addEventListener('click', () => abrirBusca(i));
    return det;
  });
  area.replaceChildren(...itens);
}

function abrirAba(aba) {
  for (const b of document.querySelectorAll('[role=tab]')) {
    const ativa = b === aba;
    b.setAttribute('aria-selected', ativa);
    b.tabIndex = ativa ? 0 : -1;
    document.getElementById(b.getAttribute('aria-controls')).hidden = !ativa;
  }
}

const abas = [...document.querySelectorAll('[role=tab]')];
abas.forEach((aba, i) => {
  aba.addEventListener('click', () => abrirAba(aba));
  aba.addEventListener('keydown', e => {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!passo) return;
    const outra = abas[(i + passo + abas.length) % abas.length];
    abrirAba(outra);
    outra.focus();
  });
});

for (const campo of document.querySelectorAll('[data-campo]')) {
  campo.addEventListener('input', () => {
    const chave = campo.dataset.campo;
    const antes = est.top;
    if (campo.closest('#evento')) est.exemplo = false;
    est[chave] = ['top', 'texto'].includes(chave) ? Number(campo.value) : campo.value;
    if (chave === 'top') {
      if (est.canto === `Top ${antes}`) {
        est.canto = `Top ${est.top}`;
        $('[data-campo=canto]').value = est.canto;
      }
      montarJogadores();
    }
    if (chave === 'texto') $('#valor-texto').textContent = `${est.texto}%`;
    mudou();
  });
}

for (const r of document.querySelectorAll('[name=jogo]')) {
  r.addEventListener('change', () => {
    if (est.exemplo) est = { ...exemplo(r.value), ...visual(est) };
    else est.jogo = r.value;
    avisar();
    preencherCampos();
    mudou();
    completarArtes();
  });
}

// colar classificação

$('#aplicar').addEventListener('click', () => {
  const linhas = $('#colar').value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 16);
  if (linhas.length < 2) {
    avisar('Cole pelo menos duas linhas, uma por jogador.');
    return;
  }
  avisar();
  est.exemplo = false;
  est.lista = POSICOES.map((_, i) => vaga(i));
  linhas.forEach((l, i) => {
    const [nome = '', deck = '', carta = ''] = l.split(/[;\t]/).map(p => p.trim());
    Object.assign(est.lista[i], { nome, deck, carta });
  });
  if (/^Top \d+$/.test(est.canto)) est.canto = `Top ${linhas.length}`;
  est.top = linhas.length;
  $('#colar').value = '';
  $('#colar').closest('details').open = false;
  preencherCampos();
  mudou();
  completarArtes();
});

$('#limpar').addEventListener('click', () => {
  if (!confirm('Apagar os dados do evento e dos jogadores?')) return;
  est = { ...novo(), ...visual(est), jogo: est.jogo };
  avisar();
  preencherCampos();
  mudou();
});

// imagens do computador

function reduzir(arquivo, lado, tipo) {
  return new Promise((ok, erro) => {
    const img = new Image();
    img.onload = () => {
      const e = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * e);
      c.height = Math.round(img.naturalHeight * e);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      ok(c.toDataURL(tipo, 0.86));
    };
    img.onerror = () => erro(new Error('Não consegui abrir essa imagem. Use PNG, JPG ou WebP.'));
    img.src = URL.createObjectURL(arquivo);
  });
}

$('#logo').addEventListener('change', async e => {
  const [arquivo] = e.target.files;
  e.target.value = '';
  if (!arquivo) return;
  try {
    est.logo = await reduzir(arquivo, 500, 'image/png');
    $('#tirar-logo').hidden = false;
    mudou();
  } catch (erro) {
    avisar(erro.message);
  }
});

$('#tirar-logo').addEventListener('click', () => {
  est.logo = '';
  $('#tirar-logo').hidden = true;
  mudou();
});

// busca de arte

const busca = $('#busca');
const resultados = $('#resultados');
const estadoBusca = $('#estado-busca');
const mais = $('#mais');
let alvo = 0;
let pedido = 0;
let proximos = null;

function abrirBusca(i) {
  alvo = i;
  const j = est.lista[i];
  $('#busca-titulo').textContent = `Arte de ${j.nome || `Jogador ${i + 1}`}`;
  $('#termo').value = j.jogo === est.jogo ? j.carta : '';
  $('#termo').placeholder = JOGOS[est.jogo].dica;
  resultados.replaceChildren();
  estadoBusca.textContent = '';
  mais.hidden = true;
  busca.showModal();
  $('#termo').select();
  if ($('#termo').value) procurar($('#termo').value);
}

function escolher(a, jogo = est.jogo) {
  est.exemplo = false;
  usarArte(est.lista[alvo], jogo, a);
  busca.close();
  avisar();
  montarJogadores();
  mudou();
}

function listar({ itens, mais: seguinte }) {
  proximos = seguinte;
  mais.hidden = !seguinte;
  resultados.append(...itens.map(a => {
    const b = document.createElement('button');
    b.type = 'button';
    const img = document.createElement('img');
    img.crossOrigin = 'anonymous';
    img.className = est.jogo;
    img.loading = 'lazy';
    img.alt = '';
    img.src = a.mini;
    const nome = document.createElement('strong');
    nome.textContent = a.carta;
    const info = document.createElement('span');
    info.textContent = [a.artista, a.edicao].filter(Boolean).join(' · ');
    b.append(img, nome, info);
    b.addEventListener('click', () => escolher(a));
    return b;
  }));
}

async function procurar(texto) {
  const meu = ++pedido;
  resultados.replaceChildren();
  mais.hidden = true;
  estadoBusca.textContent = 'Buscando…';
  try {
    const r = await JOGOS[est.jogo].buscar(texto) || { itens: [] };
    if (meu !== pedido) return;
    estadoBusca.textContent = r.itens.length ? '' : 'Nenhuma carta encontrada. Confira o nome ou tente só uma parte dele.';
    listar(r);
  } catch (e) {
    if (meu === pedido) estadoBusca.textContent = e.message;
  }
}

$('#form-busca').addEventListener('submit', e => {
  e.preventDefault();
  const texto = $('#termo').value.trim();
  if (texto) procurar(texto);
});

mais.addEventListener('click', async () => {
  const meu = pedido;
  mais.disabled = true;
  try {
    const r = await proximos();
    if (meu === pedido) listar(r);
  } catch (e) {
    estadoBusca.textContent = e.message;
  }
  mais.disabled = false;
});

$('#fechar-busca').addEventListener('click', () => busca.close());

$('#propria').addEventListener('change', async e => {
  const [arquivo] = e.target.files;
  e.target.value = '';
  if (!arquivo) return;
  try {
    escolher({ carta: 'Imagem própria', arte: await reduzir(arquivo, 1200, 'image/jpeg'), artista: '' }, '');
  } catch (erro) {
    estadoBusca.textContent = erro.message;
  }
});

// arrastar a arte no preview

let arraste = null;

function caixaEm(e) {
  const r = canvas.getBoundingClientRect();
  const escala = canvas.width / r.width;
  const x = (e.clientX - r.left) * escala;
  const y = (e.clientY - r.top) * escala;
  // na capa as caixas menores ficam por cima, então procura de trás para frente
  const i = caixas.findLastIndex(c => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h);
  return { i, escala };
}

canvas.addEventListener('pointerdown', e => {
  if (e.button) return;
  const { i, escala } = caixaEm(e);
  if (i < 0) return;
  const j = est.lista[i];
  arraste = { i, escala, px: e.clientX, py: e.clientY, x: j.x, y: j.y, moveu: false };
  if (e.pointerType !== 'touch') canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', e => {
  if (!arraste) {
    canvas.style.cursor = caixaEm(e).i < 0 ? '' : 'grab';
    return;
  }
  if (e.pointerType === 'touch') return;
  const dx = (e.clientX - arraste.px) * arraste.escala;
  const dy = (e.clientY - arraste.py) * arraste.escala;
  if (Math.hypot(dx, dy) > 6) arraste.moveu = true;
  if (!arraste.moveu) return;
  canvas.style.cursor = 'grabbing';
  const j = est.lista[arraste.i];
  if (!medida(j)) return;
  const [largura, altura] = medida(j);
  const limitar = v => Math.min(100, Math.max(0, v));
  j.x = limitar(arraste.x - (dx / largura) * 100);
  j.y = limitar(arraste.y - (dy / altura) * 100);
  est.exemplo = false;
  mudou();
});

canvas.addEventListener('pointerup', () => {
  if (!arraste) return;
  const { i, moveu } = arraste;
  arraste = null;
  canvas.style.cursor = 'grab';
  if (moveu) {
    montarJogadores();
    return;
  }
  abrirAba($('#aba-jogadores'));
  const itens = [...$('#jogadores').children];
  itens.forEach((d, k) => { d.open = k === i; });
  itens[i].scrollIntoView({ block: 'nearest' });
});

canvas.addEventListener('pointercancel', () => { arraste = null; });

// download

function baixar() {
  baixarDepois = carregando();
  if (baixarDepois) {
    avisar('Carregando as artes. O download começa em seguida.');
    return;
  }
  desenhar(canvas, est, redesenhar);
  const nome = (est.evento || 'top8').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'top8';
  const jpg = est.arquivo === 'jpg';
  canvas.toBlob(blob => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${nome}.${est.arquivo}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    avisar(`Painel baixado: ${TELAS[est.tela].join(' × ')}, ${(blob.size / 1048576).toFixed(1).replace('.', ',')} MB.`);
  }, jpg ? 'image/jpeg' : 'image/png', 0.9);
}

$('#baixar').addEventListener('click', baixar);

for (const [campo, opcoes] of [['layout', MODELOS], ['estilo', ESTILOS]]) {
  $(`[data-campo=${campo}]`).append(...Object.entries(opcoes).map(([v, o]) => new Option(o.nome, v)));
}
preencherCampos();
completarArtes();
est.lista.forEach(j => imagem(j.arte, redesenhar));
Promise.all(['700 40px Grenze', '400 20px "Alegreya Sans"', '500 20px "Alegreya Sans"', '700 20px "Alegreya Sans"']
  .map(f => document.fonts.load(f, 'Aãő'))).finally(redesenhar);
