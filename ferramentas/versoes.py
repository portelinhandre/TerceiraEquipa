"""Põe em index.html, observador.html e sw.js a versão (resumo do conteúdo) dos ficheiros de estilo e de código.
Correr sempre que um destes ficheiros mudar: sem isto, quem já visitou a página fica com o estilo antigo guardado e vê tudo desarrumado.
Com --ver só confere e falha se estiver desatualizado."""
import hashlib,re,sys
from pathlib import Path
R=Path(__file__).resolve().parent.parent;mal=0
GERAL=('tema.js','visual.css','visual.js','exportar.js','plano.js','nomeacoes.js');OBS=('tema.js','observador.css','observador-regras.js','observador-textos.js','observador-relatorio.js','nomeacoes.js','observador-importar.js','observador.js')
for alvo,L in (('index.html',GERAL),('observador.html',OBS),('sw.js',GERAL+OBS+('mudar.js',)),('mudar.html',('tema.js','observador.css','mudar.js'))):
    a=(R/alvo).read_text();b=a
    for f in L:
        v=hashlib.sha1((R/f).read_bytes()).hexdigest()[:8]
        b,n=re.subn(r'(["\'])'+re.escape(f)+r'(\?v=\w+)?\1',lambda m:f'{m[1]}{f}?v={v}{m[1]}',b)
        assert n,(alvo,f)
    if a!=b:
        mal=1
        if '--ver' not in sys.argv:(R/alvo).write_text(b)
print('desatualizado' if mal and '--ver' in sys.argv else 'versões certas');sys.exit(mal if '--ver' in sys.argv else 0)
