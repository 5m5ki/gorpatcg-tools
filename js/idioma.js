const CHAVE = 'idioma';
const textos = { pt: {}, en: {} };

let atual = localStorage.getItem(CHAVE) || (navigator.languages.some(l => l.startsWith('pt')) ? 'pt' : 'en');

export const idioma = () => atual;
export const local = () => (atual === 'pt' ? 'pt-BR' : 'en-US');

// sem tradução registrada, a própria chave é o texto em português
export function t(chave, valores = {}) {
  const texto = textos[atual][chave] ?? textos.pt[chave] ?? chave;
  return texto.replace(/\{(\w+)\}/g, (tudo, nome) => valores[nome] ?? tudo);
}

// data-t troca o texto; data-t-placeholder e data-t-rotulo trocam os atributos
export function traduzir(raiz = document) {
  document.documentElement.lang = local();
  for (const e of raiz.querySelectorAll('[data-t]')) {
    e.dataset.t ||= e.textContent.trim();
    e.textContent = t(e.dataset.t);
  }
  for (const e of raiz.querySelectorAll('[data-t-placeholder]')) {
    e.dataset.tPlaceholder ||= e.placeholder;
    e.placeholder = t(e.dataset.tPlaceholder);
  }
  for (const e of raiz.querySelectorAll('[data-t-rotulo]')) {
    e.dataset.tRotulo ||= e.getAttribute('aria-label');
    e.setAttribute('aria-label', t(e.dataset.tRotulo));
  }
}

export function registrar(novos) {
  for (const i of Object.keys(textos)) Object.assign(textos[i], novos[i]);
  traduzir();
}

export function trocar(novo) {
  atual = novo;
  localStorage.setItem(CHAVE, novo);
  traduzir();
  document.dispatchEvent(new Event('idioma'));
}
