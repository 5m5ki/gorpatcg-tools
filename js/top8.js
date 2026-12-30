import { TELAS, TEMAS, MODELOS, ALGOZES, vagasNaChave, desenhar, imagem, carregando, medida } from './painel.js';
import { JOGOS } from './cartas.js';
import { local, registrar, t, traduzir } from './idioma.js';

registrar({
  en: {
    'Gerador de Top 8 · Cimitarra Astral': 'Top 8 generator · Cimitarra Astral',
    'Gerador de Top 8': 'Top 8 generator',
    'Exportar PNG': 'Export PNG',
    'Clique em um jogador para editar. Arraste a arte para reposicionar.': 'Click a player to edit. Drag the art to reposition it.',
    Prévia: 'Preview',
    'Partes do painel': 'Panel sections',
    Evento: 'Event',
    Jogadores: 'Players',
    Visual: 'Design',
    'Nome do evento': 'Event name',
    Formato: 'Format',
    Data: 'Date',
    Local: 'Venue',
    'Nº de jogadores': 'Attendance',
    'Título curto': 'Short title',
    Rodapé: 'Footer',
    'Site, @ da loja, próxima data': 'Website, store handle, next date',
    'Começar do zero': 'Start over',
    Mostrar: 'Show',
    'Colar classificação': 'Paste standings',
    'Uma linha por jogador: nome; deck; carta': 'One line per player: name; deck; card',
    'Substituir jogadores': 'Replace players',
    Modelo: 'Layout',
    Tamanho: 'Size',
    'Paisagem, 1920 × 1080': 'Landscape, 1920 × 1080',
    'Quadrado, 1600 × 1600': 'Square, 1600 × 1600',
    Fundo: 'Background',
    'Cor de destaque': 'Accent color',
    'Tamanho do texto': 'Text size',
    'Logo da loja': 'Store logo',
    'Enviar logo': 'Upload logo',
    'Remover logo': 'Remove logo',
    'Fundo branco na logo': 'White plate behind the logo',
    Nome: 'Name',
    'Perdeu para': 'Lost to',
    Placar: 'Score',
    'Mais opções': 'More options',
    Posição: 'Place',
    Campanha: 'Record',
    'Time ou @': 'Team or handle',
    Fechar: 'Close',
    Buscar: 'Search',
    'Usar imagem minha': 'Use my own image',
    'Mostrar mais': 'Show more',
    'Nome da carta': 'Card name',
    'Arrastar {nome}': 'Drag {nome}',
    Pódio: 'Podium',
    Capa: 'Cover',
    Chave: 'Bracket',
    Mosaico: 'Mosaic',
    Grade: 'Grid',
    Noite: 'Night',
    Claro: 'Light',
    Gelo: 'Ice',
    Roxo: 'Purple',
    Vermelho: 'Red',
    'Torneio de exemplo': 'Sample tournament',
    'Sua loja': 'Your store',
    'Jogador {n}': 'Player {n}',
    'Arte de {nome}': 'Art for {nome}',
    'Escolher arte': 'Choose art',
    'Imagem própria': 'My own image',
    'Uma das imagens não carregou. Escolha a arte de novo.': 'One of the images did not load. Choose the art again.',
    'Sem espaço para salvar neste navegador. Exporte o painel antes de sair.': 'No space to save in this browser. Export the panel before you leave.',
    'Cartas não encontradas: {nomes}. Confira o nome ou busque a arte.': 'Cards not found: {nomes}. Check the name or search for the art.',
    'Cole pelo menos duas linhas, uma por jogador.': 'Paste at least two lines, one per player.',
    'Apagar os dados do evento e dos jogadores?': 'Clear the event and player details?',
    'Não consegui abrir essa imagem. Use PNG, JPG ou WebP.': 'Could not open that image. Use PNG, JPG or WebP.',
    'Buscando…': 'Searching…',
    'De qual jogo é o torneio?': 'Which game is the tournament?',
    'A escolha define os exemplos e as artes das cartas. Para trocar, recarregue a página.':
      'This sets the sample and the card art. To switch games, reload the page.',
    'Continuar painel salvo': 'Continue saved panel',
    'Nenhuma carta encontrada. Confira o nome ou tente só uma parte dele.': 'No cards found. Check the name or try just part of it.',
    'Carregando as artes. O download começa em seguida.': 'Loading the art. The download starts right after.',
    'Painel exportado: {tamanho}, {mb} MB.': 'Panel exported: {tamanho}, {mb} MB.',
  },
});

const CHAVE = 'painel-';
const LOGO = 'logo';
const VAGAS = 16;
const EMPATES = '1 2 3 3 5 5 5 5 9 9 9 9 9 9 9 9';
const $ = s => document.querySelector(s);

const vaga = i => ({
  nome: '', deck: '', pos: String(i + 1), rec: '', time: '',
  jogo: '', carta: '', arte: '', artista: '', zoom: 100, x: 50, y: 50,
  algoz: ALGOZES[i] ?? null, placar: '',
});

function novo() {
  return {
    jogo: 'magic', exemplo: false, evento: '', formato: '', data: '', local: '', jogadores: '', canto: 'Top 8', rodape: '',
    top: 8, layout: 'podio', tela: 'paisagem', fundo: 'noite',
    cor: TEMAS.noite.destaque, texto: 100, placa: false,
    lista: Array.from({ length: VAGAS }, (_, i) => vaga(i)),
  };
}

function sortear(itens, n) {
  const resto = [...itens];
  return Array.from({ length: n }, () => resto.splice(Math.floor(Math.random() * resto.length), 1)[0]);
}

function exemplo(jogo = 'magic') {
  const e = novo();
  const { formato, jogadores, decks } = JOGOS[jogo].exemplo;
  const nomes = sortear(jogadores, 8);
  Object.assign(e, {
    jogo, formato: t(formato), exemplo: true, evento: t('Torneio de exemplo'), local: t('Sua loja'), jogadores: '32',
    data: new Date().toLocaleDateString('sv'),
  });
  const placares = ['', '2-1', '2-0', '2-1', '2-1', '2-0', '2-1', '2-0'];
  sortear(decks, 8).forEach(([deck, carta], i) => Object.assign(e.lista[i], {
    nome: nomes[i], deck, carta, placar: placares[i],
  }));
  return e;
}

const visual = ({ layout, tela, fundo, cor, texto, placa, logo }) => (
  { layout, tela, fundo, cor, texto, placa, logo });

function usarArte(j, jogo, a) {
  const [x, y, w, h] = JOGOS[jogo]?.janela || [0, 0, 1, 1];
  Object.assign(j, {
    jogo, carta: a.carta, arte: a.arte, artista: a.artista,
    zoom: 100, x: Math.round((x + w / 2) * 100), y: Math.round((y + h / 2) * 100),
  });
}

// cada jogo guarda o próprio painel; exemplo sem edição volta sorteado de novo
function lerSalvo(jogo) {
  try {
    return JSON.parse(localStorage.getItem(CHAVE + jogo));
  } catch {
    return null;
  }
}

function abrirJogo(jogo) {
  const salvo = lerSalvo(jogo);
  if (!salvo) return exemplo(jogo);
  // painéis salvos antes de sair o modelo Lâminas e as posições empatadas
  if (!MODELOS[salvo.layout]) Object.assign(salvo, { layout: 'podio', fundo: 'noite', cor: TEMAS.noite.destaque });
  if (salvo.lista.map(j => j.pos).join(' ') === EMPATES) salvo.lista.forEach((j, i) => { j.pos = String(i + 1); });
  return salvo.exemplo ? { ...exemplo(jogo), ...visual(salvo) } : { ...novo(), ...salvo };
}

let est = exemplo();
est.logo = localStorage.getItem(LOGO) || '';
let caixas = [];
let quadro = 0;
let salvar = 0;
let exportarDepois = false;

const canvas = $('#painel');
const aviso = $('#aviso');

function avisar(texto = '') {
  aviso.textContent = texto;
}

function redesenhar(falhou) {
  if (typeof falhou === 'string') avisar(t('Uma das imagens não carregou. Escolha a arte de novo.'));
  cancelAnimationFrame(quadro);
  quadro = requestAnimationFrame(() => {
    caixas = desenhar(canvas, est, redesenhar);
    if (exportarDepois && !carregando()) exportar(exportarDepois);
    const nomes = est.lista.slice(0, est.top).filter(j => j.nome).map(j => `${j.pos} ${j.nome}, ${j.deck}`);
    canvas.setAttribute('aria-label', `${est.evento}. ${nomes.join('; ')}`);
  });
}

function mudou() {
  redesenhar();
  clearTimeout(salvar);
  salvar = setTimeout(() => {
    try {
      localStorage.setItem(CHAVE + est.jogo, JSON.stringify({ ...est, logo: undefined }));
    } catch {
      avisar(t('Sem espaço para salvar neste navegador. Exporte o painel antes de sair.'));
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
    if (erradas.length) avisar(t('Cartas não encontradas: {nomes}. Confira o nome ou busque a arte.', { nomes: erradas.join(', ') }));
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
  $('#placa').checked = est.placa;
  mostrarLogo();
  $('#formatos').replaceChildren(...JOGOS[est.jogo].formatos.map(f => new Option(t(f), t(f))));
  montarJogadores();
}

function mostrarLogo() {
  $('#tirar-logo').hidden = !est.logo;
  $('.placa').hidden = !est.logo;
}

function rotular(det, j, i) {
  det.querySelector('.lugar').textContent = j.pos || i + 1;
  det.querySelector('.quem').textContent = j.nome || t('Jogador {n}', { n: i + 1 });
  det.querySelector('.qual').textContent = j.deck;
}

function montarChave(det, j, i) {
  const fora = est.layout !== 'chave' || !i || i >= vagasNaChave(est.top);
  for (const campo of det.querySelectorAll('.so-chave')) campo.hidden = fora;
  if (fora) return;
  const fase = 2 ** Math.floor(Math.log2(i));
  const escolha = det.querySelector('.algoz');
  escolha.replaceChildren(...est.lista.slice(0, fase).map((v, k) => new Option(v.nome || t('Jogador {n}', { n: k + 1 }), k)));
  escolha.value = j.algoz;
  escolha.addEventListener('change', () => {
    // cada um só vence um jogo por fase, então troca com quem estava lá
    const novo = Number(escolha.value);
    const outro = est.lista.slice(fase, fase * 2).find(v => v.algoz === novo);
    outro.algoz = j.algoz;
    j.algoz = novo;
    est.exemplo = false;
    montarJogadores();
    mudou();
  });
}

// posição, adversário e placar são da vaga; o resto vai com o jogador
function reordenar(ordem) {
  const antes = est.lista;
  est.lista = antes.map((v, i) => {
    const { pos, algoz, placar } = v;
    return { ...antes[ordem[i] ?? i], pos, algoz, placar };
  });
  est.exemplo = false;
  montarJogadores();
  mudou();
}

function montarArraste(det, i) {
  const area = $('#jogadores');
  const linha = det.querySelector('summary');
  const alca = det.querySelector('.alca');
  let inicio = null;
  let movendo = false;
  det.dataset.i = i;
  alca.setAttribute('aria-label', t('Arrastar {nome}', { nome: est.lista[i].nome || t('Jogador {n}', { n: i + 1 }) }));

  const numerar = () => [...area.children].forEach((d, k) => {
    d.querySelector('.lugar').textContent = est.lista[k].pos || k + 1;
  });
  const ordem = () => [...area.children].map(d => Number(d.dataset.i));

  linha.addEventListener('pointerdown', e => {
    if (e.button || (e.pointerType !== 'mouse' && !alca.contains(e.target))) return;
    inicio = e.clientY;
    movendo = false;
    linha.setPointerCapture(e.pointerId);
  });
  linha.addEventListener('pointermove', e => {
    if (inicio === null) return;
    if (!movendo) {
      if (Math.abs(e.clientY - inicio) < 5) return;
      movendo = true;
      for (const d of area.children) d.open = false;
      det.classList.add('movendo');
    }
    // troca os vizinhos de lado, porque mover a própria linha solta o ponteiro
    const { previousElementSibling: cima, nextElementSibling: baixo } = det;
    const meio = d => d.getBoundingClientRect().top + d.offsetHeight / 2;
    if (cima && e.clientY < meio(cima)) det.after(cima);
    else if (baixo && e.clientY > meio(baixo)) det.before(baixo);
    numerar();
    const topo = matchMedia('(max-width: 900px)').matches ? $('.previa').getBoundingClientRect().bottom : 68;
    if (e.clientY > innerHeight - 50) scrollBy(0, 12);
    else if (e.clientY < topo + 30) scrollBy(0, -12);
  });
  const soltar = () => {
    if (inicio === null) return;
    inicio = null;
    if (movendo) setTimeout(() => reordenar(ordem()));
  };
  linha.addEventListener('pointerup', soltar);
  linha.addEventListener('pointercancel', soltar);
  linha.addEventListener('click', e => {
    if (movendo || alca.contains(e.target)) e.preventDefault();
  });
  alca.addEventListener('keydown', e => {
    const passo = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    const alvo = i + passo;
    if (!passo) return;
    e.preventDefault();
    if (alvo < 0 || alvo >= est.top) return;
    const nova = ordem();
    [nova[i], nova[alvo]] = [nova[alvo], nova[i]];
    reordenar(nova);
    area.children[alvo].querySelector('.alca').focus();
  });
}

function montarJogadores() {
  const area = $('#jogadores');
  const aberto = [...area.children].findIndex(d => d.open);
  const itens = est.lista.slice(0, est.top).map((j, i) => {
    const det = $('#modelo-jogador').content.firstElementChild.cloneNode(true);
    traduzir(det);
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
    montarChave(det, j, i);
    montarArraste(det, i);
    const botao = det.querySelector('.arte');
    if (j.arte) botao.querySelector('img').src = j.arte;
    else botao.querySelector('img').remove();
    botao.querySelector('span').textContent = j.arte ? j.carta : t('Escolher arte');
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
    if (chave === 'layout') est.fundo = MODELOS[est.layout].tema;
    if (chave === 'layout' || chave === 'fundo') {
      est.cor = TEMAS[est.fundo].destaque;
      preencherCampos();
    }
    if (chave === 'texto') $('#valor-texto').textContent = `${est.texto}%`;
    mudou();
  });
}

// escolha do jogo ao abrir

const escolha = $('#escolha');
for (const b of escolha.querySelectorAll('button')) {
  b.querySelector('small').hidden = lerSalvo(b.value)?.exemplo ?? true;
}
escolha.addEventListener('close', () => {
  est = { ...abrirJogo(escolha.returnValue || est.jogo), logo: est.logo };
  $('#jogo').textContent = JOGOS[est.jogo].nome;
  preencherCampos();
  redesenhar();
  completarArtes();
});

// colar classificação

$('#aplicar').addEventListener('click', () => {
  const linhas = $('#colar').value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 16);
  if (linhas.length < 2) {
    avisar(t('Cole pelo menos duas linhas, uma por jogador.'));
    return;
  }
  avisar();
  est.exemplo = false;
  est.lista = Array.from({ length: VAGAS }, (_, i) => vaga(i));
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
  if (!confirm(t('Apagar os dados do evento e dos jogadores?'))) return;
  est = { ...novo(), ...visual(est), jogo: est.jogo };
  avisar();
  preencherCampos();
  clearTimeout(salvar);
  localStorage.removeItem(CHAVE + est.jogo);
  redesenhar();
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
    img.onerror = () => erro(new Error(t('Não consegui abrir essa imagem. Use PNG, JPG ou WebP.')));
    img.src = URL.createObjectURL(arquivo);
  });
}

$('#logo').addEventListener('change', async e => {
  const [arquivo] = e.target.files;
  e.target.value = '';
  if (!arquivo) return;
  try {
    est.logo = await reduzir(arquivo, 600, 'image/png');
    localStorage.setItem(LOGO, est.logo);
    mostrarLogo();
    redesenhar();
  } catch (erro) {
    avisar(erro.message);
  }
});

$('#tirar-logo').addEventListener('click', () => {
  est.logo = '';
  localStorage.removeItem(LOGO);
  mostrarLogo();
  redesenhar();
});

$('#placa').addEventListener('change', e => {
  est.placa = e.target.checked;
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
  $('#busca-titulo').textContent = t('Arte de {nome}', { nome: j.nome || t('Jogador {n}', { n: i + 1 }) });
  $('#termo').value = j.jogo === est.jogo ? j.carta : '';
  $('#termo').placeholder = t(JOGOS[est.jogo].dica);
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
  estadoBusca.textContent = t('Buscando…');
  try {
    const r = await JOGOS[est.jogo].buscar(texto) || { itens: [] };
    if (meu !== pedido) return;
    estadoBusca.textContent = r.itens.length ? '' : t('Nenhuma carta encontrada. Confira o nome ou tente só uma parte dele.');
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
    escolher({ carta: t('Imagem própria'), arte: await reduzir(arquivo, 1200, 'image/jpeg'), artista: '' }, '');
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
  const i = caixas.findLastIndex(c => c && x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h);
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

// exportar

function exportar(tipo) {
  exportarDepois = carregando() && tipo;
  if (exportarDepois) {
    avisar(t('Carregando as artes. O download começa em seguida.'));
    return;
  }
  desenhar(canvas, est, redesenhar);
  const nome = (est.evento || 'top8').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'top8';
  canvas.toBlob(blob => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${nome}.${tipo}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    const mb = (blob.size / 1048576).toLocaleString(local(), { maximumFractionDigits: 1 });
    avisar(t('Painel exportado: {tamanho}, {mb} MB.', { tamanho: TELAS[est.tela].join(' × '), mb }));
  }, tipo === 'jpg' ? 'image/jpeg' : 'image/png', 0.9);
}

for (const b of document.querySelectorAll('[data-exportar]')) {
  b.addEventListener('click', () => exportar(b.dataset.exportar));
}

function preencherOpcoes() {
  for (const [campo, opcoes] of [['layout', MODELOS], ['fundo', TEMAS]]) {
    $(`[data-campo=${campo}]`).replaceChildren(...Object.entries(opcoes).map(([v, o]) => new Option(t(o.nome), v)));
  }
}

document.addEventListener('idioma', () => {
  if (est.exemplo) {
    const { evento, local: loja, formato } = exemplo(est.jogo);
    Object.assign(est, { evento, local: loja, formato });
  }
  avisar();
  preencherOpcoes();
  preencherCampos();
  mudou();
});

preencherOpcoes();
preencherCampos();
escolha.showModal();
est.lista.forEach(j => imagem(j.arte, redesenhar));
Promise.all(['500 20px Texto', '400 20px Texto', '700 20px Titulo', '800 20px Titulo'].map(f => document.fonts.load(f, 'Aãő'))).finally(redesenhar);
