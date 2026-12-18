# Empacota site/ para publicar ao lado de um WordPress (references/site-completo.md, seção 8).
# Uso: python empacotar.py <pasta-do-projeto> [sufixo-de-teste]
# A home entra como inicio.html, porque o index.php da raiz é do WordPress. Com o sufixo (ex.: -novo), cada página em
# pasta entra como <pasta><sufixo>/, para testar no domínio antes da troca; sem ele, com os nomes finais.
import os
import sys
import zipfile

# No servidor continuam sendo do WordPress (robots, mapa do site, 404) ou só valem na Cloudflare (_headers).
FORA = {'robots.txt', 'sitemap.xml', '404.html', '_headers'}

if len(sys.argv) < 2:
    sys.exit('uso: python empacotar.py <pasta-do-projeto> [sufixo-de-teste]')
projeto = sys.argv[1]
sufixo = sys.argv[2] if len(sys.argv) > 2 else ''
site = os.path.join(projeto, 'site')
destino = os.path.join(projeto, 'site-novo.zip')

with zipfile.ZipFile(destino, 'w', zipfile.ZIP_DEFLATED) as z:
    for raiz, _, arquivos in os.walk(site):
        for f in sorted(arquivos):
            rel = os.path.relpath(os.path.join(raiz, f), site).replace(os.sep, '/')
            if rel in FORA:
                continue
            if rel == 'index.html':
                nome = 'inicio.html'
            elif sufixo and rel.endswith('/index.html'):
                nome = rel[:-len('/index.html')] + sufixo + '/index.html'
            else:
                nome = rel
            z.write(os.path.join(raiz, f), nome)
    nomes = z.namelist()
assert 'inicio.html' in nomes and 'index.html' not in nomes, 'a home tem de entrar como inicio.html'
print(f'{len(nomes)} arquivos, {os.path.getsize(destino)} bytes em {destino}')
