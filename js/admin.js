import { ARQUIVO, carregar, classificar, hoje, placar, pontuar, semAcento } from './banco.js';
import { JOGOS } from './cartas.js';
import { local, registrar, t } from './idioma.js';
import { gravar, ler, letra } from './planilha.js';

registrar({
  en: {
    'Ligas e torneios · Cimitarra Astral': 'Leagues and tournaments · Cimitarra Astral',
    'Ligas e torneios': 'Leagues and tournaments',
    'Tipo de registro': 'Record type',
    Publicar: 'Publish',
    'Publicando…': 'Publishing…',
    Ligas: 'Leagues',
    Torneios: 'Tournaments',
    'Chave do GitHub': 'GitHub key',
    'Só é preciso para publicar daqui. Crie uma chave que alcance apenas o repositório gorpatcg-tools, com a permissão Contents em leitura e escrita.':
      'Only needed to publish from here. Create a key limited to the gorpatcg-tools repository, with the Contents permission set to read and write.',
    'Quem tiver a chave pode mudar os arquivos do site. Ela fica neste navegador e só é enviada ao GitHub.':
      'Anyone with the key can change the site files. It stays in this browser and is only sent to GitHub.',
    'Criar chave no GitHub': 'Create a key on GitHub',
    Chave: 'Key',
    'Lembrar neste aparelho': 'Remember on this device',
    'Usar chave': 'Use key',
    'Esquecer chave': 'Forget key',
    'Cópia do arquivo': 'File copy',
    'Para guardar uma cópia ou publicar sem chave, baixe o arquivo e envie para a pasta dados do repositório.':
      'To keep a copy or publish without a key, download the file and upload it to the dados folder of the repository.',
    'Enviar pelo GitHub': 'Upload on GitHub',
    'Baixar cópia': 'Download copy',
    'Restaurar cópia': 'Restore copy',
    'Descartar mudanças não publicadas': 'Discard unpublished changes',
    'O que vai mudar': 'What will change',
    Cancelar: 'Cancel',
    Aplicar: 'Apply',
    'Nova liga': 'New league',
    'Novo torneio': 'New tournament',
    'Nenhuma liga cadastrada.': 'No leagues yet.',
    'Nenhum torneio cadastrado.': 'No tournaments yet.',
    'Escolha um registro na lista ou crie um novo.': 'Pick a record from the list or create a new one.',
    'Sem nome': 'Untitled',
    Nome: 'Name',
    Jogo: 'Game',
    Formato: 'Format',
    Local: 'Venue',
    Início: 'Start',
    Fim: 'End',
    'Rodada atual': 'Current round',
    'Total de rodadas': 'Total rounds',
    'Pontos por vitória': 'Points per win',
    'Pontos por empate': 'Points per draw',
    'Pontos por derrota': 'Points per loss',
    Data: 'Date',
    'Nº de jogadores': 'Attendance',
    Liga: 'League',
    Nenhuma: 'None',
    Jogadores: 'Players',
    Jogador: 'Player',
    Vitórias: 'Wins',
    Empates: 'Draws',
    Derrotas: 'Losses',
    Extra: 'Bonus',
    Desempate: 'Tiebreaker',
    Pontos: 'Points',
    Campanha: 'Record',
    Carta: 'Card',
    'Carta da arte': 'Card for the art',
    'Tipo de tabela': 'Table type',
    'Todos contra todos': 'Round robin',
    Temporada: 'Season',
    Classificam: 'Players advancing',
    'Pontos por colocação': 'Points per placement',
    Etapas: 'Events',
    'Cada torneio ligado a esta liga conta como uma etapa.': 'Each tournament linked to this league counts as one event.',
    'Adicionar etapa': 'Add event',
    Placares: 'Scores',
    'A jogar': 'Not played',
    'Colar classificação': 'Paste standings',
    'Uma linha por jogador, do primeiro ao último: nome; deck; campanha. Dá para colar direto da planilha.':
      'One line per player, first to last: name; deck; record. You can paste straight from a spreadsheet.',
    'Substituir classificação': 'Replace standings',
    'Pos.': 'Rank',
    Classificação: 'Standings',
    'Adicionar jogador': 'Add player',
    'Exportar Excel': 'Export Excel',
    'Importar planilha': 'Import spreadsheet',
    'Trazer do gerador de Top 8': 'Bring from the Top 8 generator',
    'Remover {nome}': 'Remove {nome}',
    'Excluir liga': 'Delete league',
    'Excluir torneio': 'Delete tournament',
    'Excluir {nome}?': 'Delete {nome}?',
    'Descartar tudo o que ainda não foi publicado?': 'Discard everything that has not been published?',
    'Trocar os dados desta página pelos da cópia?': 'Replace the data on this page with the copy?',
    'Este arquivo não é uma cópia de ligas e torneios.': 'This file is not a copy of leagues and tournaments.',
    'Não consegui abrir os dados. Recarregue a página.': 'Could not open the data. Reload the page.',
    'Há mudanças não publicadas.': 'There are unpublished changes.',
    'Sem espaço para salvar neste navegador. Baixe uma cópia antes de sair.': 'No space to save in this browser. Download a copy before you leave.',
    'Preencha a chave do GitHub para publicar, ou baixe a cópia e envie pelo GitHub.': 'Enter the GitHub key to publish, or download the copy and upload it on GitHub.',
    'O GitHub recusou a chave. Confira se ela alcança o repositório e tem Contents em leitura e escrita.':
      'GitHub refused the key. Check that it reaches the repository and has Contents set to read and write.',
    'O arquivo mudou no GitHub durante o envio. Publique de novo.': 'The file changed on GitHub during the upload. Publish again.',
    'O GitHub não respondeu ({erro}). Suas mudanças continuam salvas neste navegador.': 'GitHub did not respond ({erro}). Your changes are still saved in this browser.',
    'Estes registros também mudaram no GitHub: {nomes}. Publicar a sua versão por cima?': 'These records also changed on GitHub: {nomes}. Publish your version over them?',
    'Publicado. O site atualiza em alguns minutos.': 'Published. The site updates in a few minutes.',
    'Chave pronta para usar.': 'Key ready to use.',
    'Chave apagada deste navegador.': 'Key removed from this browser.',
    'Dê um nome a todos os registros antes de publicar.': 'Name every record before publishing.',
    '{nome}: há jogador sem nome.': '{nome}: a player has no name.',
    '{nome}: o fim está antes do início.': '{nome}: the end is before the start.',
    '{nome}: o link precisa começar com https://': '{nome}: the link must start with https://',
    'Nenhum painel salvo de {jogo} no gerador deste navegador.': 'No saved {jogo} panel in this browser’s generator.',
    'Trocar a classificação atual pela do gerador?': 'Replace the current standings with the ones from the generator?',
    'Não consegui ler a planilha. Use .xlsx ou .csv.': 'Could not read the spreadsheet. Use .xlsx or .csv.',
    'Não achei a coluna Jogador na planilha.': 'Could not find the Player column in the spreadsheet.',
    'A planilha não tem nenhum jogador.': 'The spreadsheet has no players.',
    'Linha {n}: falta o nome do jogador.': 'Row {n}: the player name is missing.',
    'Linha {n}: {nome} aparece mais de uma vez.': 'Row {n}: {nome} appears more than once.',
    'Linha {n}: "{valor}" não serve em {coluna}.': 'Row {n}: "{valor}" is not valid for {coluna}.',
    'Corrija na planilha e importe de novo': 'Fix these in the spreadsheet and import again',
    'Esta planilha parece ser de outra liga.': 'This spreadsheet looks like it belongs to another league.',
    'Em {nomes}, a coluna Pontos não bate com os resultados. O site calcula os pontos; para ajustar, use a coluna Extra.':
      'For {nomes}, the Points column does not match the results. The site calculates the points; to adjust them, use the Bonus column.',
    'Novos ({n})': 'New ({n})',
    'Alterados ({n})': 'Changed ({n})',
    'Fora da planilha ({n})': 'Not in the spreadsheet ({n})',
    'Remover estes jogadores da liga': 'Remove these players from the league',
    'Nada mudou em relação à liga.': 'Nothing changed in the league.',
    vazio: 'empty',
    'Planilha importada. Falta publicar.': 'Spreadsheet imported. It still needs to be published.',
  },
});

const PLACARES = ['2–0', '2–1', '1–0', '1–1', '0–0', '0–1', '1–2', '0–2'];
const API = `https://api.github.com/repos/5m5ki/gorpatcg-tools/contents/${ARQUIVO}`;
const DONO = { name: '5m5ki', email: '363135884+5m5ki@users.noreply.github.com' };
const RASCUNHO = 'rascunho-torneios';
const CHAVE = 'chave-github';

const $ = s => document.querySelector(s);
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const inteiro = v => Math.max(0, parseInt(v, 10) || 0);
const numero = v => parseFloat(String(v).replace(',', '.')) || 0;

// só letras, para o Excel não confundir com número ou data
const novoId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => 'bcdfghjkmnpqrstvwxyz'[b % 20]).join('');

const jogadorNovo = () => ({ id: novoId(), nome: '', deck: '', carta: '', v: 0, e: 0, d: 0, extra: 0, desempate: '' });
const TIPOS = { pontos: 'Pontos', todos: 'Todos contra todos', temporada: 'Temporada' };
const NOVOS = {
  ligas: () => ({
    id: novoId(), nome: '', jogo: 'magic', formato: '', local: '', inicio: '', fim: '', rodada: '', rodadas: '', link: '',
    tipo: 'pontos', pontos: [3, 1, 0], corte: 8, premios: '10, 7, 5, 5, 3, 3, 3, 3, 1', jogadores: [], placares: {},
  }),
  torneios: () => ({ id: novoId(), nome: '', jogo: 'magic', formato: '', data: hoje(), local: '', jogadores: '', liga: '', link: '', top: [] }),
};

let dados = { ligas: [], torneios: [] };
let base = null;
let sha = '';
let aba = 'ligas';
let aberto = '';
let chave = localStorage.getItem(CHAVE) || '';
let salvar = 0;

function el(tag, props = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...filhos.filter(f => f != null));
  return e;
}

function avisar(texto = '') {
  $('#aviso').textContent = texto;
}

function baixar(blob, nome) {
  const a = el('a', { href: URL.createObjectURL(blob), download: nome });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

const nomeArquivo = nome => semAcento(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'liga';
const pendente = () => base && !igual(dados, base);

function guardar() {
  clearTimeout(salvar);
  try {
    if (pendente()) localStorage.setItem(RASCUNHO, JSON.stringify({ dados, base, sha }));
    else localStorage.removeItem(RASCUNHO);
  } catch {
    avisar(t('Sem espaço para salvar neste navegador. Baixe uma cópia antes de sair.'));
  }
}

function mudou() {
  $('#publicar').disabled = $('#descartar').hidden = !pendente();
  montarLista();
  clearTimeout(salvar);
  salvar = setTimeout(guardar, 300);
}

addEventListener('pagehide', () => base && guardar());

// github

async function github(opcoes = {}) {
  const r = await fetch(API, {
    cache: 'no-store',
    ...opcoes,
    headers: { Accept: 'application/vnd.github+json', ...(chave && { Authorization: `Bearer ${chave}` }) },
  });
  if (r.ok) return r.json();
  if (r.status === 409) throw new Error(t('O arquivo mudou no GitHub durante o envio. Publique de novo.'));
  if (chave && [401, 403, 404].includes(r.status)) {
    throw new Error(t('O GitHub recusou a chave. Confira se ela alcança o repositório e tem Contents em leitura e escrita.'));
  }
  throw new Error(t('O GitHub não respondeu ({erro}). Suas mudanças continuam salvas neste navegador.', { erro: r.status }));
}

async function noGithub() {
  const r = await github();
  const texto = new TextDecoder().decode(Uint8Array.from(atob(r.content), c => c.charCodeAt(0)));
  return { sha: r.sha, dados: completar(JSON.parse(texto)) };
}

function emBase64(texto) {
  return btoa(Array.from(new TextEncoder().encode(texto), b => String.fromCharCode(b)).join(''));
}

const texto = () => `${JSON.stringify(dados, null, 2)}\n`;

// junta registro a registro o que mudou aqui com o que mudou no GitHub
function juntar(deles) {
  const conflitos = [];
  const junto = {};
  for (const tipo of ['ligas', 'torneios']) {
    const por = lista => new Map(lista.map(r => [r.id, r]));
    const [antes, meus, novos] = [base[tipo], dados[tipo], deles[tipo]].map(por);
    const ids = new Set([...novos.keys(), ...meus.keys()]);
    junto[tipo] = [...ids].map(id => {
      const [a, m, n] = [antes, meus, novos].map(x => x.get(id));
      if (igual(m, a)) return n;
      if (!igual(n, a) && !igual(n, m)) conflitos.push((m || n || a).nome);
      return m;
    }).filter(Boolean);
  }
  return { junto, conflitos };
}

function problema() {
  for (const tipo of ['ligas', 'torneios']) {
    for (const r of dados[tipo]) {
      const erro = !r.nome.trim() ? 'Dê um nome a todos os registros antes de publicar.'
        : (r.jogadores?.some?.(j => !j.nome.trim()) || r.top?.some(j => !j.nome.trim())) ? '{nome}: há jogador sem nome.'
          : r.inicio && r.fim && r.fim < r.inicio ? '{nome}: o fim está antes do início.'
            : r.link && !/^https?:\/\//.test(r.link) ? '{nome}: o link precisa começar com https://' : '';
      if (erro) {
        abrir(tipo, r.id);
        return t(erro, { nome: r.nome });
      }
    }
  }
  return '';
}

$('#publicar').addEventListener('click', async () => {
  const erro = problema();
  if (erro) return avisar(erro);
  if (!chave) {
    $('#acesso').closest('details').open = true;
    $('#chave').focus();
    return avisar(t('Preencha a chave do GitHub para publicar, ou baixe a cópia e envie pelo GitHub.'));
  }
  const botao = $('#publicar');
  botao.disabled = true;
  document.body.inert = true;
  avisar(t('Publicando…'));
  try {
    const atual = await noGithub();
    if (atual.sha !== sha) {
      const { junto, conflitos } = juntar(atual.dados);
      if (conflitos.length && !confirm(t('Estes registros também mudaram no GitHub: {nomes}. Publicar a sua versão por cima?', { nomes: conflitos.join(', ') }))) {
        return avisar(t('Há mudanças não publicadas.'));
      }
      dados = junto;
      base = atual.dados;
      sha = atual.sha;
    }
    if (pendente()) {
      const r = await github({
        method: 'PUT',
        body: JSON.stringify({ message: 'Edit torneios', branch: 'main', sha, content: emBase64(texto()), author: DONO, committer: DONO }),
      });
      sha = r.content.sha;
      base = structuredClone(dados);
    }
    avisar(t('Publicado. O site atualiza em alguns minutos.'));
  } catch (e) {
    avisar(e instanceof TypeError ? t('O GitHub não respondeu ({erro}). Suas mudanças continuam salvas neste navegador.', { erro: e.message }) : e.message);
  } finally {
    document.body.inert = false;
    mudou();
    guardar();
    montarFicha();
  }
});

function mostrarChave() {
  $('#esquecer').hidden = !chave;
}

$('#acesso').addEventListener('submit', e => {
  e.preventDefault();
  chave = $('#chave').value.trim();
  if ($('#lembrar').checked) localStorage.setItem(CHAVE, chave);
  else localStorage.removeItem(CHAVE);
  $('#chave').value = '';
  mostrarChave();
  avisar(t('Chave pronta para usar.'));
});

$('#esquecer').addEventListener('click', () => {
  chave = '';
  localStorage.removeItem(CHAVE);
  mostrarChave();
  avisar(t('Chave apagada deste navegador.'));
});

$('#baixar').addEventListener('click', () => {
  avisar(problema());
  baixar(new Blob([texto()], { type: 'application/json' }), 'torneios.json');
});

$('#restaurar').addEventListener('change', async e => {
  const [arquivo] = e.target.files;
  e.target.value = '';
  if (!arquivo) return;
  let copia;
  try {
    copia = completar(JSON.parse(await arquivo.text()));
  } catch {
    avisar(t('Este arquivo não é uma cópia de ligas e torneios.'));
    return;
  }
  if (!confirm(t('Trocar os dados desta página pelos da cópia?'))) return;
  dados = copia;
  avisar();
  abrir(aba, '');
  mudou();
});

$('#descartar').addEventListener('click', () => {
  if (!confirm(t('Descartar tudo o que ainda não foi publicado?'))) return;
  dados = structuredClone(base);
  avisar();
  abrir(aba, '');
  mudou();
});

// lista

function abrir(tipo, id) {
  aba = tipo;
  aberto = id;
  montarLista();
  montarFicha();
}

function montarLista() {
  for (const b of document.querySelectorAll('[data-aba]')) {
    b.setAttribute('aria-selected', b.dataset.aba === aba);
    b.tabIndex = b.dataset.aba === aba ? 0 : -1;
  }
  $('#registros').setAttribute('aria-labelledby', `aba-${aba}`);
  $('#novo').textContent = t(aba === 'ligas' ? 'Nova liga' : 'Novo torneio');
  const quando = r => (aba === 'ligas' ? r.inicio : r.data);
  const itens = dados[aba].toSorted((a, b) => quando(b).localeCompare(quando(a))).map(r => {
    const dia = quando(r) && new Date(`${quando(r)}T12:00`).toLocaleDateString(local());
    const b = el('button', { type: 'button' }, r.nome || t('Sem nome'), el('small', {}, [JOGOS[r.jogo].nome, r.formato, dia].filter(Boolean).join(', ')));
    b.setAttribute('aria-current', r.id === aberto);
    b.addEventListener('click', () => {
      avisar();
      abrir(aba, r.id);
      if (matchMedia('(max-width: 900px)').matches) $('.ficha').scrollIntoView();
    });
    return b;
  });
  const vazio = el('p', {}, t(aba === 'ligas' ? 'Nenhuma liga cadastrada.' : 'Nenhum torneio cadastrado.'));
  $('#lista').replaceChildren(...(itens.length ? itens : [vazio]));
}

const abas = [...document.querySelectorAll('[data-aba]')];
abas.forEach((b, i) => {
  b.addEventListener('click', () => abrir(b.dataset.aba, ''));
  b.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    abas[1 - i].click();
    abas[1 - i].focus();
  });
});

$('#novo').addEventListener('click', () => {
  const r = NOVOS[aba]();
  dados[aba].push(r);
  avisar();
  abrir(aba, r.id);
  mudou();
  $('#ficha input').focus();
  $('.ficha').scrollIntoView({ block: 'nearest' });
});

// ficha

function campo(rotulo, obj, nome, props = {}, ler = v => v) {
  const { classe = '', ...resto } = props;
  const entrada = el('input', { value: obj[nome], ...resto });
  entrada.addEventListener('input', () => {
    obj[nome] = ler(entrada.value);
    mudou();
  });
  return el('label', { className: classe }, t(rotulo), entrada);
}

function selecao(rotulo, obj, nome, opcoes, aoMudar) {
  const s = el('select', {}, ...opcoes.map(([v, texto]) => new Option(texto, v)));
  s.value = obj[nome];
  s.addEventListener('change', () => {
    obj[nome] = s.value;
    mudou();
    aoMudar?.();
  });
  return el('label', {}, t(rotulo), s);
}

const contagem = { type: 'number', min: 0, inputMode: 'numeric' };
const opcional = v => (v === '' ? '' : inteiro(v));

function botao(rotulo, acao, classe = '') {
  const b = el('button', { type: 'button', className: classe }, t(rotulo));
  b.addEventListener('click', acao);
  return b;
}

function tabela(colunas, linhas) {
  return el('div', { className: 'rolagem' }, el('table', {},
    el('thead', {}, el('tr', {}, ...colunas.map(c => el('th', { scope: 'col' }, c ? t(c) : '')))),
    el('tbody', {}, ...linhas)));
}

function celula(obj, nome, rotulo, props, ler) {
  const { curto, ...resto } = props;
  const c = campo('', obj, nome, { ...resto, 'aria-label': t(rotulo) }, ler);
  return el('td', { className: curto ? 'curto' : '' }, c.querySelector('input'));
}

function remover(lista, item) {
  const b = el('button', { type: 'button', className: 'discreto', 'aria-label': t('Remover {nome}', { nome: item.nome || t('Jogador') }) }, '×');
  b.addEventListener('click', () => {
    lista.splice(lista.indexOf(item), 1);
    mudou();
    montarFicha();
  });
  return el('td', {}, b);
}

function excluir(rotulo, r) {
  return botao(rotulo, () => {
    if (!confirm(t('Excluir {nome}?', { nome: r.nome || t('Sem nome') }))) return;
    dados[aba] = dados[aba].filter(x => x !== r);
    if (aba === 'ligas') dados.torneios.forEach(x => { if (x.liga === r.id) x.liga = ''; });
    abrir(aba, '');
    mudou();
  }, 'discreto');
}

function comuns(r) {
  const formatos = el('datalist', { id: 'formatos' }, ...JOGOS[r.jogo].formatos.map(f => new Option(t(f), t(f))));
  return [
    campo('Nome', r, 'nome', { maxLength: 80, classe: 'largo' }),
    selecao('Jogo', r, 'jogo', Object.entries(JOGOS).map(([k, j]) => [k, j.nome]), montarFicha),
    campo('Formato', r, 'formato', { maxLength: 40, list: 'formatos' }),
    campo('Local', r, 'local', { maxLength: 80 }),
    formatos,
  ];
}

// cada etapa da temporada é um torneio ligado à liga
function etapas(l) {
  const lista = dados.torneios.filter(x => x.liga === l.id).sort((a, b) => a.data.localeCompare(b.data));
  return [
    el('h2', {}, t('Etapas')),
    el('p', { className: 'nota' }, t('Cada torneio ligado a esta liga conta como uma etapa.')),
    el('div', { className: 'linha acoes' },
      ...lista.map((x, i) => botao(`${i + 1}. ${x.nome || t('Sem nome')}`, () => abrir('torneios', x.id))),
      botao('Adicionar etapa', () => {
        const x = { ...NOVOS.torneios(), jogo: l.jogo, formato: l.formato, local: l.local, liga: l.id };
        dados.torneios.push(x);
        abrir('torneios', x.id);
        mudou();
      })),
  ];
}

function confrontos(l) {
  return [el('h2', {}, t('Placares')), el('div', { className: 'confrontos' }, ...l.jogadores.flatMap((a, i) => l.jogadores.slice(i + 1).map(b => {
    const s = el('select', { 'aria-label': `${a.nome} × ${b.nome}` }, new Option(t('A jogar'), ''), ...PLACARES.map(p => new Option(p, p)));
    s.value = placar(l, a.id, b.id);
    s.addEventListener('change', () => {
      delete l.placares[`${b.id}-${a.id}`];
      delete l.placares[`${a.id}-${b.id}`];
      if (s.value) l.placares[`${a.id}-${b.id}`] = s.value;
      mudou();
    });
    return el('div', {}, el('span', {}, a.nome || '?'), s, el('span', {}, b.nome || '?'));
  })))];
}

function fichaLiga(l) {
  const totais = new Map();
  const somar = () => l.jogadores.forEach(j => { totais.get(j.id).textContent = pontuar(l, j).toLocaleString(local()); });
  const resultado = { ...contagem, curto: true };
  const porPontos = l.tipo === 'pontos';
  const linhas = l.jogadores.map(j => {
    const total = el('td', { className: 'total' });
    totais.set(j.id, total);
    return el('tr', {},
      celula(j, 'nome', 'Nome', { maxLength: 60 }),
      celula(j, 'deck', 'Deck', { maxLength: 60 }),
      celula(j, 'carta', 'Carta da arte', { maxLength: 80 }),
      ...(porPontos ? [
        celula(j, 'v', 'Vitórias', resultado, inteiro),
        celula(j, 'e', 'Empates', resultado, inteiro),
        celula(j, 'd', 'Derrotas', resultado, inteiro),
        celula(j, 'extra', 'Extra', { type: 'number', step: 'any', curto: true }, numero),
        celula(j, 'desempate', 'Desempate', { type: 'number', step: 'any', curto: true }, v => (v === '' ? '' : numero(v))),
        total,
      ] : []),
      remover(l.jogadores, j));
  });
  const ponto = (rotulo, i) => campo(rotulo, l.pontos, i, { type: 'number', step: 'any' }, numero);
  const arquivo = el('input', { type: 'file', accept: '.xlsx,.csv' });
  arquivo.addEventListener('change', () => {
    const [f] = arquivo.files;
    arquivo.value = '';
    if (f) importar(l, f);
  });
  const ficha = el('div', {},
    el('div', { className: 'campos' }, ...comuns(l),
      selecao('Tipo de tabela', l, 'tipo', Object.entries(TIPOS).map(([k, nome]) => [k, t(nome)]), montarFicha),
      campo('Início', l, 'inicio', { type: 'date' }),
      campo('Fim', l, 'fim', { type: 'date' }),
      campo('Rodada atual', l, 'rodada', { ...contagem, classe: 'meio' }, opcional),
      campo('Total de rodadas', l, 'rodadas', { ...contagem, classe: 'meio' }, opcional),
      ...(l.tipo === 'temporada'
        ? [campo('Pontos por colocação', l, 'premios', { classe: 'largo', placeholder: '10, 7, 5, 5, 3' })]
        : [ponto('Pontos por vitória', 0), ponto('Pontos por empate', 1), ponto('Pontos por derrota', 2)]),
      porPontos ? campo('Classificam', l, 'corte', { ...contagem, classe: 'largo' }, inteiro) : null,
      campo('Link', l, 'link', { type: 'url', placeholder: 'https://', classe: 'largo' })),
    ...(l.tipo === 'temporada' ? etapas(l) : [
      el('h2', {}, t('Jogadores')),
      linhas.length ? tabela(['Nome', 'Deck', 'Carta da arte', ...(porPontos ? ['Vitórias', 'Empates', 'Derrotas', 'Extra', 'Desempate', 'Pontos'] : []), ''], linhas) : null,
      el('div', { className: 'linha acoes' },
        botao('Adicionar jogador', () => adicionar(l.jogadores, jogadorNovo())),
        botao('Exportar Excel', () => exportar(l)),
        el('label', { className: 'botao' }, t('Importar planilha'), arquivo)),
      ...(l.tipo === 'todos' && l.jogadores.length > 1 ? confrontos(l) : []),
    ]),
    el('div', { className: 'linha acoes' }, excluir('Excluir liga', l)));
  ficha.addEventListener('input', somar);
  somar();
  return ficha;
}

function adicionar(lista, item) {
  lista.push(item);
  mudou();
  montarFicha();
  $('#ficha tbody tr:last-child input[maxlength="60"]').focus();
}

function trazerPainel(x) {
  let p = null;
  try {
    p = JSON.parse(localStorage.getItem(`painel-${x.jogo}`));
  } catch { /* painel ilegível conta como nenhum */ }
  if (!p || p.exemplo) return avisar(t('Nenhum painel salvo de {jogo} no gerador deste navegador.', { jogo: JOGOS[x.jogo].nome }));
  if (x.top.length && !confirm(t('Trocar a classificação atual pela do gerador?'))) return;
  x.nome ||= p.evento;
  x.formato ||= p.formato;
  x.local ||= p.local;
  x.jogadores ||= opcional(p.jogadores);
  x.data = p.data || x.data;
  x.top = p.lista.slice(0, p.top).filter(j => j.nome).map(({ pos, nome, deck, rec }) => ({ pos: inteiro(pos), nome, deck, rec }));
  avisar();
  mudou();
  montarFicha();
}

function colar(x) {
  const area = el('textarea', { rows: 5, placeholder: 'Ana Prado; Mono Red; 5-1' });
  return el('details', { className: 'colar' }, el('summary', {}, t('Colar classificação')),
    el('label', {}, t('Uma linha por jogador, do primeiro ao último: nome; deck; campanha. Dá para colar direto da planilha.'), area),
    botao('Substituir classificação', () => {
      const linhas = area.value.split('\n').filter(l => l.trim());
      if (!linhas.length) return;
      x.top = linhas.map((l, i) => {
        const [nome, deck = '', rec = ''] = l.split(/[;\t]/).map(p => p.trim());
        return { pos: i + 1, nome, deck, rec };
      });
      mudou();
      montarFicha();
    }));
}

function fichaTorneio(x) {
  const linhas = x.top.map(j => el('tr', {},
    celula(j, 'pos', 'Pos.', { ...contagem, curto: true }, inteiro),
    celula(j, 'nome', 'Nome', { maxLength: 60 }),
    celula(j, 'deck', 'Deck', { maxLength: 60 }),
    celula(j, 'rec', 'Campanha', { maxLength: 20, curto: true }),
    remover(x.top, j)));
  return el('div', {},
    el('div', { className: 'campos' }, ...comuns(x),
      campo('Data', x, 'data', { type: 'date' }),
      campo('Nº de jogadores', x, 'jogadores', contagem, opcional),
      selecao('Liga', x, 'liga', [['', t('Nenhuma')], ...dados.ligas.map(l => [l.id, l.nome || t('Sem nome')])]),
      campo('Link', x, 'link', { type: 'url', placeholder: 'https://', classe: 'largo' })),
    el('h2', {}, t('Classificação')),
    linhas.length ? tabela(['Pos.', 'Nome', 'Deck', 'Campanha', ''], linhas) : null,
    colar(x),
    el('div', { className: 'linha acoes' },
      botao('Adicionar jogador', () => adicionar(x.top, { pos: x.top.length + 1, nome: '', deck: '', rec: '' })),
      botao('Trazer do gerador de Top 8', () => trazerPainel(x)),
      excluir('Excluir torneio', x)));
}

function montarFicha() {
  const r = dados[aba].find(x => x.id === aberto);
  $('#ficha').replaceChildren(r ? (aba === 'ligas' ? fichaLiga : fichaTorneio)(r)
    : el('p', {}, t('Escolha um registro na lista ou crie um novo.')));
}

// planilha

const COLUNAS = [
  ['id', 'ID', 11], ['nome', 'Jogador', 26], ['deck', 'Deck', 26], ['carta', 'Carta', 26], ['v', 'Vitórias', 10], ['e', 'Empates', 10],
  ['d', 'Derrotas', 10], ['extra', 'Extra', 10], ['desempate', 'Desempate', 12], ['pontos', 'Pontos', 10],
];
// no todos contra todos os resultados vêm dos placares
const colunasDe = l => COLUNAS.filter(([k]) => l.tipo === 'pontos' || ['id', 'nome', 'deck', 'carta'].includes(k));
const TITULOS = {
  id: ['id'], nome: ['jogador', 'nome', 'player', 'name'], deck: ['deck'], carta: ['carta', 'card'], v: ['vitorias', 'v', 'wins', 'w'],
  e: ['empates', 'e', 'draws'], d: ['derrotas', 'd', 'losses', 'l'], extra: ['extra', 'bonus'],
  desempate: ['desempate', 'tiebreaker'], pontos: ['pontos', 'points'],
};

function exportar(l) {
  const colunas = colunasDe(l);
  const col = Object.fromEntries(colunas.map(([k], i) => [k, letra(i)]));
  const linhas = classificar(l).map((j, i) => colunas.map(([k]) => (k === 'pontos' ? {
    formula: `${['v', 'e', 'd'].map((c, n) => `${col[c]}${i + 2}*${l.pontos[n]}`).join('+')}+${col.extra}${i + 2}`,
    valor: j.pontos,
  } : j[k])));
  baixar(gravar(l.nome || t('Liga'), [colunas.map(c => t(c[1])), ...linhas], colunas.map(c => c[2])), `${nomeArquivo(l.nome)}.xlsx`);
}

// aceita 51,2 e 51.2; null quando não é número
function lerNumero(v) {
  if (typeof v === 'number') return v;
  const limpo = v.trim().replace('%', '').replace(',', '.');
  return limpo === '' ? 0 : /^[-+]?\d+(\.\d+)?$/.test(limpo) ? Number(limpo) : null;
}

function comparar(l, abasPlanilha) {
  let colunas;
  let inicio;
  const folha = abasPlanilha.find(linhas => linhas.slice(0, 20).some((linha, n) => {
    const titulos = linha.map(semAcento);
    const achadas = colunasDe(l).map(([k]) => [k, titulos.findIndex(x => TITULOS[k].includes(x))]).filter(([, i]) => i >= 0);
    if (!achadas.some(([k]) => k === 'nome')) return false;
    colunas = Object.fromEntries(achadas);
    inicio = n + 1;
    return true;
  }));
  if (!folha) throw new Error(t('Não achei a coluna Jogador na planilha.'));

  const erros = [];
  const linhas = [];
  folha.slice(inicio).forEach((valores, n) => {
    const v = k => (colunas[k] === undefined ? undefined : valores[colunas[k]] ?? '');
    const preenchida = Object.keys(colunas).some(k => k !== 'id' && k !== 'pontos' && String(v(k)).trim() !== '');
    if (!preenchida) return;
    const linha = { n: inicio + n + 1, id: String(v('id') ?? '').trim(), novo: {} };
    for (const k of ['nome', 'deck', 'carta']) if (v(k) !== undefined) linha.novo[k] = String(v(k)).trim();
    for (const k of ['v', 'e', 'd', 'extra', 'desempate']) {
      if (v(k) === undefined) continue;
      const x = lerNumero(v(k));
      if (x === null || 'ved'.includes(k) && (x < 0 || !Number.isInteger(x))) {
        erros.push(t('Linha {n}: "{valor}" não serve em {coluna}.', { n: linha.n, valor: v(k), coluna: t(COLUNAS.find(c => c[0] === k)[1]) }));
      }
      linha.novo[k] = k === 'desempate' && String(v(k)).trim() === '' ? '' : x;
    }
    if (String(v('pontos') ?? '').trim() !== '') linha.pontos = lerNumero(v('pontos'));
    if (!linha.novo.nome) erros.push(t('Linha {n}: falta o nome do jogador.', linha));
    else linhas.push(linha);
  });
  if (!linhas.length && !erros.length) throw new Error(t('A planilha não tem nenhum jogador.'));

  // primeiro quem bate no ID e no nome, depois só no nome, por fim só no ID (nome corrigido na planilha)
  const livres = new Set(l.jogadores);
  const mesmoNome = (j, linha) => semAcento(j.nome) === semAcento(linha.novo.nome);
  for (const bate of [(j, x) => j.id === x.id && mesmoNome(j, x), mesmoNome, (j, x) => j.id === x.id]) {
    for (const linha of linhas) {
      if (linha.jogador) continue;
      linha.jogador = [...livres].find(j => bate(j, linha));
      livres.delete(linha.jogador);
    }
  }
  const vistos = new Map();
  for (const linha of linhas) {
    const nome = semAcento(linha.novo.nome);
    const outra = vistos.get(nome);
    if (outra && !(outra.jogador && linha.jogador)) erros.push(t('Linha {n}: {nome} aparece mais de uma vez.', { n: linha.n, nome: linha.novo.nome }));
    vistos.set(nome, linha);
  }

  const resultado = linhas.map(linha => ({ ...(linha.jogador || jogadorNovo()), ...linha.novo }));
  return {
    erros,
    resultado,
    outraLiga: linhas.some(x => x.id) && l.jogadores.length > 0 && !linhas.some(x => l.jogadores.some(j => j.id === x.id)),
    novos: resultado.filter((_, i) => !linhas[i].jogador),
    alterados: resultado.map((j, i) => [linhas[i].jogador, j]).filter(([antes, j]) => antes && !igual(antes, j)),
    faltam: [...livres],
    diferentes: resultado.filter((j, i) => linhas[i].pontos !== undefined && Math.abs(linhas[i].pontos - pontuar(l, j)) > 0.001),
  };
}

function resumir(c) {
  const valor = v => (v === '' ? t('vazio') : typeof v === 'number' ? v.toLocaleString(local()) : v);
  const grupo = (titulo, itens) => (itens.length ? [el('h3', {}, t(titulo, { n: itens.length })), el('ul', {}, ...itens.map(i => el('li', {}, i)))] : []);
  if (c.erros.length) return grupo('Corrija na planilha e importe de novo', c.erros);
  const partes = [];
  if (c.outraLiga) partes.push(el('p', {}, el('strong', {}, t('Esta planilha parece ser de outra liga.'))));
  partes.push(...grupo('Novos ({n})', c.novos.map(j => j.nome)));
  partes.push(...grupo('Alterados ({n})', c.alterados.map(([antes, j]) => {
    const campos = COLUNAS.filter(([k]) => k !== 'pontos' && antes[k] !== j[k]);
    return `${antes.nome}: ${campos.map(([k, nome]) => `${t(nome)} ${valor(antes[k])} → ${valor(j[k])}`).join('; ')}`;
  })));
  partes.push(...grupo('Fora da planilha ({n})', c.faltam.map(j => j.nome)));
  if (c.faltam.length) partes.push(el('label', { className: 'placa' }, el('input', { type: 'checkbox', id: 'tirar' }), t('Remover estes jogadores da liga')));
  if (!partes.length) partes.push(el('p', {}, t('Nada mudou em relação à liga.')));
  if (c.diferentes.length) {
    partes.push(el('p', {}, t('Em {nomes}, a coluna Pontos não bate com os resultados. O site calcula os pontos; para ajustar, use a coluna Extra.',
      { nomes: c.diferentes.map(j => j.nome).join(', ') })));
  }
  return partes;
}

async function importar(l, arquivo) {
  let c;
  try {
    const abasPlanilha = await ler(arquivo).catch(() => { throw new Error(t('Não consegui ler a planilha. Use .xlsx ou .csv.')); });
    c = comparar(l, abasPlanilha);
  } catch (e) {
    avisar(e.message);
    return;
  }
  avisar();
  $('#resumo').replaceChildren(...resumir(c));
  $('#aplicar').hidden = c.erros.length > 0 || !(c.novos.length || c.alterados.length || c.faltam.length);
  const janela = $('#importar');
  janela.returnValue = '';
  janela.onclose = () => {
    if (janela.returnValue !== 'aplicar') return;
    const por = new Map(c.resultado.map(j => [j.id, j]));
    const ficam = l.jogadores.filter(j => por.has(j.id) || !$('#tirar')?.checked).map(j => por.get(j.id) || j);
    l.jogadores = [...ficam, ...c.novos];
    mudou();
    montarFicha();
    avisar(t('Planilha importada. Falta publicar.'));
  };
  janela.showModal();
}

// abertura

function completar(d) {
  const lista = tipo => d[tipo].map(r => ({ ...NOVOS[tipo](), ...r }));
  const ligas = lista('ligas').map(l => ({ ...l, jogadores: l.jogadores.map(j => ({ ...jogadorNovo(), ...j })) }));
  return { ligas, torneios: lista('torneios') };
}

async function iniciar() {
  let rascunho = null;
  try {
    rascunho = JSON.parse(localStorage.getItem(RASCUNHO));
  } catch { /* segue com o que está publicado */ }
  if (rascunho) {
    sha = rascunho.sha;
    base = completar(rascunho.base);
    dados = completar(rascunho.dados);
    avisar(t('Há mudanças não publicadas.'));
  } else {
    // o Pages demora a atualizar, então o GitHub vem primeiro
    const atual = await noGithub().catch(async () => ({ sha: '', dados: completar(await carregar()) }));
    base = atual.dados;
    sha = atual.sha;
    dados = structuredClone(base);
  }
  const pedida = new URLSearchParams(location.search).get('liga');
  if (dados.ligas.some(l => l.id === pedida)) aberto = pedida;
  mudou();
  montarFicha();
}

document.addEventListener('idioma', () => {
  avisar();
  montarLista();
  montarFicha();
});

mostrarChave();
$('#novo').disabled = true;
iniciar().then(() => { $('#novo').disabled = false; }, () => avisar(t('Não consegui abrir os dados. Recarregue a página.')));
