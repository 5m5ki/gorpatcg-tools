import { registrar, t } from './idioma.js';

registrar({
  en: {
    Selado: 'Sealed',
    'Nome da carta, em português ou inglês': 'Card name',
    'Nome em inglês ou código, como sv3-125': 'Name or code, such as sv3-125',
    'Nome em inglês ou código, como OP01-001': 'Name or code, such as OP01-001',
    Avançado: 'Advanced',
    Tradicional: 'Traditional',
    Padrão: 'Standard',
    Expandido: 'Expanded',
    'Muitas buscas seguidas. Espere um minuto e tente de novo.': 'Too many searches in a row. Wait a minute and try again.',
    'O banco de cartas não respondeu. Tente de novo.': 'The card database did not respond. Try again.',
    'Não consegui abrir a lista de cartas. Tente de novo.': 'Could not open the card list. Try again.',
  },
});

const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const espelho = url => `https://wsrv.nl/?url=${encodeURIComponent(url.replace('https://', ''))}`;

async function pedir(url, opcoes) {
  const r = await fetch(url, opcoes);
  if (r.status === 404) return null;
  if (r.status === 429) throw new Error(t('Muitas buscas seguidas. Espere um minuto e tente de novo.'));
  if (!r.ok) throw new Error(t('O banco de cartas não respondeu. Tente de novo.'));
  return r.json();
}

// Magic

const SCRYFALL = 'https://api.scryfall.com';

function facesMagic(carta) {
  const faces = carta.image_uris ? [carta] : carta.card_faces || [];
  return faces.filter(f => f.image_uris?.art_crop).map(f => ({
    carta: f.name,
    arte: f.image_uris.art_crop,
    mini: f.image_uris.art_crop,
    artista: f.artist || carta.artist || '',
    edicao: carta.set_name,
  }));
}

async function paginaMagic(url) {
  const r = await pedir(url);
  return r && {
    itens: r.data.flatMap(facesMagic),
    mais: r.has_more ? () => paginaMagic(r.next_page) : null,
  };
}

const magic = {
  nome: 'Magic',
  formatos: ['Standard', 'Pioneer', 'Modern', 'Legacy', 'Vintage', 'Pauper', 'Premodern', 'Commander', 'Duel Commander', 'Draft', 'Selado'],
  dica: 'Nome da carta, em português ou inglês',
  exemplo: { formato: 'Commander', jogadores: [
    'Ana Prado', 'Caio Menezes', 'Lívia Torres', 'Rafael Nunes', 'Júlia Sá', 'Otávio Reis',
    'Bia Camargo', 'Téo Vasques', 'Marina Lacerda', 'Davi Teles', 'Helena Moura', 'Igor Aguiar',
  ], decks: [
    'Atraxa, Praetors\' Voice',
    'Edgar Markov',
    'The Ur-Dragon',
    'Krenko, Mob Boss',
    'Kinnan, Bonder Prodigy',
    'Muldrotha, the Gravetide',
    'Yuriko, the Tiger\'s Shadow',
    'Korvold, Fae-Cursed King',
    'Lathril, Blade of the Elves',
    'Talrand, Sky Summoner',
    'Meren of Clan Nel Toth',
    'Niv-Mizzet, Parun',
    'Sythis, Harvest\'s Hand',
    'Omnath, Locus of Creation',
    'Zur the Enchanter',
    'Winota, Joiner of Forces',
  ].map(c => [c, c]) },

  async buscar(texto) {
    const url = q => `${SCRYFALL}/cards/search?${new URLSearchParams({ q, unique: 'art' })}`;
    return await paginaMagic(url(texto)) || paginaMagic(url(`(${texto}) lang:any`));
  },

  async porNome(nomes) {
    const r = await pedir(`${SCRYFALL}/cards/collection`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifiers: nomes.map(name => ({ name })) }),
    });
    const achadas = new Map();
    for (const c of r.data) {
      for (const n of [c.name, ...c.name.split(' // ')]) achadas.set(semAcento(n), facesMagic(c)[0]);
    }
    return nomes.map(n => achadas.get(semAcento(n)));
  },
};

// Yu-Gi-Oh!

const YGO = 'https://db.ygoprodeck.com/api/v7/cardinfo.php';

const artesYgo = c => c.card_images.map(i => ({
  carta: c.name,
  arte: espelho(i.image_url_cropped),
  mini: `${espelho(i.image_url_cropped)}&w=300`,
  artista: '',
  edicao: c.humanReadableCardType || c.type,
}));

async function paginaYgo(filtro, offset = 0) {
  const r = await fetch(`${YGO}?${new URLSearchParams({ ...filtro, num: 24, offset })}`);
  if (r.status === 400) return null;
  if (!r.ok) throw new Error(t('O banco de cartas não respondeu. Tente de novo.'));
  const { data, meta } = await r.json();
  return {
    itens: data.flatMap(artesYgo),
    mais: meta.rows_remaining > 0 ? () => paginaYgo(filtro, meta.next_page_offset) : null,
  };
}

const yugioh = {
  nome: 'Yu-Gi-Oh!',
  formatos: ['Avançado', 'Genesys', 'Tradicional', 'GOAT', 'Edison', 'Speed Duel', 'Rush Duel'],
  dica: 'Nome da carta, em português ou inglês',
  janela: [0, 0.03, 1, 0.8],
  exemplo: { formato: 'Avançado', jogadores: [
    'Nara Brandão', 'Bruno Pires', 'Clara Falcão', 'Vítor Rocha', 'Sofia Amaral', 'Heitor Lins',
    'Luana Freire', 'Miguel Couto', 'Yara Sampaio', 'Enzo Barreto', 'Tainá Farias', 'Leandro Paiva',
  ], decks: [
    ['Blue-Eyes', 'Blue-Eyes White Dragon'],
    ['Snake-Eye', 'Snake-Eye Ash'],
    ['Dark Magician', 'Dark Magician'],
    ['Sky Striker', 'Sky Striker Ace - Raye'],
    ['Kashtira', 'Kashtira Fenrir'],
    ['Labrynth', 'Lady Labrynth of the Silver Castle'],
    ['Branded', 'Mirrorjade the Iceblade Dragon'],
    ['Tearlaments', 'Tearlaments Kitkallos'],
    ['Red-Eyes', 'Red-Eyes Black Dragon'],
    ['Salamangreat', 'Salamangreat Heatleo'],
    ['Eldlich', 'Eldlich the Golden Lord'],
    ['Stardust', 'Stardust Dragon'],
    ['Runick', 'Hugin the Runick Wings'],
    ['Swordsoul', 'Swordsoul of Mo Ye'],
    ['HERO', 'Elemental HERO Neos'],
    ['Exodia', 'Exodia the Forbidden One'],
  ] },

  async buscar(texto) {
    return await paginaYgo({ fname: texto }) || paginaYgo({ fname: texto, language: 'pt' });
  },

  async porNome(nomes) {
    const achar = async (lista, idioma) => {
      if (!lista.length) return new Map();
      const r = await paginaYgo({ name: lista.join('|'), ...idioma });
      return new Map((r?.itens || []).reverse().map(a => [semAcento(a.carta), a]));
    };
    const ingles = await achar(nomes);
    const portugues = await achar(nomes.filter(n => !ingles.has(semAcento(n))), { language: 'pt' });
    return nomes.map(n => ingles.get(semAcento(n)) || portugues.get(semAcento(n)));
  },
};

// Pokémon e One Piece usam as listas de dados/, geradas por scripts/atualizar_cartas.py

function listaLocal(arquivo, montar) {
  let lista = null;
  const carregar = () => {
    lista ||= pedir(arquivo).then(montar).catch(() => {
      lista = null;
      throw new Error(t('Não consegui abrir a lista de cartas. Tente de novo.'));
    });
    return lista;
  };
  const pagina = (achadas, inicio) => ({
    itens: achadas.slice(inicio, inicio + 30),
    mais: achadas.length > inicio + 30 ? () => pagina(achadas, inicio + 30) : null,
  });
  return {
    async buscar(texto) {
      const alvo = semAcento(texto);
      const termos = alvo.split(/\s+/);
      const nota = c => (c.busca === alvo || c.codigo === alvo ? 0 : c.busca.startsWith(alvo) ? 1 : 2);
      const achadas = (await carregar())
        .filter(c => termos.every(t => c.busca.includes(t) || c.codigo.includes(t)))
        .sort((a, b) => nota(a) - nota(b));
      return pagina(achadas, 0);
    },
    async porNome(nomes) {
      const cartas = await carregar();
      return nomes.map(n => {
        const alvo = semAcento(n);
        return cartas.find(c => c.codigo === alvo || c.busca === alvo);
      });
    },
  };
}

const pokemon = {
  nome: 'Pokémon',
  formatos: ['Padrão', 'Expandido', 'GLC', 'Draft'],
  dica: 'Nome em inglês ou código, como sv3-125',
  janela: [0.08, 0.15, 0.84, 0.31],
  exemplo: { formato: 'Padrão', jogadores: [
    'Alice Fontes', 'Gustavo Leal', 'Cecília Matos', 'Pedro Viana', 'Isadora Melo', 'Samuel Braga',
    'Lorena Dias', 'André Queiroz', 'Manuela Serra', 'Felipe Antunes', 'Elisa Galvão', 'Renan Toledo',
  ], decks: [
    ['Lugia VSTAR', 'swsh12-139'],
    ['Gardevoir ex', 'sv1-86'],
    ['Miraidon ex', 'sv1-81'],
    ['Charizard ex', 'sv3pt5-199'],
    ['Chien-Pao ex', 'sv2-61'],
    ['Giratina VSTAR', 'swsh11-131'],
    ['Iron Hands ex', 'sv4-70'],
    ['Roaring Moon ex', 'sv4-124'],
    ['Dragapult ex', 'sv6-130'],
    ['Raging Bolt ex', 'sv5-123'],
    ['Gholdengo ex', 'sv4-139'],
    ['Mew VMAX', 'swsh8-114'],
    ['Palkia VSTAR', 'swsh10-40'],
    ['Pidgeot ex', 'sv3-164'],
    ['Terapagos ex', 'sv7-128'],
    ['Archaludon ex', 'sv8-130'],
  ] },
  ...listaLocal('dados/pokemon.json', d => d.cartas.map(([nome, colecao, numero, artista]) => {
    const [edicao, scrydex] = d.colecoes[colecao];
    const base = scrydex
      ? `https://images.scrydex.com/pokemon/${colecao}-${numero}/`
      : `https://images.pokemontcg.io/${colecao}/${numero}`;
    return {
      carta: nome,
      arte: base + (scrydex ? 'large' : '_hires.png'),
      mini: base + (scrydex ? 'small' : '.png'),
      artista: d.artistas[artista],
      edicao: `${edicao} ${numero}`,
      busca: semAcento(nome),
      codigo: `${colecao}-${numero}`.toLowerCase(),
    };
  })),
};

const onepiece = {
  nome: 'One Piece',
  formatos: ['Standard', 'Extra Regulation', 'Selado'],
  dica: 'Nome em inglês ou código, como OP01-001',
  // abaixo disso as imagens trazem "SAMPLE" escrito por cima
  janela: [0.04, 0.09, 0.92, 0.315],
  exemplo: { formato: 'Standard', jogadores: [
    'Diego Salles', 'Camila Porto', 'Thiago Rangel', 'Beatriz Lopes', 'Murilo Castro', 'Priscila Neves',
    'Joaquim Bastos', 'Letícia Duarte', 'Breno Azevedo', 'Renata Vidal', 'Hugo Siqueira', 'Paula Furtado',
  ], decks: [
    ['Shanks', 'OP09-001'],
    ['Luffy', 'OP05-060'],
    ['Zoro', 'OP01-001'],
    ['Bonney', 'OP07-019'],
    ['Katakuri', 'OP03-099'],
    ['Moria', 'OP06-080'],
    ['Doflamingo', 'OP01-060'],
    ['Ace', 'OP13-002'],
    ['Law', 'OP01-002'],
    ['Kaido', 'OP01-061'],
    ['Newgate', 'OP02-001'],
    ['Nami', 'OP03-040'],
    ['Enel', 'OP05-098'],
    ['Lucci', 'OP07-079'],
    ['Teach', 'OP09-081'],
    ['Rocks', 'OP17-039'],
  ] },
  ...listaLocal('dados/onepiece.json', d => d.cartas.map(([nome, img, detalhe]) => {
    const url = espelho(`https://optcgapi.com/media/static/Card_Images/${img}`);
    return {
      carta: nome,
      arte: url,
      mini: `${url}&w=300`,
      artista: '',
      edicao: detalhe,
      busca: semAcento(nome),
      codigo: detalhe.split(' · ')[0].toLowerCase(),
    };
  })),
};

export const JOGOS = { magic, pokemon, yugioh, onepiece };
