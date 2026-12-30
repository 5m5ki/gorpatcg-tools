"""Atualiza dados/pokemon.json, dados/onepiece.json e dados/genesys.csv."""
import json
import re
import time
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

DADOS = Path(__file__).resolve().parent.parent / 'dados'


def baixar(url):
    for espera in (1, 1, 1, 2, 2, 2) * 10:
        try:
            with urlopen(Request(url, headers={'User-Agent': 'top8/1.0'}), timeout=60) as r:
                return json.load(r)
        except (HTTPError, URLError, TimeoutError) as erro:
            if isinstance(erro, HTTPError) and erro.code < 500 and erro.code != 429:
                raise
            time.sleep(espera)
    raise SystemExit(f'sem resposta: {url}')


def gravar(nome, dados):
    texto = json.dumps(dados, ensure_ascii=False, separators=(',', ':'))
    (DADOS / nome).write_text(texto.replace('],[', '],\n[') + '\n', encoding='utf-8')
    print(nome, len(dados['cartas']))


def pokemon():
    cartas, colecoes, artistas, datas = [], {}, {}, {}
    pagina = 1
    while True:
        q = urlencode({'page': pagina, 'pageSize': 250,
                       'select': 'name,artist,images,set'})
        r = baixar(f'https://api.pokemontcg.io/v2/cards?{q}')
        for c in r['data']:
            url = c['images'].get('large', '')
            img = (re.fullmatch(r'https://images\.pokemontcg\.io/([^/]+)/(.+)_hires\.png', url)
                   or re.fullmatch(r'https://images\.scrydex\.com/pokemon/(.+)-([^-/]+)/large', url))
            if not img:
                continue
            colecoes[img[1]] = [c['set']['name'], int('scrydex' in url)]
            artista = artistas.setdefault(c.get('artist', ''), len(artistas))
            cartas.append([c['name'], img[1], img[2], artista])
            datas[img[1]] = c['set']['releaseDate']
        if pagina * 250 >= r['totalCount']:
            break
        pagina += 1
    cartas.sort(key=lambda c: int(re.sub(r'\D', '', c[2]) or 0))
    cartas.sort(key=lambda c: (datas[c[1]], c[1]), reverse=True)
    gravar('pokemon.json', {'colecoes': colecoes, 'artistas': list(artistas), 'cartas': cartas})


def onepiece():
    cartas, vistas = [], set()
    for lista in ('allSetCards', 'allSTCards', 'allPromos'):
        for c in baixar(f'https://optcgapi.com/api/{lista}/'):
            img = (c.get('card_image') or '').rpartition('/')[2]
            if not img or img in vistas:
                continue
            vistas.add(img)
            nome = re.sub(r' \((\d+|[A-Z]+\d*-\d+)\)| - [A-Z]+\d*-\d+', '', c['card_name'])
            nome, _, versao = nome.partition(' (')
            detalhe = ' · '.join(filter(None, [c['card_set_id'], versao.rstrip(')').replace(') (', ', ')]))
            cartas.append([nome.strip(), img, detalhe])
    # a versão normal vem antes das promocionais do mesmo código
    cartas.sort(key=lambda c: (c[2].split(' · ')[0], ' · ' in c[2], c[1]))
    gravar('onepiece.json', {'cartas': cartas})


def chave(nome):
    # o _ impede a planilha de ler a carta "7" como número
    return '_' + re.sub(r'[^a-z0-9]', '', nome.lower())


def genesys():
    # a planilha da liga lê este arquivo: carta, L (Link) ou P (Pêndulo), nome pelo qual ela conta no deck
    linhas = {}
    for c in baixar('https://db.ygoprodeck.com/api/v7/cardinfo.php?misc=yes&format=genesys')['data']:
        info = c['misc_info'][0]
        if 'TCG' not in info['formats'] or c['frameType'] in ('skill', 'token'):
            continue
        tipo = 'L' if c['frameType'] == 'link' else 'P' if 'pendulum' in c['frameType'] else ''
        nome = chave(c['name'])
        if nome == '_':
            continue
        vale = chave(info.get('treated_as', c['name']))
        linhas[nome] = f'{nome},{tipo},{vale if vale != nome else ""}'
    (DADOS / 'genesys.csv').write_text('\n'.join(['carta,tipo,nome', *sorted(linhas.values())]) + '\n', encoding='utf-8')
    print('genesys.csv', len(linhas))


if __name__ == '__main__':
    genesys()
    onepiece()
    pokemon()
