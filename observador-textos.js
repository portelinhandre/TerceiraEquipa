/* Caderno do observador: mensagens, reunião e prazos. Não toca no ecrã. */
(g=>{
const O=g.OBS;
const jogo=j=>`${j.casa||'Equipa A'} – ${j.fora||'Equipa B'}`,obs=j=>`(${j.obs||'nome do observador'})`;
/* Códigos da tabela do guia. Amarelos simples e aspetos não entram. */
const codigo=x=>{const e=x.d==='e';return{PP:e?'PP (Errado)':'PP',CV:e?'CV (Errado)':'CV',CA2:e?'CA2 (Errado)':'CA2B',FJ:e?'FJ (Errado)':'OUTR',GOLO:!e?'Golo (bem)':O.falha(x)==='om'?'Golo (mal)':'Golo (Errado)',OUTR:'OUTR'}[x.c]};
function mensagens(j){
 const L=O.ordem(j).filter(x=>!O.pendente(x)&&codigo(x));
 return{notas:Object.keys(O.QUEM).map(q=>{const c=O.calc(j,q).cond;return`${jogo(j)}, ${O.QUEM[q]} – ${j.nomes[q]||'(nome)'}, Nota – ${O.n2(O.notaFinal(j,q).v)}${c==null?'':` (${O.n2(c)}),`} ${obs(j)}`}).join('\n'),
 lances:`${jogo(j)}, ${L.length?L.map(x=>`Min ${O.minuto(x)} ${codigo(x)}`).join(', '):'SLC'}, ${obs(j)}`}}
const tema=x=>O.asp(x)?['FIS','COL','AST'].includes(x.cap)?'Colocação, movimentação e colaboração':'Gestão de jogo e outros procedimentos':x.c[0]==='C'?'Exibição ou omissão de cartões':x.c==='FJ'?'Fora de jogo':'Lances nas áreas e validação de golos';
const temas=L=>{const m=new Map;L.forEach(x=>m.set(tema(x),[...m.get(tema(x))||[],`${x.q==='A'?'':x.q+': '}${O.descreve(x)}`]));return[...m].map(([t,l])=>`${t}\n${l.map(y=>'• '+y).join('\n')}`).join('\n\n')||'Sem lances registados.'};
/* A nota nunca pode aparecer aqui. */
const reuniao=j=>{const L=O.ordem(j).filter(x=>!O.pendente(x));return`CORREU BEM\n\n${temas(L.filter(x=>x.d==='c'))}\n\nA MELHORAR\n\n${temas(L.filter(x=>x.d==='e'))}${L.some(x=>x.d==='s')?`\n\nDECISÕES SUPORTADAS\n\n${temas(L.filter(x=>x.d==='s'))}`:''}\n\nPARA ABRIR A CONVERSA\n\nQue lance gostavas de rever primeiro, e porquê?`};
/* Se o jogo acabou depois da meia-noite, o fim é no dia seguinte ao da data. */
function prazos(j){
 const D=j.data.split('-').map(Number),f=/^(\d\d?)[:h](\d\d)/.exec(j.fim),h=/^(\d\d?)/.exec(j.hora);if(D.length<3||!f)return null;
 const dia=h&&+f[1]<+h[1]?1:0,em=(d,m)=>new Date(D[0],D[1]-1,D[2]+dia+d,+f[1],+f[2]+m);return{sms:em(0,60),rel:em(2,0)}}
Object.assign(O,{mensagens,reuniao,prazos,tema});
})(globalThis);
