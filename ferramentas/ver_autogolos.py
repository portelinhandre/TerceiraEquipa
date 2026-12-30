# Uso: python3 ferramentas/ver_autogolos.py AAAA-MM-DD   (só lê e mostra: autogolos e golos sem nome dos jogos desde essa data)
# Fonte: páginas de jogo do BetExplorer (robots.txt permite; 1 s entre pedidos). Leva cerca de 3 s por jogo: uma jornada da Liga 3, das quatro séries do CP e da Liga BPI são uns 45 jogos.
import re,html,subprocess,sys,time
B='https://www.betexplorer.com';D=sys.argv[1]
def g(p): time.sleep(1);return subprocess.run(['curl','-s','-m','20','-A','Mozilla/5.0 (X11; Linux x86_64)',B+p],capture_output=True,text=True,errors='replace').stdout
tx=lambda x:re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',x))).strip()
for c in ['liga-3']+['campeonato-de-portugal-group-'+x for x in 'abcd']+['liga-bpi-women','liga-next-gen-u23']:
    for p in dict.fromkeys(re.findall(rf'/football/portugal/{c}/[^"/]+/[A-Za-z0-9]{{8}}/',g(f'/football/portugal/{c}/results/'))):   # do mais recente para o mais antigo
        s=g(p);d=re.search(r'data-dt="(\d+),(\d+),(\d+)',s)
        if not d: print('por ler:',p);continue
        d='%s-%02d-%02d'%(d[3],int(d[2]),int(d[1]))
        if d<D: break
        n=[tx(x) for x in re.findall(r'teamsLink">([^<]*)<',s)][:2];i=s.find('list-details--shooters');b=s[i:s.find('</ul>',i)] if i>0 else ''
        for k,l in enumerate(b.split('<li ')[1:]):
            for r in re.split(r'<tr[^>]*>',l)[1:]:
                r=tx(r);so=re.sub(r'\(.*?\)|\d+(\+\d+)?\.','',r).strip()
                if 'own goal' in r or not so: print(d,c,'–'.join(n),'| golo de',n[k],'|',r)
