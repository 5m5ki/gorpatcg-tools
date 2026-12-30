import { registrar, t } from './idioma.js';

registrar({
  en: {
    'Sortear mesas': 'Draw tables',
    Fechar: 'Close',
    'Toque em quem está na loja agora.': 'Tap everyone who is at the store right now.',
    'Desmarque quem foi embora e marque quem chegou.': 'Untap those who left and tap those who arrived.',
    'Ninguém cadastrado ainda.': 'Nobody signed up yet.',
    'já jogou {n} hoje': 'already played {n} today',
    'estava aguardando': 'was waiting',
    '{n} presentes': '{n} here',
    '1 presente': '1 here',
    'São precisos pelo menos 3 jogadores.': 'You need at least 3 players.',
    '1 mesa de {k}': '1 table of {k}',
    '{n} mesas de {k}': '{n} tables of {k}',
    '{n} aguardando': '{n} waiting',
    'Limpar marcações': 'Clear all',
    'Ver mesas': 'See tables',
    Sortear: 'Draw',
    'Sortear de novo': 'Draw again',
    'Mudar presentes': 'Change players',
    'Próximo sorteio': 'Next draw',
    'Sorteio {n}': 'Draw {n}',
    'Sorteio {n} de {total}': 'Draw {n} of {total}',
    'Este é o último sorteio de hoje.': 'This is the last draw of the day.',
    'Os sorteios de hoje já foram feitos. O dia de liga acabou.': 'All of today’s draws are done. The league day is over.',
    'A liga já teve os {n} dias.': 'The league has already had its {n} days.',
    'Mesa {mesa}': 'Table {mesa}',
    Aguardando: 'Waiting',
    'Entram primeiro no próximo sorteio.': 'They go first in the next draw.',
    'Esta mesa se repete: o grupo já jogou 1 vez.': 'This table is a repeat: the group already played once.',
    'Esta mesa se repete: o grupo já jogou {n} vezes.': 'This table is a repeat: the group already played {n} times.',
  },
});

const CHAVE = 'sorteio';
const hoje = () => new Date().toLocaleDateString('sv');
const grupo = nomes => nomes.toSorted().join('|');

function embaralhar(lista) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [l[i], l[k]] = [l[k], l[i]];
  }
  return l;
}

// só mesas de 4 e 3; com 5 presentes, 2 aguardam
function tamanhos(n) {
  if (n < 3) return [];
  if (n === 5) return [3];
  const de3 = (4 - n % 4) % 4;
  return [...Array((n - 3 * de3) / 4).fill(4), ...Array(de3).fill(3)];
}

function pares(nomes) {
  return nomes.flatMap((a, i) => nomes.slice(i + 1).map(b => grupo([a, b])));
}

function contagem(lista) {
  const vezes = new Map();
  for (const x of lista) vezes.set(x, (vezes.get(x) || 0) + 1);
  return x => vezes.get(x) || 0;
}

// quem aguardou entra primeiro; depois pesam não repetir a mesma mesa, revezar as mesas de 3 e não repetir adversários
export function sortear(presentes, jogadas, primeiro = []) {
  const doGrupo = contagem(jogadas.map(grupo));
  const doPar = contagem(jogadas.flatMap(pares));
  const em3 = contagem(jogadas.filter(m => m.length === 3).flat());
  const custo = (nomes, espera) => {
    if (espera) return nomes.filter(n => primeiro.includes(n)).length * 1e10;
    const repetidos = pares(nomes).reduce((s, p) => s + 100 * doPar(p) ** 2, 0);
    const curta = nomes.length === 3 ? nomes.reduce((s, n) => s + 1e4 * em3(n) ** 2, 0) : 0;
    return repetidos + curta + 1e8 * doGrupo(grupo(nomes)) ** 2;
  };
  let melhor = null;
  for (let tentativa = 0; tentativa < (presentes.length > 24 ? 10 : 40); tentativa++) {
    const fila = embaralhar(presentes);
    const mesas = tamanhos(fila.length).map(n => fila.splice(0, n));
    const espera = mesas.length;
    mesas.push(fila);
    let mudou = true;
    while (mudou) {
      mudou = false;
      for (let a = 0; a < mesas.length; a++) {
        for (let b = a + 1; b < mesas.length; b++) {
          for (let x = 0; x < mesas[a].length; x++) {
            for (let y = 0; y < mesas[b].length; y++) {
              const antes = custo(mesas[a], a === espera) + custo(mesas[b], b === espera);
              const trocar = () => { [mesas[a][x], mesas[b][y]] = [mesas[b][y], mesas[a][x]]; };
              trocar();
              if (custo(mesas[a], a === espera) + custo(mesas[b], b === espera) < antes) mudou = true;
              else trocar();
            }
          }
        }
      }
    }
    const total = mesas.reduce((s, m, i) => s + custo(m, i === espera), 0);
    if (!melhor || total < melhor.total) melhor = { total, mesas: mesas.slice(0, espera), espera: mesas[espera] };
  }
  return { mesas: melhor.mesas, espera: melhor.espera };
}

function el(tag, props = {}, ...filhos) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...filhos.filter(Boolean));
  return e;
}

const botao = (texto, onclick, className = '') => el('button', { type: 'button', onclick, className }, texto);

export function ligarSorteio(ligaAberta, arteDe) {
  const tela = document.querySelector('#sorteio');
  const palco = tela.querySelector('.palco');
  const rodape = tela.querySelector('.rodape');
  let liga = null;
  let dia = null;
  // sorteio que está na tela; igual ao total quando o próximo ainda vai ser feito
  let vendo = 0;

  // presentes e mesas do dia ficam só neste aparelho
  function abrirDia() {
    const salvo = JSON.parse(localStorage.getItem(CHAVE)) || {};
    dia = salvo.liga === liga.id && salvo.dia === hoje() 
      ? { antes: 0, ...salvo } : { liga: liga.id, dia: hoje(), antes: 0, presentes: [], partidas: [] };
    const nomes = liga.jogadores.map(j => j.nome);
    dia.presentes = dia.presentes.filter(n => nomes.includes(n));
    // sorteios de hoje feitos em outro aparelho, contados pelas mesas já lançadas
    if (!dia.partidas.length) {
      const jogos = contagem(liga.mesas.filter(m => m.dia === dia.dia).flatMap(m => m.nomes));
      dia.antes = Math.max(0, ...nomes.map(jogos));
    }
  }

  const guardar = () => localStorage.setItem(CHAVE, JSON.stringify(dia));

  // mesas da planilha mais as sorteadas hoje que ainda não foram lançadas
  function jogadas(ate) {
    const lancadas = liga.mesas.map(m => m.nomes);
    const deHoje = liga.mesas.filter(m => m.dia === dia.dia).map(m => grupo(m.nomes));
    const faltam = dia.partidas.slice(0, ate).flatMap(p => p.mesas).filter(m => {
      const i = deHoje.indexOf(grupo(m));
      if (i >= 0) deHoje.splice(i, 1);
      return i < 0;
    });
    return { todas: [...lancadas, ...faltam], hoje: [...liga.mesas.filter(m => m.dia === dia.dia).map(m => m.nomes), ...faltam] };
  }

  function carta(nome, tag = 'div') {
    const j = liga.jogadores.find(x => x.nome === nome) || { nome };
    const arte = arteDe(j);
    return el(tag, { className: 'carta' }, el('span', { className: 'virar' },
      el('span', { className: 'frente' }, arte && el('img', { src: arte, alt: '' }), el('b', {}, nome), el('small', {}, j.deck || '')),
      el('span', { className: 'verso' })));
  }

  function contar() {
    const n = dia.presentes.length;
    const lugares = tamanhos(n);
    const de = k => {
      const quantas = lugares.filter(x => x === k).length;
      return quantas && t(quantas === 1 ? '1 mesa de {k}' : '{n} mesas de {k}', { n: quantas, k });
    };
    const divisao = n < 3 ? t('São precisos pelo menos 3 jogadores.') : [
      de(4), de(3), n === 5 && t('{n} aguardando', { n: 2 }),
    ].filter(Boolean).join(', ');
    rodape.querySelector('p').replaceChildren(el('b', {}, n === 1 ? t('1 presente') : t('{n} presentes', { n })), el('span', {}, divisao));
    rodape.querySelector('.principal').disabled = n < 3;
    rodape.querySelector('.limpar').disabled = !n;
  }

  function mostrarPresenca() {
    const fim = encerrado();
    if (fim) {
      palco.replaceChildren(el('p', { className: 'contador' }, el('b', {}, fim)));
      rodape.replaceChildren();
      return;
    }
    const jogos = contagem(jogadas(vendo).hoje.flat());
    const espera = dia.partidas[vendo - 1]?.espera || [];
    const lista = liga.jogadores.map(j => j.nome).sort((a, b) => a.localeCompare(b)).map(nome => {
      const e = carta(nome, 'button');
      e.type = 'button';
      e.setAttribute('aria-pressed', dia.presentes.includes(nome));
      const nota = espera.includes(nome) ? t('estava aguardando') : jogos(nome) > 0 && t('já jogou {n} hoje', { n: jogos(nome) });
      if (nota) e.append(el('i', {}, nota));
      e.addEventListener('click', () => {
        const dentro = dia.presentes.includes(nome);
        dia.presentes = dentro ? dia.presentes.filter(n => n !== nome) : [...dia.presentes, nome];
        e.setAttribute('aria-pressed', !dentro);
        guardar();
        contar();
      });
      return e;
    });
    palco.replaceChildren(contador(dia.antes + vendo + 1),
      el('p', {}, lista.length ? t(vendo ? 'Desmarque quem foi embora e marque quem chegou.' : 'Toque em quem está na loja agora.') : t('Ninguém cadastrado ainda.')),
      el('div', { className: 'presenca' }, ...lista));
    rodape.replaceChildren(el('p', { role: 'status' }),
      dia.partidas.length ? botao(t('Ver mesas'), () => { vendo = dia.partidas.length - 1; mostrarMesas(); }) : '',
      botao(t('Limpar marcações'), () => { dia.presentes = []; guardar(); mostrarPresenca(); }, 'limpar'),
      botao(t('Sortear'), fazerSorteio, 'principal'));
    contar();
  }

  function fazerSorteio() {
    const espera = dia.partidas[vendo - 1]?.espera || [];
    dia.partidas[vendo] = sortear(dia.presentes, jogadas(vendo).todas, espera);
    guardar();
    mostrarMesas(true);
  }

  function contador(n) {
    const { porDia } = liga.regras;
    return el('p', { className: 'contador' }, el('b', {}, t('Sorteio {n} de {total}', { n, total: porDia })),
      n === porDia && ` ${t('Este é o último sorteio de hoje.')}`);
  }

  // dia que já teve todos os sorteios, ou liga que já teve todos os dias
  function encerrado() {
    const { porDia, dias } = liga.regras;
    if (dia.antes + vendo >= porDia) return t('Os sorteios de hoje já foram feitos. O dia de liga acabou.');
    const jogados = new Set(liga.mesas.map(m => m.dia));
    return !jogados.has(dia.dia) && jogados.size >= dias && t('A liga já teve os {n} dias.', { n: dias });
  }

  function avisoRepetida(n) {
    if (!n) return null;
    return el('p', {}, t(n === 1 ? 'Esta mesa se repete: o grupo já jogou 1 vez.' : 'Esta mesa se repete: o grupo já jogou {n} vezes.', { n }));
  }

  function mostrarMesas(animar = false) {
    const { mesas, espera } = dia.partidas[vendo];
    const vezes = contagem(jogadas(vendo).todas.map(grupo));
    const ultima = vendo === dia.partidas.length - 1;
    const numero = dia.antes + vendo + 1;
    const blocos = mesas.map((nomes, i) => el('section', {},
      el('h3', {}, t('Mesa {mesa}', { mesa: i + 1 })),
      el('div', { className: 'lugares' }, ...nomes.map(n => carta(n))),
      avisoRepetida(vezes(grupo(nomes)))));
    if (espera.length) {
      blocos.push(el('p', { className: 'aguardando' }, el('b', {}, `${t('Aguardando')}: ${espera.join(', ')}`),
        numero < liga.regras.porDia && ` ${t('Entram primeiro no próximo sorteio.')}`));
    }
    const abas = dia.partidas.length > 1 && el('div', { className: 'abas' }, ...dia.partidas.map((_, i) => {
      const b = botao(t('Sorteio {n}', { n: dia.antes + i + 1 }), () => { vendo = i; mostrarMesas(); });
      b.setAttribute('aria-pressed', i === vendo);
      return b;
    }));
    palco.replaceChildren(...[contador(numero), abas, el('div', { className: blocos.length > 2 ? 'mesas' : 'mesas poucas' }, ...blocos)].filter(Boolean));
    palco.scrollTop = 0;
    rodape.replaceChildren(...(ultima ? [
      botao(t('Mudar presentes'), mostrarPresenca),
      botao(t('Sortear de novo'), fazerSorteio),
      numero < liga.regras.porDia && botao(t('Próximo sorteio'), () => { vendo += 1; mostrarPresenca(); }, 'principal'),
    ].filter(Boolean) : []));
    if (animar) distribuir();
  }

  // as cartas entram viradas, embaralham no centro, abrem em leque, vão uma a uma para as mesas e viram juntas
  async function distribuir() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const estas = palco.querySelector('.mesas');
    palco.classList.add('sorteando');
    estas.style.visibility = 'hidden';
    // arte decodificada antes, para não travar na hora de virar
    await Promise.race([
      Promise.allSettled([...estas.querySelectorAll('img')].map(img => img.decode())),
      new Promise(ok => { setTimeout(ok, 800); }),
    ]);
    if (!palco.contains(estas)) return;
    estas.style.visibility = '';

    const { left, top, width, height } = palco.getBoundingClientRect();
    const mesas = [...estas.children].map(s => [...s.querySelectorAll('.carta')]);
    const ordem = [0, 1, 2, 3].flatMap(lugar => mesas.map(m => m[lugar]).filter(Boolean));
    const n = ordem.length;
    const lugares = ordem.map(c => c.getBoundingClientRect());
    const larg = Math.min(150, width * 0.3);
    const abre = larg * 0.62;
    const abertura = Math.min(76, n * 11);
    // o leque inteiro cabe na largura da tela
    const raio = Math.min(larg * 2.4, (width / 2 - larg * 0.76) / Math.sin(abertura * Math.PI / 360));
    const passo = Math.min(120, 1500 / n);
    const saida = 2750;
    const virada = saida + (n - 1) * passo + 640;
    const [suave, solta, puxa] = ['cubic-bezier(.45, 0, .25, 1)', 'cubic-bezier(.2, .7, .2, 1)', 'cubic-bezier(.5, 0, .8, .5)'];

    const voos = ordem.map((c, i) => {
      const r = lugares[i];
      const x = left + width / 2 - r.left - r.width / 2;
      const y = top + height * 0.46 - r.top - r.height / 2;
      const lado = i % 2 ? 1 : -1;
      const parte = n > 1 ? i / (n - 1) : 0.5;
      const torto = (i * 37) % 7 - 3;
      const maior = larg / r.width;
      const pose = (dx, dy, giro, escala = maior) => ({ transform: `translate(${x + dx}px, ${y + dy}px) rotate(${giro}deg) scale(${escala})` });
      const monte = pose(0, -i * 1.2, torto);
      const metade = pose(lado * abre, -i * 1.2, lado * 7);
      const cai = pose(lado * abre * 0.3, -larg * 0.22 - i * 1.2, lado * 3);
      const giro = (parte - 0.5) * abertura;
      const angulo = giro * Math.PI / 180;
      const leque = pose(Math.sin(angulo) * raio, (1 - Math.cos(angulo)) * raio - larg * 0.1, giro);
      const sai = saida + i * passo;
      const chega = sai + 580;
      const atraso = parte * 180;
      const quadros = [
        [0, { ...pose(lado * width * 0.25, height * 0.75, lado * 40), opacity: 0 }, solta],
        [atraso, { ...pose(lado * width * 0.25, height * 0.75, lado * 40), opacity: 1 }, solta],
        [520 + atraso, monte, suave],
        [760, monte, suave],
        [1000, metade, suave],
        [1040 + atraso, metade, puxa],
        [1130 + atraso, cai, solta],
        [1260 + atraso, monte, suave],
        [1460, monte, suave],
        [1690, metade, suave],
        [1720 + atraso, metade, puxa],
        [1810 + atraso, cai, solta],
        [1930 + atraso, monte, suave],
        [2120, monte, suave],
        [2420, leque, suave],
        [2480, leque, suave],
        [saida - 10, pose(0, -i * 1.2, 0), 'linear'],
        [sai, pose(0, -i * 1.2, 0), suave],
        [chega, { transform: 'translate(0px, 0px) rotate(360deg) scale(1)' }, 'linear'],
      ];
      c.style.zIndex = n - i;
      const voo = c.animate(quadros.map(([quando, quadro, easing]) => ({ opacity: 1, ...quadro, easing, offset: quando / chega })), { duration: chega });
      const vira = c.querySelector('.virar').animate([
        { transform: 'rotateY(180deg) scale(1)', easing: 'cubic-bezier(.5, 0, .9, .6)' },
        { transform: 'rotateY(90deg) scale(1.1)', easing: 'cubic-bezier(.1, .5, .3, 1)' },
        { transform: 'rotateY(0deg) scale(1)' },
      ], { duration: 720, delay: virada, fill: 'backwards' });
      return Promise.allSettled([voo.finished, vira.finished]).then(() => { c.style.zIndex = ''; });
    });
    // um toque pula a animação
    palco.addEventListener('click', () => estas.getAnimations({ subtree: true }).forEach(a => a.finish()), { once: true });
    await Promise.all(voos);
    if (palco.contains(estas)) palco.classList.remove('sorteando');
  }

  document.querySelector('#abrir-sorteio').addEventListener('click', () => {
    liga = ligaAberta();
    abrirDia();
    vendo = Math.max(0, dia.partidas.length - 1);
    palco.classList.remove('sorteando');
    tela.showModal();
    if (dia.partidas.length) mostrarMesas();
    else mostrarPresenca();
  });

  tela.querySelector('[value=fechar]').addEventListener('click', () => tela.close());
}
