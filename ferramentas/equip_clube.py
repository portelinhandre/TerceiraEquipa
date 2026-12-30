'''Equipamentos confirmados por clube: base/equipamentos_clube.json -> todas as equipas do clube, em todas as provas.
Corre no fim de tudo (campos.py chama-o) e vale mais do que os outros ficheiros de equipamentos. As equipas com "kit" já copiam de outra.
Depois entra base/equipamentos_pesquisa.json, que só completa: muda o tipo de um equipamento já existente (muda) e acrescenta os que faltam (novos). pecas junta calção e meias a um equipamento já existente (chave = descrição).
Nunca apaga um equipamento que já tenha descrição.'''
import json,os,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def completa(e,x):
    L=e.get('equipamentos') or []
    for k in L:
        if k['desc'] in x['muda']:k['tipo']=x['muda'][k['desc']]
    for z in x['novos']:
        v=[k for k in L if k['tipo']==z['tipo'] and '[por confirmar]' not in k['desc']]
        if not v:L.append(json.loads(json.dumps(z)))
    for k in L: # depois dos novos, para as peças chegarem também a eles
        if k['desc'] in x.get('pecas',{}):k.update(x['pecas'][k['desc']])
    tem={k['tipo'] for k in L if '[por confirmar]' not in k['desc']}
    L=[k for k in L if '[por confirmar]' not in k['desc'] or k['tipo'] not in tem]
    O=['Principal','Alternativo','Terceiro','Quarto','Usado em jogo','Guarda-redes','Guarda-redes 2','Guarda-redes 3']
    e['equipamentos']=sorted(L,key=lambda k:O.index(k['tipo']) if k['tipo'] in O else 4)
    if x['marca'] and (e.get('marca') or '[por confirmar]')=='[por confirmar]':e['marca']=x['marca']
    n=(e.get('equip_nota') or '').strip()
    n=n.replace(' Sem etiqueta oficial: a designação é uma leitura das fotografias.','') if x['muda'] else n
    if x['fonte'] not in n:e['equip_nota']=(n+' '+('Completado com: ' if n else '')+x['fonte']+'.').strip()
def meias(e):
    '''Regra do dono (28/12/2026): sem informação das meias, ficam da cor do calção, em todos os clubes. Nunca substitui meias já conhecidas.'''
    n=0
    for k in e.get('equipamentos') or []:
        if k.get('camisola') and k.get('calcao') and not k.get('meias'):
            k['meias']=k['calcao'];k['desc']+=', meias da cor do calção';n+=1
    a='Meias sem confirmação ficam da cor do calção.'
    if n and a not in (e.get('equip_nota') or ''):e['equip_nota']=((e.get('equip_nota') or '')+' '+a).strip()
    return n
def sem_marca(e):
    '''Regra do dono (29/12/2026): a marca não interessa. Sai dos dados e das notas; os ficheiros de base podem tê-la, a plataforma não.'''
    e.pop('marca',None);n=e.get('equip_nota')
    if not n:return
    n=n.replace('Calção, meias e marca:','Calção e meias:').replace('Guarda-redes e marca:','Guarda-redes:').replace('loja oficial da marca','loja oficial')
    n=re.sub(r'(Completado com: )?Marca\b[^.]*\.( |$)','',n).strip()
    e['equip_nota']='' if n in('Cores por confirmar.','Cores do equipamento por confirmar.') else n
def aplica():
    C=json.load(open(os.path.join(R,'base/equipamentos_clube.json'),encoding='utf-8'));Q={}
    for c in C:
        for t in c['siglas']:
            assert t not in Q,'sigla repetida: '+t
            Q[t]=c
    X={t:x for x in json.load(open(os.path.join(R,'base/equipamentos_pesquisa.json'),encoding='utf-8')) for t in x['siglas']}
    n=set();m=0
    for f in 'dados nacional feminino femjovem sub23 sub19 sub19b sub17 sub17b sub15 sub15b'.split():
        p=os.path.join(R,f+'.json');a=open(p,encoding='utf-8').read();d=json.loads(a)
        for q in d['provas']:
            for t,e in q['equipas'].items():
                if t in Q and not e.get('kit'):
                    n.add(t);e.update({k:Q[t][k] for k in('equipamentos','marca','equip_nota')})
                if t in X and not e.get('kit'):completa(e,X[t])
                m+=meias(e);sem_marca(e)
        i=1 if '\n ' in a[:200] else None
        open(p,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=i,separators=None if i else (',',':'))+('\n' if a.endswith('\n') else ''))
    print(m,'equipamentos com meias da cor do calção');print(len(C),'clubes com equipamento confirmado,',len(n),'equipas; sem prova:',sorted(set(Q)-n))
if __name__=='__main__':aplica()
