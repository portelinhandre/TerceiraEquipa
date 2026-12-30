"""Taça da Liga e Taça de Portugal femininas. Lê base/tacas_fem.json e devolve as duas fases para feminino.json; junta o percurso a cada equipa.
Quem chama é o feminino.py. Regras: regulamentos da FPF de 2026/27, enviados pelo utilizador (index.html: TJ, regras, esquema; plano.js: REG)."""
import json
from pathlib import Path
from tacaafs import conta,dc,dl
from desempate import ordenar
R=Path(__file__).resolve().parent.parent;K=lambda t:'FEM-'+t
def tacas(out,hoje):
    B=json.load(open(R/'base/tacas_fem.json'));E={k:(e,p) for p in out for k,e in p['equipas'].items()};erros=[]
    onde=lambda k:f"{E[k][0]['pos']}.º na {E[k][1]['prova'].replace(' feminina','')}"
    eq=lambda k,leg:dict(nome=E[k][0]['nome'],curto=E[k][0]['curto'],sig=E[k][0]['sig'],emblema=E[k][0]['emblema'],serie='única',leg=leg)
    def percurso(ident,titulo,k,J,fim):
        L=[];n=lambda t:E[t][0]['curto'] if t in E else FO[t][1]
        for x in sorted((x for x in J if x['golos'] and k in(x['casa'],x['fora'])),key=lambda x:x['data']):
            c=x['casa']==k;a,b=x['golos'] if c else x['golos'][::-1];L.append([dc(x['data']),n(x['fora'] if c else x['casa'])+(' (casa)' if c else ' (fora)'),f'{a}–{b}','V' if a>b else 'D' if a<b else 'E'])
        pr=sorted((x for x in J if not x['golos'] and k in(x['casa'],x['fora'])),key=lambda x:x['data'])
        sg=f"Próximo jogo: {n(pr[0]['casa'])} – {n(pr[0]['fora'])}, {dl(pr[0]['data'])}." if pr else fim
        E[k][0].setdefault('tacas',[]).append(dict(id=ident,titulo=titulo,jogos=L,seguinte=sg))
    # Taça da Liga: dois grupos de cinco, a uma volta
    G=B['liga'];S=[];q={}
    for g,T in G['grupos'].items():
        J=[dict(j=x[1],data=x[2],casa=K(x[3]),fora=K(x[4]),golos=x[5],**({'hora':x[6]} if len(x)>6 else {})) for x in G['jogos'] if x[0]==g];U=[K(t) for t in T]
        if len(J)!=10 or {frozenset((x['casa'],x['fora'])) for x in J}!={frozenset((a,b)) for a in U for b in U if a!=b}: erros.append(f'Taça da Liga, Grupo {g}: calendário incompleto')
        tb=ordenar({r['t']:r for r in conta(U,J)},[(x['casa'],x['fora'],x['golos']) for x in J])   # confronto direto primeiro (artigo 14.º)
        for i,r in enumerate(tb,1):
            q[r['t']]=eq(r['t'],f"{i}.º no Grupo {g}")
        S.append(dict(nome='Grupo '+g,texto='Cinco equipas, a uma volta; em cada jornada folga uma. Passam às meias-finais as duas primeiras. Os dias e as horas são provisórios. A final está prevista para o fim de semana de 3 e 4 de abril. As datas das meias-finais estão por confirmar.',tabela=tb,jogos=J))
    for s in S:
        for i,r in enumerate(s['tabela'],1): percurso('taca-liga-fem',f"Taça da Liga: {i}.º no {s['nome']}, com {r['pts']} {'ponto' if r['pts']==1 else 'pontos'} em {r['j']} {'jogo' if r['j']==1 else 'jogos'}",r['t'],s['jogos'],'Acabou a fase de grupos.')
    base=dict(de='fbpi',fem=True,nivel='Taças',escalao='Seniores femininos')
    F=[dict(id='taca-liga-fem',**base,nome='Taça da Liga',curto='Taça da Liga',titulo='Taça da Liga feminina',lead='As dez equipas da Liga BPI, em dois grupos.',texto='',eq=q,series=S)]
    # Taça de Portugal: dos 16 avos à final. Meias-finais a duas mãos
    P=B['portugal'];FO={K(t):v for t,v in P['fora'].items()};J=[];rd=[]
    for r in P['rondas']:
        L=[dict(j=0,r=r['nome'],data=x[0],casa=K(x[1]),fora=K(x[2]),golos=x[3],**({'hora':x[4]} if len(x)>4 else {})) for x in r['jogos']];rd.append(L)
    ven=lambda x:(x['casa'] if x['golos'][0]>x['golos'][1] else x['fora']) if x['golos'] else None
    for a,b in zip(rd,rd[1:]):
        if all(x['golos'] for x in a) and {ven(x) for x in a}!={t for x in b for t in(x['casa'],x['fora'])}: erros.append('Taça de Portugal: quem passou não é quem joga a seguir')
    for L in rd:
        for x in L:
            if x['golos'] and x['golos'][0]==x['golos'][1]: erros.append('Taça de Portugal: empate sem indicar quem passou')
            if x['golos'] and x['data']>hoje: erros.append('Taça de Portugal: resultado com data futura')
    linha=lambda L:[dict(n=i+1,a=[x['casa']],b=[x['fora']],**({'v':ven(x)} if x['golos'] else {})) for i,x in enumerate(L)]
    dq=[[v] if (v:=ven(x)) else [x['casa'],x['fora']] for x in rd[2]]
    CA=[dict(nome=P['rondas'][i]['nome'],data=rd[i][0]['data'],jogos=linha(rd[i])) for i in(1,2)]+[dict(nome='Meias-finais',data=P['meias'][0],data2=P['meias'][1],jogos=[dict(n=1,a=dq[0],b=dq[1]),dict(n=2,a=dq[2],b=dq[3])]),dict(nome='Final',data=P['final'],jogos=[dict(n=1,a=dq[0]+dq[1],b=dq[2]+dq[3])])]
    J=[x for L in rd[::-1] for x in L];T={t for x in J for t in(x['casa'],x['fora'])}
    vivas={t for x in rd[2] for t in(x['casa'],x['fora'])}
    qe={t:eq(t,onde(t)) if t in E else dict(nome=FO[t][0],curto=FO[t][1],sig=t[4:],emblema=False,leg='Divisão por confirmar') for t in sorted(T,key=lambda t:(t not in vivas,t))}
    for t in T-set(FO):
        u=[x for x in J if x['golos'] and t in(x['casa'],x['fora'])][0];percurso('taca-portugal-fem','Taça de Portugal',t,J,f"Saiu nos {u['r']}.")
    F.append(dict(id='taca-portugal-fem',**base,nome='Taça de Portugal',curto='Taça de Portugal',titulo='Taça de Portugal feminina',lead='',texto='',eq=qe,
        series=[dict(nome='Eliminatórias',elim=1,texto='Os quartos de final são num só jogo e as meias-finais a duas mãos. As horas estão por confirmar.',empate='Num só jogo, se houver empate, há prolongamento de 30 minutos e depois penáltis. Nas meias-finais somam-se os golos dos dois jogos; se houver empate, o prolongamento e os penáltis são no segundo.',tabela=[],jogos=J,caminho=CA)]))
    return F,erros
