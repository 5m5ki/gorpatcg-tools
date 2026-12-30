// lê e grava .xlsx sem biblioteca; .csv só na leitura

const bytes = texto => new TextEncoder().encode(texto);
const escapar = v => String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const TABELA = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});

function crc(dados) {
  let c = 0xffffffff;
  for (const b of dados) c = TABELA[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zipar(arquivos) {
  const partes = [];
  const indice = [];
  let pos = 0;
  for (const [caminho, texto] of Object.entries(arquivos)) {
    const nome = bytes(caminho);
    const dados = bytes(texto);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(12, 0x21, true);
    local.setUint32(14, crc(dados), true);
    local.setUint32(18, dados.length, true);
    local.setUint32(22, dados.length, true);
    local.setUint16(26, nome.length, true);
    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    new Uint8Array(central.buffer).set(new Uint8Array(local.buffer, 4, 26), 6);
    central.setUint32(42, pos, true);
    partes.push(local, nome, dados);
    indice.push(central, nome);
    pos += 30 + nome.length + dados.length;
  }
  const fim = new DataView(new ArrayBuffer(22));
  const total = Object.keys(arquivos).length;
  fim.setUint32(0, 0x06054b50, true);
  fim.setUint16(8, total, true);
  fim.setUint16(10, total, true);
  fim.setUint32(12, indice.reduce((s, p) => s + p.byteLength, 0), true);
  fim.setUint32(16, pos, true);
  return new Blob([...partes, ...indice, fim], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

async function abrirZip(buffer) {
  const v = new DataView(buffer);
  let fim = buffer.byteLength - 22;
  while (fim >= 0 && v.getUint32(fim, true) !== 0x06054b50) fim--;
  if (fim < 0) throw new Error('zip');
  const arquivos = new Map();
  let p = v.getUint32(fim + 16, true);
  for (let n = v.getUint16(fim + 10, true); n; n--) {
    const nome = v.getUint16(p + 28, true);
    arquivos.set(new TextDecoder().decode(new Uint8Array(buffer, p + 46, nome)), {
      metodo: v.getUint16(p + 10, true), tamanho: v.getUint32(p + 20, true), inicio: v.getUint32(p + 42, true),
    });
    p += 46 + nome + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return async caminho => {
    const a = arquivos.get(caminho);
    if (!a) return null;
    const de = a.inicio + 30 + v.getUint16(a.inicio + 26, true) + v.getUint16(a.inicio + 28, true);
    let corpo = new Blob([new Uint8Array(buffer, de, a.tamanho)]).stream();
    if (a.metodo) corpo = corpo.pipeThrough(new DecompressionStream('deflate-raw'));
    return new DOMParser().parseFromString(await new Response(corpo).text(), 'application/xml');
  };
}

export const letra = i => (i > 25 ? letra(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));

function celula(valor, ref, estilo) {
  if (valor === '' || valor == null) return '';
  if (valor.formula) return `<c r="${ref}"><f>${escapar(valor.formula)}</f><v>${valor.valor}</v></c>`;
  if (typeof valor === 'number') return `<c r="${ref}"><v>${valor}</v></c>`;
  return `<c r="${ref}" t="inlineStr"${estilo}><is><t xml:space="preserve">${escapar(valor)}</t></is></c>`;
}

export function gravar(titulo, linhas, larguras) {
  const cabeca = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const pacote = 'http://schemas.openxmlformats.org/package/2006';
  const tipo = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  const aba = titulo.replace(/[[\]:*?/\\']/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 31) || 'Liga';
  const dados = linhas.map((l, y) => (
    `<row r="${y + 1}">${l.map((v, x) => celula(v, letra(x) + (y + 1), y ? '' : ' s="1"')).join('')}</row>`)).join('');
  const colunas = larguras.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');
  return zipar({
    '[Content_Types].xml': `${cabeca}<Types xmlns="${pacote}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${tipo}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${tipo}.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${tipo}.styles+xml"/></Types>`,
    '_rels/.rels': `${cabeca}<Relationships xmlns="${pacote}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${cabeca}<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="${escapar(aba)}" sheetId="1" r:id="rId1"/></sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
    'xl/_rels/workbook.xml.rels': `${cabeca}<Relationships xmlns="${pacote}/relationships"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${cabeca}<styleSheet xmlns="${ns}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    'xl/worksheets/sheet1.xml': `${cabeca}<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${colunas}</cols><sheetData>${dados}</sheetData></worksheet>`,
  });
}

const nos = (raiz, nome) => [...raiz.getElementsByTagNameNS('*', nome)];
const textoDe = no => nos(no, 't').filter(x => x.parentNode.localName !== 'rPh').map(x => x.textContent).join('');

async function lerXlsx(buffer) {
  const abrir = await abrirZip(buffer);
  const [livro, relacoes, comuns] = await Promise.all(
    ['xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/sharedStrings.xml'].map(abrir));
  const textos = comuns ? nos(comuns, 'si').map(textoDe) : [];
  const alvos = new Map(nos(relacoes, 'Relationship').map(r => [r.getAttribute('Id'), r.getAttribute('Target')]));
  return Promise.all(nos(livro, 'sheet').map(async s => {
    const id = [...s.attributes].find(a => a.localName === 'id' && a.name !== 'id').value;
    const alvo = alvos.get(id);
    const folha = await abrir(alvo.startsWith('/') ? alvo.slice(1) : `xl/${alvo}`);
    if (!folha) return [];
    return nos(folha, 'row').map(linha => {
      const valores = [];
      nos(linha, 'c').forEach((c, i) => {
        const ref = c.getAttribute('r')?.match(/^[A-Z]+/)[0];
        const x = ref ? [...ref].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1 : i;
        const tipo = c.getAttribute('t');
        const v = nos(c, 'v')[0]?.textContent ?? '';
        if (tipo === 's') valores[x] = textos[v] ?? '';
        else if (tipo === 'inlineStr') valores[x] = textoDe(c);
        else valores[x] = v === '' || tipo && tipo !== 'n' ? v : Number(v);
      });
      return Array.from(valores, v => v ?? '');
    });
  }));
}

function lerCsv(buffer) {
  let texto;
  try {
    texto = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    texto = new TextDecoder('windows-1252').decode(buffer);
  }
  const primeira = texto.split(/\r?\n/, 1)[0];
  const separador = [';', '\t', ','].sort((a, b) => primeira.split(b).length - primeira.split(a).length)[0];
  const linhas = [[]];
  let campo = '';
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c !== '"') campo += c;
      else if (texto[i + 1] === '"') { campo += c; i++; } else aspas = false;
    } else if (c === '"' && !campo) aspas = true;
    else if (c === separador || c === '\n') {
      linhas.at(-1).push(campo);
      campo = '';
      if (c === '\n') linhas.push([]);
    } else if (c !== '\r') campo += c;
  }
  linhas.at(-1).push(campo);
  return [linhas];
}

// devolve as abas, cada uma como lista de linhas
export async function ler(arquivo) {
  const buffer = await arquivo.arrayBuffer();
  const zip = buffer.byteLength > 4 && new DataView(buffer).getUint32(0, true) === 0x04034b50;
  return zip ? lerXlsx(buffer) : lerCsv(buffer);
}
