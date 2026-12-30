# Autogolos dos adversários e marcadores que a lista do Flashscore não traz (base/autogolos.json, por prova e sigla). Fonte: páginas de jogo do BetExplorer e imprensa.
# `ag` = golos da equipa que foram autogolos do adversário; `mais` = [[nome, golos]] a juntar à lista (negativo quando a fonte põe na equipa atual um golo marcado noutra). Só se junta enquanto a soma couber nos golos da tabela, para não contar duas vezes se a fonte os acrescentar.
import json,os
A=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../base/autogolos.json'),encoding='utf-8'))
def junta(prova,t,mk,gm,omitidos=0):
    x=A.get(prova,{}).get(t,{});ag=x.get('ag',0);d=dict(mk)
    for n,q in x.get('mais',[]):
        s=sum(d.values())+omitidos+ag
        if (s+q<=gm) if q>0 else s>gm: d[n]=d.get(n,0)+q
    d={n:q for n,q in d.items() if q>0}
    sg=sum(d.values())+omitidos
    if sg+ag>gm: ag=max(0,gm-sg)
    return sorted(([n,q] for n,q in d.items()),key=lambda m:-m[1]),ag,gm-sg-ag
