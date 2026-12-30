'''Campos habituais dos clubes: base/campos.json -> campos.json (por sigla de equipa).
Cada clube: [campo, localidade, relvado ou null, [siglas que lá jogam], [siglas do mesmo clube noutros escalões]].
"fpf": campos indicados nos programas de jogos da FPF [sigla, campo, localidade, relvado, medidas]; valem mais do que os outros
e servem de sugestão para os outros escalões masculinos de formação do mesmo clube ("jovens").
"distrital": relvado e medidas do campo de cada equipa sénior da AF Setúbal [sigla, relvado, medidas ou null]; o nome do campo vem do dados.json.
"vistos": campo de um só jogo em casa desta época [sigla, campo, localidade, relvado].
As segundas aparecem na página como "campo principal do clube", com aviso para confirmar.'''
import json,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A=lambda f:json.load(open(os.path.join(R,f)))
T=set()
for f in 'dados nacional feminino femjovem sub23 sub19 sub19b sub17 sub17b sub15 sub15b'.split():
    for p in A(f+'.json')['provas']:T|=set(p['equipas'])
o={}
for c,l,r,a,b in A('base/campos.json')['clubes']:
    for n,L in((0,a),(1,b)):
        for t in L:
            assert t in T,'sigla desconhecida: '+t
            assert t not in o,'sigla repetida: '+t
            o[t]=[c if not l or l in c else c+', '+l,r,n]
B=A('base/campos.json');nome=lambda c,l:c if l in c or l==c.split()[-1] else c+', '+l
S={t:[nome(c,l),r,2,m] for t,c,l,r,m in B['fpf']}
for t in S:assert t in T,t
for t,k in B['jovens'].items():
    assert t in T and t not in S,t
    o[t]=[S[k][0],S[k][1],1]
o.update(S)
for t,c,l,r in B['vistos']:
    assert t in T and t not in o,t
    o[t]=[nome(c,l),r,4]
E={t:e for p in A('dados.json')['provas'] for t,e in p['equipas'].items()}
for t,r,m in B['distrital']:
    assert t in E and t not in o,t
    o[t]=[E[t]['campo'],r,3,m]
json.dump(o,open(os.path.join(R,'campos.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(len(o),'equipas com campo')
import equip_clube;equip_clube.aplica()
