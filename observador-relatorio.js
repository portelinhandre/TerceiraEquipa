/* Caderno do observador: relatório, pela ordem do formulário da AFS. Não toca no ecrã.
   Cada texto tem um rascunho feito a partir dos registos. O que o observador escreve guarda-se à parte e nunca é substituído. */
(g=>{
const O=g.OBS,arb=q=>q==='A';
const FORM={
 A:{A:['A - Controlo e gestão técnica e disciplinar',['Caracterização do jogo. Dificuldades de condução e gestão','Análise técnica, decisões, omissões e cumprimento das Leis de Jogo','Intervenção disciplinar e decisões tomadas ou omitidas']],
  B:['B - Condição física e movimentação/colocação',['Capacidade de correr até ao fim. Resistência física','Diagonal flexível. Acompanhamento das jogadas, sem interferir','Posicionamento nas bolas paradas. Antecipação']],
  C:['C - Colaboração entre a equipa de arbitragem',['Identificação dos sinais dos AA. Contacto visual','Partilha de autoridade. Ausência de contradição com os AA','Reconhecimento dos sinais sem interromper o jogo. Comunicação']],
  D:['D - Enquadramento geral, análise crítica, conselhos e recomendações',[]]},
 AA:{A:['A - Aplicação e interpretação das Leis do Jogo, controlo e abordagem',['Decisões e análise da Lei 11. Técnica «espera e vê»','Decisões das infrações na sua área de atuação','Estado de alerta e colaboração. Contacto visual. Concentração','Reação a incidentes nas proximidades. Entrada no campo','Posicionamento, movimentação e colocação. Resistência física','Sinalética, utilização da bandeira e imagem']],
  B:['B - Enquadramento geral, análise crítica, conselhos e recomendações',[]]}};
const form=q=>FORM[arb(q)?'A':'AA'],DISC=['CA','CA2','CV'],SEM='Sem incidentes que justifiquem ser mencionados',SEMMEL='Não foram visíveis e ou detetados fatores a carecer de melhoria.';
const PONTO={'Acompanhamento das jogadas':'B2','Colocação nas bolas paradas':'B3','Antecipação':'B3','Partilha de autoridade':'C2','Comunicação':'C3','Técnica «espera e vê»':'A1','Colocação na linha':'A5','Atenção e concentração':'A3','Colaboração com o árbitro':'A3','Sinalética e bandeira':'A6'};
/* Em que ponto do formulário entra cada registo. */
const ponto=x=>O.asp(x)?PONTO[x.t]||{GES:'A1',TEC:'A2',DIS:'A3',FIS:'B1',COL:'C1',AST:'A3'}[x.cap]:arb(x.q)?DISC.includes(x.c)?'A3':'A2':x.c==='FJ'?'A1':'A2';
const seus=(j,q)=>O.ordem(j).filter(x=>x.q===q&&!O.pendente(x)),lances=(j,q)=>seus(j,q).filter(x=>!O.asp(x));
const pesa=x=>!!x.k&&x.d!=='s'&&(x.d==='e'?x.c!=='OUTR':!['CA','OUTR'].includes(x.c)),min=x=>O.minuto(x)+"'",jog=x=>x.n?x.n+(x.e||''):x.e?'equipa '+x.e:'';
const e=L=>L.join(', ').replace(/, ([^,]*)$/,' e $1'),baixa=t=>t&&(/^[A-ZÀ-Ú]{2}/.test(t)?t:t[0].toLowerCase()+t.slice(1)),alta=t=>t&&t[0].toUpperCase()+t.slice(1),fim=t=>/[.!?]$/.test(t)?t:t+'.';
const ondeJog=x=>jog(x)?(DISC.includes(x.c)?' a ':', ')+jog(x):'';
/* Folha de rosto: decisões com peso. Os amarelos bem mostrados não são incidentes. */
const siglas=t=>t.replace(/Penálti/,'PP').replace(/2\.º cartão amarelo/i,'2.º CA').replace(/Cartão amarelo/,'CA').replace(/Cartão vermelho/,'CV');
const incidentes=(j,q)=>lances(j,q).filter(x=>!(x.c==='CA'&&x.d==='c')).map(x=>({id:x.id,min:O.minuto(x),t:x.c==='OUTR'?`${alta(x.t)||'[descreve o lance]'}${jog(x)?` (${jog(x)})`:''} - ${{c:'Decisão aceite',s:'Decisão suportada'}[x.d]||'Decisão errada'}`:x.d==='s'?`${siglas(O.COD[x.c])}${ondeJog(x)}${x.t?' - '+x.t:''} - Decisão suportada`:`${siglas(O.nome(x))}${ondeJog(x)}${x.t?' - '+x.t:''}`}));
/* Cruzes: basta uma falha com impacto para −; + só com o que valorizou a nota. Um erro com impacto do árbitro põe também − em A1. */
function cruzAuto(j,q,p){const L=seus(j,q).filter(pesa),em=L.filter(x=>ponto(x)===p);
 if(em.some(x=>x.d==='e')||arb(q)&&p==='A1'&&L.some(x=>x.d==='e'&&!O.asp(x))||j.ed[q]&&(arb(q)?['A1','A2']:['A2']).includes(p))return'e';return em.length?'c':'n'}
const cruz=(j,q,p)=>j.rel?.[q]?.c?.[p]||cruzAuto(j,q,p);
function poeCruz(j,q,p,v){const r=caixa(j,q);if(v===cruzAuto(j,q,p))delete r.c[p];else r.c[p]=v}
const caixa=(j,q)=>{j.rel??={};return j.rel[q]??={t:{},b:{},c:{}}};

const grau=n=>O.GRAUS[n].toLowerCase();
const dif=j=>{const[a,b]=j.dif,m=i=>j.dif[i]?` (${e(j.mot[i].map(x=>x.toLowerCase()))||'[motivos]'})`:'';return a===b&&m(0)===m(1)?`Classifiquei ambas as partes como ${grau(a)}${m(0)}.`:`Classifiquei a 1.ª parte como ${grau(a)}${m(0)} e a 2.ª parte como ${grau(b)}${m(1)}.`};
/* Descrição de cada lance (DS), a completar pelo observador. */
const ds=(j,x)=>{const disc=x.c==='PP'&&!/\bC[AV]\b|cart|disciplin|advert|expuls/i.test(x.t)&&!lances(j,x.q).some(y=>DISC.includes(y.c)&&y.m===x.m&&y.ex===x.ex);
 return`${ponto(x)} - ${min(x)} - ${x.c==='OUTR'?alta(x.t)||'[Descreve o lance]':(x.d==='s'?O.COD[x.c]:O.nome(x))+ondeJog(x)+(x.t?': '+x.t:'')}. ${x.t.length>60?'':'[Descreve: como começou, onde foi e quem participou.] '}${disc?'[Indica a sanção disciplinar ou porque não houve.] ':''}Decisão ${{c:'correta',s:'suportada'}[x.d]||'errada'}.`.replace(/\.\. /,'. ')};
function aspetos(j,q,cap){const G=new Map;seus(j,q).filter(x=>O.asp(x)&&ponto(x)[0]===cap).forEach(x=>{const k=ponto(x)+(x.m?' - '+min(x):'')+'|'+x.d;G.set(k,[...G.get(k)||[],baixa(x.t)])});
 return[...G].sort(([a],[b])=>a<b?-1:1).map(([k,l])=>{const[p,d]=k.split('|');return`${p} - ${d==='c'?'Esteve bem':'A melhorar'}: ${e(l)}.${d==='c'?'':` [Dá um exemplo${p.includes("'")?'':', com o minuto'}.]`}`})}
const fora=(j,q,cap)=>form(q)[cap][1].map((_,i)=>cap+(i+1)).filter(p=>cruz(j,q,p)!=='n');
const geral=(j,q,cap,t)=>{const f=fora(j,q,cap);return`${t} dentro do expectável${f.length?`, com exceção do descrito em ${e(f)}`:''}.`};
/* Os lances aceites e as decisões suportadas descrevem-se no D. */
const aceite=x=>x.c==='OUTR'&&x.d==='c'||x.d==='s';
const RASC={
 A(j,q){const L=lances(j,q),ca=L.filter(x=>x.c==='CA'&&x.d==='c'),D=L.filter(x=>!(arb(q)&&aceite(x))&&!ca.includes(x)).sort((a,b)=>ponto(a)<ponto(b)?-1:ponto(a)>ponto(b)?1:0),P=L.filter(pesa),A=aspetos(j,q,'A'),de=p=>[...A.filter(t=>t.startsWith(p)),...D.filter(x=>ponto(x)===p).map(x=>ds(j,x))];
  if(!arb(q))return[geral(j,q,'A','O assistente esteve'),...[1,2,3,4,5,6].flatMap(n=>de('A'+n))].join('\n\n');
  return[`[Descreve o jogo: ambiente, ritmo e como as equipas jogaram.] ${dif(j)}`,P.length?`A1 - O jogo teve lances com impacto na avaliação do árbitro (${e(P.map(min))}).`:'A1 - O jogo não teve lances com impacto na avaliação do árbitro.',...de('A1'),...(j.ed[q]?['A2 - Erro de direito: [descreve o erro e o que a lei manda fazer].']:[]),...de('A2'),...(ca.length?[`A3 - ${ca.length===1?'Exibiu bem um cartão amarelo':`Exibiu bem ${ca.length} cartões amarelos`} (${e(ca.map(min))}).`]:[]),...de('A3')].join('\n\n')},
 B(j,q){return arb(q)?[geral(j,q,'B','A condição física e a colocação do árbitro estiveram'),...aspetos(j,q,'B')].join('\n\n'):RASC.D(j,q)},
 C(j,q){return[geral(j,q,'C','A colaboração entre a equipa de arbitragem esteve'),...aspetos(j,q,'C')].join('\n\n')},
 /* Análise crítica: remete para os lances, sem os repetir. */
 D(j,q){const L=lances(j,q),[a,b]=j.dif,o=arb(q)?'o árbitro':'o assistente',bem=L.filter(x=>x.d==='c'&&pesa(x)),mal=L.filter(x=>x.d==='e'&&x.k),am=seus(j,q).filter(x=>O.asp(x)&&x.d==='e').map(x=>baixa(x.t));
  return[`Num jogo de dificuldade ${a===b?grau(a):`${grau(a)} na 1.ª parte e ${grau(b)} na 2.ª`}, ${o} apresentou um desempenho [escreve aqui a tua apreciação].`,
   ...(bem.length?[`Como elemento positivo, ${bem.length===1?'destaca-se a decisão':'destacam-se as decisões'} aos ${e(bem.map(x=>`${min(x)} (${ponto(x)})`))}.`]:[]),...mal.map(x=>`Aos ${min(x)} (${ponto(x)}), [explica o que devia ter feito para evitar o erro].`),
   ...(arb(q)?L.filter(aceite).map(x=>`${min(x)} - ${x.c==='OUTR'?alta(x.t)||'[descreve o lance]':O.COD[x.c]+(x.t?': '+x.t:'')}${jog(x)?` (${jog(x)})`:''}. Decisão ${x.d==='s'?'suportada':'aceite'}.`):[]),...(am.length?[`Deve trabalhar: ${e(am)}. [Escreve os conselhos.]`]:[]),
   'Em conclusão, [dificuldades sentidas na direção do jogo, como as ultrapassou e o que deve trabalhar].'].join('\n\n')},
 pos(j,q){const S=seus(j,q).filter(x=>x.d==='c');return[...new Set([...S.filter(x=>O.asp(x)&&x.k).map(x=>x.t),...S.filter(x=>!O.asp(x)&&pesa(x)).map(x=>`${siglas(O.nome(x))} aos ${min(x)}`),...S.filter(x=>O.asp(x)&&!x.k).map(x=>x.t)])].slice(0,3).join('\n')},
 mel(j,q){const S=seus(j,q).filter(x=>x.d==='e'&&x.k);return[...new Set([...S.filter(x=>!O.asp(x)).map(x=>`${siglas(O.nome(x))} aos ${min(x)}`),...S.filter(O.asp).map(x=>x.t)])].slice(0,3).join('\n')||SEMMEL},
 inf(j,q){const d=j.rd||{},c=O.calc(j,q).cond,dt=d.rdia&&d.rdia.split('-').reverse().join('/'),T=[...new Set(O.ordem(j).filter(x=>!O.pendente(x)).map(O.tema))].map(baixa);
  return[d.ini&&d.ini!==j.hora&&`O jogo teve início às ${d.ini}. [Motivo do atraso.]`,d.int&&`O intervalo durou ${d.int} minutos.${+d.int>15?' [Motivo do atraso.]':''}`,dt&&`Reunião pedagógica ${d.rmeio||'[presencial ou por videoconferência]'}, no dia ${dt}${d.rhora?`, às ${d.rhora}`:''}, com a duração aproximada de ${d.rdur||'20'} minutos.${T.length?` Temas: ${T.join('; ')}.`:''}`,c!=null&&`Se o erro não se confirmar, a nota a atribuir é ${O.n2(c)}.`].filter(Boolean).join('\n')}};
const partes=q=>[...Object.keys(form(q)),'pos','mel','inf'],rasc=(j,q,k)=>RASC[k](j,q);
const texto=(j,q,k)=>j.rel?.[q]?.t?.[k]??rasc(j,q,k),editado=(j,q,k)=>j.rel?.[q]?.t?.[k]!=null,velho=(j,q,k)=>editado(j,q,k)&&j.rel[q].b[k]!==rasc(j,q,k);
/* b guarda o rascunho sobre o qual se escreveu, para avisar quando os registos mudam. */
function escreve(j,q,k,v){const r=caixa(j,q),d=rasc(j,q,k);if(v==null||v===d){delete r.t[k];delete r.b[k]}else{if(r.t[k]==null)r.b[k]=d;r.t[k]=v}}
const mantem=(j,q,k)=>{caixa(j,q).b[k]=rasc(j,q,k)};
const CZ={c:'+',n:'Expectável',e:'−'},TIT={pos:'3 - Fatores positivos',mel:'3 - Fatores a melhorar',inf:'4 - Informação adicional'};
function tudo(j,q){const I=incidentes(j,q),d=j.rd||{};return[`RELATÓRIO - ${O.QUEM[q].toUpperCase()}${j.nomes[q]?': '+j.nomes[q]:''}`,`${j.casa} – ${j.fora}${j.res?', '+j.res:''}\nNota: ${O.n2(O.notaFinal(j,q).v)}\nGrau de dificuldade: 1.ª parte ${grau(j.dif[0])}, 2.ª parte ${grau(j.dif[1])}`,`INCIDENTES\n${I.length?I.map(x=>`${x.min} - ${x.t}`).join('\n'):SEM}`,...(d.a1||d.a2?[`Tempo adicional: 1P ${d.a1||'-'}, 2P ${d.a2||'-'}`]:[]),
 ...partes(q).map(k=>{const F=form(q)[k];return`${F?F[0]:TIT[k]}\n${F&&F[1].length?F[1].map((t,i)=>`${k+(i+1)}: ${CZ[cruz(j,q,k+(i+1))]}`).join(', ')+'\n':''}\n${texto(j,q,k)}`})].join('\n\n')}

/* Revisão pelas falhas que a AFS desconta ao observador. {k: parte, t: o que falta, v: desconto, n: quantos pontos} */
function revisao(j,q){const R=[],p=(k,t,v,n=1)=>R.push({k,t,v,n}),n=O.notaFinal(j,q),L=lances(j,q),S=seus(j,q),X=Object.fromEntries(partes(q).map(k=>[k,texto(j,q,k)])),caps=Object.keys(form(q)),D=arb(q)?'D':'B',ant=caps.filter(k=>k!==D).map(k=>X[k]).join('\n').replace(/^A1 - O jogo teve lances com impacto.*$/m,'');
 const tem=(t,m)=>new RegExp(`(^|[^\\d+])${m.replace('+','\\+')}(?![\\d+])`).test(t),val=k=>k===D?.025:.01;
 const pend=j.ev.filter(x=>x.q===q&&O.pendente(x)).length,mal=L.filter(x=>x.d==='e'&&x.k&&x.c!=='OUTR'),areas=S.filter(x=>O.asp(x)&&x.d==='e').length,pede={8.3:1,8.25:3,8.15:4,8:4}[n.v];
 if(pend)p('nota',pend===1?'Há 1 lance por decidir.':`Há ${pend} lances por decidir.`,.05);
 if(n.v>8.35&&!S.some(x=>x.d==='c'&&pesa(x)))p('nota',`A nota ${O.n2(n.v)} não tem nada que a valorize.`,.05);
 if(pede&&!mal.length&&!j.ed[q]&&areas<pede)p('nota',`Para ${O.n2(n.v)}, o guia pede ${pede===1?'pelo menos uma área':`${pede} áreas`} a melhorar. Tens ${areas}.`,.05);
 if(n.escolhida&&n.v!==n.sug)p('nota',`A tua nota (${O.n2(n.v)}) é diferente da sugerida (${O.n2(n.sug)}). Confirma que o texto a justifica.`,.05);
 L.filter(x=>x.c==='CA'&&x.d==='e'&&!x.k).forEach(x=>p('A',`Explica porque o amarelo errado aos ${min(x)} não desceu a nota.`,.01));
 if(j.ed[q]&&!/direito/i.test(ant))p('A','O erro de direito não está descrito.',.01);
 if(arb(q)&&[0,1].some(i=>j.dif[i]&&!j.mot[i].length))p('A','Falta escolher, em Nota, os motivos da parte difícil.',.01);
 caps.concat('pos','mel','inf').forEach(k=>{const b=(X[k].match(/\[[^\]]+\]/g)||[]).length,F=form(q)[k];if(!X[k].trim()&&k!=='inf')p(k,'Está por preencher.',val(k));else if(b)p(k,b===1?'Falta completar 1 ponto entre parênteses retos.':`Falta completar ${b} pontos entre parênteses retos.`,val(k),b);
  if(F)F[1].forEach((_,i)=>{const c=k+(i+1),v=cruz(j,q,c);if(v!=='n'&&!new RegExp(`${k}\\.?\\s?${i+1}(?!\\d)`).test(X[k]))p(k,`A cruz ${CZ[v]} em ${c} não está explicada no texto.`,.01);if(v!=='e'&&cruzAuto(j,q,c)==='e')p(k,`Há uma falha com impacto em ${c}, mas a cruz não está em −.`,.01)});
  if((k==='pos'||k==='mel')&&X[k].split('\n').filter(t=>t.trim()).length>3)p(k,'O formulário só tem três linhas.',.01)});
 L.filter(x=>!(x.c==='CA'&&x.d==='c')&&!tem(aceite(x)?ant+'\n'+X[D]:ant,O.minuto(x))).forEach(x=>p(arb(q)&&aceite(x)?'D':ponto(x)[0],`O lance aos ${min(x)} não aparece ${aceite(x)?'no texto':'descrito'}.`,.01));
 L.filter(x=>x.c!=='OUTR'&&x.c!=='GOLO'&&!x.n).forEach(x=>p('A',`Falta o número do jogador no lance aos ${min(x)}.`,.01));
 L.filter(x=>x.c==='PP').forEach(x=>{const l=X.A.split('\n').filter(t=>tem(t,O.minuto(x))).join(' ');if(l&&!/\[Indica a sanção/.test(l)&&!/\bC[AV]\b|cart|disciplin|advert|expuls|sanç/i.test(l))p('A',`No penálti aos ${min(x)}, falta dizer a sanção disciplinar ou porque não houve.`,.01)});
 [...new Set((X[D].match(/\d{1,3}(?:\+\d{1,2})?(?=\s?['’′])/g)||[]))].filter(m=>!tem(ant,m)&&!lances(j,q).some(x=>aceite(x)&&O.minuto(x)===m)).forEach(m=>p(D,`Fala do minuto ${m}, que não está nos capítulos anteriores.`,.025));
 return R}
Object.assign(O,{relatorio:{form,partes,incidentes,SEM,TIT,cruz,cruzAuto,poeCruz,texto,rasc,editado,velho,escreve,mantem,tudo,revisao}});
})(globalThis);
