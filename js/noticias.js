import { idioma, local, registrar } from './idioma.js';

registrar({ en: { 'Notícias': 'News' } });

const resposta = await fetch('dados/noticias.json', { cache: 'no-cache' });
const noticias = (await resposta.json()).sort((a, b) => b.data.localeCompare(a.data));

function cartao(noticia) {
  const e = document.createElement('a');
  e.className = 'noticia';
  e.href = noticia.link;
  const capa = new Image();
  capa.src = noticia.capa;
  capa.alt = '';
  const data = document.createElement('time');
  data.dateTime = noticia.data;
  data.textContent = new Date(`${noticia.data}T12:00`).toLocaleDateString(local(), { day: 'numeric', month: 'long', year: 'numeric' });
  const titulo = document.createElement('h3');
  titulo.textContent = noticia.titulo[idioma()];
  const resumo = document.createElement('p');
  resumo.textContent = noticia.resumo[idioma()];
  const texto = document.createElement('div');
  texto.append(data, titulo, resumo);
  e.append(capa, texto);
  return e;
}

const mostrar = () => document.querySelector('#noticias').replaceChildren(...noticias.map(cartao));

document.addEventListener('idioma', mostrar);
mostrar();
