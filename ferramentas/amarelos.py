'''Cartões amarelos por equipa, do comunicado "Contabilização de Cartões Amarelos" da FPF.
Uso: pdftotext -layout CO.pdf co.txt; python3 ferramentas/amarelos.py co.txt AAAA-MM-DD  -> amarelos.json
Cada equipa: [total, jogadores com amarelos, [[nome, amarelos], ...], quantos com 4 ou mais ficam sem nome].
Nomes só na Liga 3, no Campeonato de Portugal e na Liga BPI, e só de quem já está no plantel da página. Nas outras provas, só totais.'''
import re,json,os,sys,unicodedata,collections
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));J=lambda f:json.load(open(os.path.join(R,f),encoding='utf-8'))
PR={'LIGA 3 PLACARD':('nacional','l3'),'CAMPEONATO DE PORTUGAL':('nacional','cp'),'LIGA NEXT GEN':('sub23','s23'),'LIGA BPI':('feminino','fbpi'),'CAMPEONATO NACIONAL FEMININO II DIVISÃO':('feminino','fii-'),'CAMPEONATO NACIONAL FEMININO III DIVISÃO':('feminino','fiii-'),'CAMPEONATO NACIONAL FEMININO IV DIVISÃO':('feminino','fiv-')}
for a in('19','17','15'):PR[f'CAMPEONATO NACIONAL SUB-{a} I DIVISÃO']=(f'sub{a}','s');PR[f'CAMPEONATO NACIONAL SUB-{a} II DIVISÃO']=(f'sub{a}b','s')
FORA=('FUTSAL','LIGA PLACARD','LIGA FEMININA PLACARD')
sem=lambda s:''.join(c for c in unicodedata.normalize('NFD',s) if unicodedata.category(c)!='Mn').upper()
LIXO=set('SAD SDUQ SDQ LDA FUTEBOL FUTEBOLSAD FUT CLUBE CLUB SPORT SPORTING_ FC SC AC CD GD CF AD UD SU CS UF GDC CR CCRD CCR ADC ADRC ACRD UR UDS SG CA RP OS O A DE DO DA DOS E B S C D F U G R N I P ATL SPG GR SCU LGC CDC JD CAD CADE EB COL AF ID ARC SL AEF SCL GDR FORMACAO S.A.D'.split())
def tok(s):
    s=re.sub(r'[“”"\'’.\-–/(),]',' ',sem(s));return {x for x in s.split() if x not in LIXO}
# nomes que não se resolvem pelas palavras; por prova (prefixo do ficheiro) ou geral
X={'OLÍMPICO MONTIJO':'Montijo','UNIÃO NOGUEIRENSE FC':'Nogueirense','LGC - SAD':'Lusitano','CFEA – CLUB FOOTBALL ESTRELA, SAD':'Amadora','CFEA-CLUB FOOTBALL ESTRELA':'Amadora','RP F.C.':'Racing Power','AVS - FUTEBOL SAD':'AVS|AFS','ESC. FUT. FEM. SETÚBAL':'Escola de Futebol Feminino','SPORT BENF. CAST. BRANCO':'Benfica e Castelo','S. ARRONCHES E BENFICA':'Arronches','CF BENFICA':'Clube Futebol Benfica','ESTRELA FC OURIQUENSE':'Ouriquense','AR PORTO ALTO':'Porto Alto','CA CULTURAL':'Pontinha','GR. UNIÃO SPORT':'Grupo União Sport|União Sport','V. C. PICO PEDRA':'Pico da Pedra','CD NACIONAL':'CD Nacional','EFBO':'EFBO|Escola de Futebol Benfica|Barreiros','GD EB D. JOÃO I':'João I','UNIÃO SC PAREDES':'Paredes','UD SERRA':'Serra','UD SANTARÉM, SAD':'União de Santarém','C. OLÍMPICO DO MONTIJO, FUT SAD':'Montijo','UF COMÉRCIO INDÚSTRIA':'Comércio','ATLÉTICO SAD':'Atlético','ATLÉTICO CP':'Atlético CP','JUVENTUDE SC':'Juventude','VITÓRIA FC':'Vitória FC','VITÓRIA SC, SAD':'Vitória SC','NAVAL 1893 SDQ':'Naval','N.E.G.E.':'NEGE','AF COL. ATLÂNTICO':'Atlântico','F.C. PORTO - SAD':'FC Porto','SPORTING CP, SAD':'Sporting CP','SL BENFICA, SAD':'SL Benfica','ACADÉMICA COIMBRA/SF':'Académica de Coimbra SF|Académica SF','ACADÉMICA COIMBRA/OAF':'Académica OAF|Académica de Coimbra','ACADÉMICA COIMBRA/OAF SDUQ':'Académica OAF|Académica de Coimbra','S.C. RIO TINTO':'Rio Tinto','UD LEIRIA, SAD':'Leiria','UD LEIRIA':'UD Leiria|União de Leiria|Leiria','DESTREZA AVENTURA':'Destreza','F.C. S. ROMÃO':'São Romão','CCR S. MARTINHO':'São Martinho','A.D. MARCO 09':'Marco 09','AD MARCO 09 SAD':'Marco 09','SPG. C. CRUZ':'da Cruz','CAD ENTRONCAMENTO':'Entroncamento','SC MARIA FONTE':'Maria da Fonte','UNIÃO 1919':'1919','AD PONTE BARCA':'Ponte da Barca','SERTANENSE FC':'Sertanense','SC LUSITÂNIA':'SC Lusitânia','F.C. MAIA LIDADOR':'Maia Lidador','S.C. CASTÊLO MAIA':'Castêlo','VITÓRIA SC':'Vitória SC','AC ALCANENENSE':'Alcanenense','AD OEIRAS':'Oeiras','CD SANTA CLARA':'Santa Clara','SANTA CLARA AÇORES SAD':'Santa Clara','ACADÉMICA SANTARÉM':'Académica de Santarém|Académica Santarém','LUSITÂNIA DE LOUROSA FC SAD':'Lourosa','LUSITÂNIA LOUROSA FC':'Lourosa','UNIÃO DESPORTIVA LAVRENSE':'Lavrense','UNIÃO DESPORTIVA OLIVEIRENSE FUTEBOL SAD':'Oliveirense','REGADINHAS FREIRIZ ADC':'Freiriz','JUVEFORCE - ADC PONTE VAGOS':'JuveForce'}
def ler(f):
    comp=None
    for l in open(f,encoding='utf8').read().replace('\f','\n').split('\n'):
        if not l.strip() or re.search(r'Pag\.:|Contabilização de Cart|^\s*Jogador\s+Clube',l):continue
        if re.match(r'^\s*(LIGA |CAMPEONATO )',l) and not re.search(r'\d\s*$',l):comp=l.strip();continue
        if not comp or any(x in comp for x in FORA):continue
        m=re.match(r'^\s*(\S.*?)\s{2,}(\S.*?)\s{2,}(\d+)\s*$',l)
        if m:yield comp,m[1],re.sub(r'\s+',' ',m[2]),int(m[3])
        elif re.search(r'[A-Z].*\s\d+\s*$',l):yield comp,l.strip().rsplit(None,1)[0],None,int(l.split()[-1])
def main(f,data):
    L=list(ler(f));D=collections.defaultdict(list)
    clubes={(c,k) for c,_,k,_ in L if k}
    for c,j,k,n in L:
        if k is None:   # nome comprido colado ao clube
            z=[q for cc,q in clubes if cc==c and j.endswith(' '+q)];assert z,(c,j);k=max(z,key=len);j=j[:-len(k)].strip()
        D[c,k].append((j,n))
    EQ={};o={};sem_eq=[];V=[]
    for c,(fi,pre) in PR.items():EQ[c]={t:e for p in J(fi+'.json')['provas'] if p['id'].startswith(pre) for t,e in p['equipas'].items()}
    for (c,k),L in sorted(D.items()):
        E=EQ[c];z=[]
        if k in X:
            for alt in X[k].split('|'):
                z=[t for t,e in E.items() if sem(alt) in sem(e['nome'])]
                if len(z)>1:z=[t for t in z if sem(re.sub(r' [“"]?B[”"]?$','',E[t]['nome']))==sem(alt)] or z
                if z:break
        else:
            K=tok(k);z=[t for t,e in E.items() if K and (K==tok(e['nome']) or K<=tok(e['nome']) or (tok(e['nome']) and tok(e['nome'])<=K))]
            if len(z)>1:z=[t for t in z if tok(E[t]['nome'])==K] or z
        if len(z)!=1:sem_eq.append((c,k,len(L),sum(n for _,n in L),z));continue
        V.append((c,k,E[z[0]]['nome']));o.setdefault(z[0],[]).extend(L)
    out={}
    for t,L in o.items():
        a=[sum(n for _,n in L),len(L)];e=next(E[t] for E in EQ.values() if t in E)
        if t.startswith('NAC-') or t in EQ['LIGA BPI']:
            pl=[x['nome'] for x in e.get('plantel') or []];alto=sorted((x for x in L if x[1]>=4),key=lambda x:-x[1]);nm=[]
            for j,n in alto:
                T=set(re.sub(r'[\-\'’.]',' ',sem(j)).split());q=[p for p in pl if (lambda s:len(s)>1 and s<=T)(set(re.sub(r'[\-\'’.]',' ',sem(p)).split()))]
                if len(q)==1 and q[0] not in [x[0] for x in nm]:nm.append([q[0],n])
            a+=[nm,len(alto)-len(nm)]
        out[t]=a
    if '-v' in sys.argv:[print('mapa',c[-22:],k,'->',n) for c,k,n in V]
    json.dump(dict(data=data,equipas=out),open(os.path.join(R,'amarelos.json'),'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    print(len(out),'equipas');print('sem equipa na página:');[print(' ',x) for x in sem_eq]
    for c,E in EQ.items():
        q=[(t,e['nome']) for t,e in E.items() if t not in out]
        if q:print('sem cartões:',c,q)
    return out
if __name__=='__main__':main(sys.argv[1],sys.argv[2])
