"""Taça AF Setúbal, seniores. Lê base/taca_afs.json, confere as contas e devolve a fase para dados.json e o percurso de cada equipa.
Quem chama é o constroi.py. Sozinho (python3 ferramentas/tacaafs.py) só mostra as tabelas."""
import json
from pathlib import Path
R=Path(__file__).resolve().parent.parent
MS=['jan.','fev.','mar.','abr.','mai.','jun.','jul.','ago.','set.','out.','nov.','dez.']
ML=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
dc=lambda d:f"{int(d[8:])} {MS[int(d[5:7])-1]}"
dl=lambda d:f"{int(d[8:])} de {ML[int(d[5:7])-1]} de {d[:4]}"
def conta(eq,J):
    T={t:dict(t=t,j=0,v=0,e=0,d=0,gm=0,gs=0,pts=0) for t in eq}
    for x in J:
        if not x['golos']: continue
        g=x['golos']
        for t,a,b in((x['casa'],*g),(x['fora'],*g[::-1])):
            r=T[t];r['j']+=1;r['gm']+=a;r['gs']+=b;r['v']+=a>b;r['e']+=a==b;r['d']+=a<b;r['pts']+=3*(a>b)+(a==b)
    # Artigo 11.º, n.º 2: pontos, diferença de golos, golos marcados
    return sorted(T.values(),key=lambda r:(-r['pts'],r['gs']-r['gm'],-r['gm']))
def taca(nomes):
    """nomes: {sigla:{nome,curto}} das equipas distritais."""
    B=json.load(open(R/'base/taca_afs.json'));FX=json.load(open(R/'base/taca_fichas.json'));FI={};S=[];cl={};n=lambda t:nomes[t]['curto']
    def fic(k,x,**m):
        # Ficha do jogo, no mesmo formato das fichas do campeonato. Chaves: CASA-FORA nos grupos, E1 a E15 nas eliminatórias.
        q=FX.get(k)
        if not q: return
        c,f=x['casa'],x['fora'];h=('ta-e%d-'%x['n'] if x.get('n') else 'ta-')+(c+'-'+f).lower();g=q.get('em_campo') or x['golos'];q={a:b for a,b in q.items() if a!='em_campo'}
        for t in(c,f):
            assert not q['marcadores'] or q.get('incompleta') or sum(y['eq']==t for y in q['marcadores'])==g[t==f],('os marcadores não dão o resultado',k)
            o=q['onzes'].get(t);assert not o or len(o['titulares'])==11 and len(set(o['titulares']+o['suplentes']))==11+len(o['suplentes']),('onze errado',k,t)
        x['id']=h;FI[h]=dict(j=x['j'],data=x['data'],casa=c,fora=f,golos=g,**m,**({'of':x['golos']} if g!=x['golos'] else {}),**q)
    for s,eq in B['series'].items():
        J=[dict(j=j,data=d,casa=c,fora=f,golos=B['oficial'].get(c+'-'+f) or g) for q,j,d,c,f,g in B['jogos'] if q==s]
        assert len(J)==len(eq)*(len(eq)-1)//2 and {frozenset((x['casa'],x['fora'])) for x in J}=={frozenset((a,b)) for a in eq for b in eq if a!=b},'série '+s
        for x in J: fic(x['casa']+'-'+x['fora'],x,s='Série '+s)
        T=conta(eq,J)
        for i,r in enumerate(T): cl[r['t']]=(s,i+1,r)
        S.append(dict(nome='Série '+s,texto='Uma só volta. Passaram as duas primeiras e os quatro melhores terceiros das seis séries.',tabela=T,jogos=J,**({'nota':B['notas'][s]} if s in B['notas'] else {})))
    # Artigo 11.º, n.º 4: coeficientes de pontos, diferença de golos, vitórias e golos marcados
    co=lambda t:(lambda r:(-r['pts']/r['j'],-(r['gm']-r['gs'])/r['j'],-r['v']/r['j'],-r['gm']/r['j']))(cl[t][2])
    P=lambda k:sorted((t for t in cl if cl[t][1]==k),key=co)
    E=B['eliminatorias'];RE=B['resultados_eliminatorias'];ap=set(P(1)+P(2)+P(3)[:4])
    assert ap=={t for x in E[0]['jogos'] for t in x[1:]},'as equipas do sorteio não são as apuradas'
    assert {x[1] for x in E[0]['jogos']}==set(P(1)+P(2)[:2]),'as equipas da casa não são as cabeças de série'
    for x in S:
        for r in x['tabela']: r['s']='Passou' if r['t'] in ap else ''
    # Eliminatórias: quem falta conhecer fica como a lista das equipas possíveis
    ven={};JG=[];CA=[];por={t:[] for t in cl}
    q=lambda v:[v] if isinstance(v,str) else ven[v]
    for i,e in enumerate(E):
        L=[]
        for k,a,b in e['jogos']:
            A,Z=q(a),q(b);g=RE.get(str(k));ven[k]=A+Z
            if g:
                assert len(A)==len(Z)==1,('resultado antes de se saber quem joga',k)
                w=g[2] if len(g)>2 else A[0] if g[0]>g[1] else Z[0];assert g[0]!=g[1] or len(g)>2,('falta quem passou',k);ven[k]=[w]
            if len(A)==len(Z)==1:
                x=dict(j=0,n=k,r=e['nome'],data=e['data'],casa=A[0],fora=Z[0],golos=g[:2] if g else None)
                if g and len(g)>2: x['obs']=f"{n(g[2])} passou"+(f", {g[3]}" if len(g)>3 else '')+'.'
                if not g and e.get('hora'): x['hp']=e['hora']+', salvo alteração'
                if g: fic('E%d'%k,x,r=e['nome'])
                JG.append(x)
                for t in(A[0],Z[0]): por[t].append(x)
            L.append(dict(n=k,a=A,b=Z,**({'v':ven[k][0]} if g else {})))
        CA.append(dict(nome=e['nome'],data=e['data'],jogos=L))
    el=dict(nome='Eliminatórias',elim=1,texto='Cada eliminatória é num só jogo. A 1.ª joga-se a 31 de janeiro, às 14h30, salvo nos campos com iluminação aprovada, onde a hora pode ser outra.',tabela=[],jogos=JG,caminho=CA)
    gr=lambda t:f"{cl[t][1]}.º na Série {cl[t][0]}"
    F=dict(id='taca-afs',de='1',nome='Taça AF Setúbal',curto='Taça AF Setúbal',titulo='Taça AF Setúbal',lead='Taça Joaquim José Sousa Marques.',texto='',
        eq={t:dict(nome=nomes[t]['nome'],curto=n(t),sig=t,emblema=True,serie=cl[t][0],leg=gr(t)) for t in sorted(cl,key=lambda t:(cl[t][1],co(t)))},series=[el]+S,fichas=FI)
    # Percurso de cada equipa, para a página da equipa e o ficheiro
    TQ={}
    for t in cl:
        r=cl[t][2];L=[]
        for x in sorted((x for y in S for x in y['jogos'] if t in(x['casa'],x['fora']) and x['golos']),key=lambda x:x['data'])+[x for x in por[t] if x['golos']]:
            c=x['casa']==t;a,b=x['golos'] if c else x['golos'][::-1]
            L.append([dc(x['data']),n(x['fora'] if c else x['casa'])+(' (casa)' if c else ' (fora)'),f"{a}–{b}",'V' if a>b else 'D' if a<b else 'E']+([x['id']] if x.get('id') else []))
        pr=[x for x in por[t] if not x['golos']]
        if pr: x=pr[0];sg=f"{x['r']}: {n(x['casa'])} – {n(x['fora'])}, {dl(x['data'])}."
        elif por[t]: sg=f"{por[t][-1]['r']}: {por[t][-1].get('obs') or 'último jogo na prova.'}" if ven[15]!=[t] else 'Ganhou a Taça.'
        else: sg='Ficou na fase de grupos.'
        if t in('CMO','CPI'): sg='O jogo entre CO Montijo e Cova da Piedade foi interrompido aos 43 minutos, com 1–2; conta como 0–3, por decisão do Conselho de Disciplina. '+sg
        TQ[t]=dict(titulo=f"Taça AF Setúbal: {gr(t)}, com {r['gm']}–{r['gs']} em golos",jogos=L,seguinte=sg)
    return F,TQ
if __name__=='__main__':
    N={t:e for p in json.load(open(R/'dados.json'))['provas'] for t,e in p['equipas'].items()};F,TQ=taca(N)
    for s in F['series'][1:]:
        print(s['nome']);[print('  ',f"{N[r['t']]['curto']:24}",r['j'],f"{r['v']}-{r['e']}-{r['d']}",f"{r['gm']}–{r['gs']}",r['pts'],r['s']) for r in s['tabela']]
    for r in F['series'][0]['caminho']: print(r['nome'],r['data'],r['jogos'])
