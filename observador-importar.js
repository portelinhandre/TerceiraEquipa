/* Caderno do observador: importar o relatório do árbitro, a partir do PDF da AFS. Tudo no aparelho: o ficheiro não sai daqui.
   lerRelatorio recebe, por página, {it:[{x, y (de cima para baixo), w, t}], cx:[{x, y, w, h, claro (0 a 255)}]}; cx são as imagens, e a cruz escolhida é a escura. Os relatórios dos assistentes ignoram-se. */
(g=>{
const O=g.OBS,limpa=t=>g.NOM.limpa(t).trim(),CAB=390,PE=800;
function linhas(it){const L=[];it.filter(i=>i.t.trim()).sort((a,b)=>a.y-b.y||a.x-b.x).forEach(i=>{const l=L.at(-1);l&&Math.abs(l.y-i.y)<2.5?l.i.push(i):L.push({y:i.y,i:[i]})});
 return L.map(l=>{l.i.sort((a,b)=>a.x-b.x);let t='',f=null;l.i.forEach(i=>{t+=(f!=null&&i.x-f>1&&!/\s$/.test(t)?' ':'')+i.t;f=i.x+i.w});return{y:l.y,x:l.i[0].x,f,i:l.i,t:t.replace(/\s+/g,' ').trim()}})}
/* Volta a juntar as linhas que o PDF partiu. Fica quebra quando há espaço entre parágrafos ou quando a palavra seguinte ainda cabia na linha. */
function junta(L){let r='',a=null;L.forEach(l=>{if(!a)r=l.t;else{const salto=l.p!==a.p?a.f<500:l.y-a.y>13;r+=salto?'\n\n':a.f+(l.t.split(' ')[0].length+1)*5<555||/^(- |[A-D]\d - )/.test(l.t)?'\n':' ';r+=l.t}a=l});return r}
const SEC=[['inc',/^Incidentes\/Tempo/],['fim',/^[23] - .*assistente/i],['meio',/^2 - Caracteriza/],['A',/^A ?- ?Controlo/],['B',/^B ?- ?Condição/],['C',/^C ?- ?Colabora/],['D',/^D ?- ?Enquadramento/],['meio',/^3 - Fatores/],['pos',/^Fatores positivos$/],['mel',/^Fatores a melhorar$/],['inf',/^4 - Informa/],['cond',/^Nota a atribuir no caso/]];
const num=t=>{const m=/^(\d{1,2})[,.](\d{1,2})$|^(\d{1,2})$/.exec((t||'').trim()),v=m?+(m[3]||m[1]+'.'+m[2]):NaN;return v>=0&&v<=10?v:null};
function lerRelatorio(P){
 const p=P[0]?.it||[],C=p.filter(i=>i.y<CAB&&i.t.trim()),rot=t=>C.find(i=>i.t.trim()===t),R=['Equipa A:','Resultado final:','Equipa B:','Jornada:','Nº do jogo:','Data:','Local:','Prova:','GDC:'].map(rot).filter(Boolean);
 if(!P.some(q=>q.it.some(i=>/RELATÓRIO DE OBSERVAÇÃO/i.test(i.t)))||!rot('Equipa A:'))throw'formato';
 const val=t=>{const r=rot(t);if(!r)return'';const f=Math.min(1e4,...R.filter(z=>Math.abs(z.y-r.y)<4&&z.x>r.x).map(z=>z.x));return linhas(C.filter(i=>i.x>r.x+5&&i.x<f-2&&Math.abs(i.y-r.y)<9&&!R.includes(i))).map(l=>l.t).join(' ')};
 const h=rot('Função'),col=t=>C.find(i=>h&&i.t.trim()===t&&Math.abs(i.y-h.y)<4)?.x,xs=['Nome','Associação','Nota','1P','2P'].map(col),lin=k=>{const f=h&&C.find(i=>i.t.trim()===k&&i.y>h.y&&Math.abs(i.x-h.x)<8);return f?xs.map((x,n)=>x==null?'':C.filter(i=>Math.abs(i.y-f.y)<4&&i.x>=x-6&&i.x<(xs[n+1]??1e4)-6).sort((a,b)=>a.x-b.x).map(i=>i.t).join(' ').trim()):null};
 const arb=lin('A'),obs=lin('OBSERVADOR');if(!arb)throw'arbitro';
 const d=/^(\d\d)-(\d\d)-(\d{4})(?:\s+(\d\d:\d\d))?/.exec(val('Data:'))||[],grau=t=>({'':-1,normal:0,dificil:1,'muito dificil':2}[limpa(t||'')]??-1),r={casa:val('Equipa A:'),fora:val('Equipa B:'),res:val('Resultado final:').replace(/\s/g,''),jornada:val('Jornada:'),numero:val('Nº do jogo:'),data:d[3]?`${d[3]}-${d[2]}-${d[1]}`:'',hora:d[4]||'',campo:val('Local:'),prova:val('Prova:'),arbitro:arb[0],obs:obs?.[0]||'',nota:num(arb[2]),dif:[grau(arb[3]),grau(arb[4])],a1:'',a2:'',inc:[],cruz:{},t:{},cond:null},S={};
 let s='';P.forEach((q,n)=>linhas(q.it.filter(i=>i.y>CAB&&i.y<PE)).forEach(l=>{if(s==='fim')return;const e=SEC.find(z=>z[1].test(l.t));if(e){s=e[0];S[s]??=[];if(s!=='cond')return}
  if(/^Tempo adicional:/.test(l.t)){const v=(a,b)=>{const x=l.i.find(i=>i.t.trim()===a)?.x,y=l.i.find(i=>i.t.trim()===b)?.x??1e4;return x==null?'':l.i.filter(i=>i.x>x+5&&i.x<y).map(i=>i.t.trim()).join('')};r.a1=v('1P','2P');r.a2=v('2P','1PL');return}
  if(s&&s!=='meio')S[s].push({...l,p:n})}));
 (S.inc||[]).forEach(l=>{const m=/^(\d{1,3})(?:\+(\d{1,2}))?['’´]?\s+(.+)$/.exec(l.t);if(m&&l.x<50)r.inc.push({m:+m[1],ex:+(m[2]||0),t:m[3]});else if(l.x>=50&&r.inc.length&&!/^MINUTO/.test(l.t))r.inc.at(-1).t+=' '+l.t});
 /* Nos capítulos A, B e C, o texto vem depois dos três pontos com as cruzes. */
 for(const k of['A','B','C']){const L=S[k]||[],i=L.findIndex(l=>l.x<28);r.t[k]=i<0?'':junta(L.slice(i))}
 const D=S.D||[],i=D.slice(0,3).findIndex(l=>/recomendações\.?$/.test(l.t));r.t.D=junta(D.slice(i+1));for(const k of['pos','mel'])r.t[k]=(S[k]||[]).map(l=>l.t).join('\n');r.t.inf=junta(S.inf||[]);r.cond=num(/:\s*([\d,.]+)\s*$/.exec(S.cond?.[0]?.t||'')?.[1]);
 /* Cruzes: três quadrados à esquerda de cada ponto. */
 P.forEach(q=>{let k='';const T=linhas(q.it).map(l=>[l.y,(/^([ABC]) ?- ?(Controlo|Condição|Colabora)/.exec(l.t)||[])[1]]).filter(z=>z[1]);if(!T.length)return;const F={};
  q.cx.filter(c=>c.y>CAB&&c.x<125&&c.h<40&&c.claro!=null).sort((a,b)=>a.y-b.y||a.x-b.x).forEach(c=>{k=T.filter(z=>z[0]<c.y+c.h).at(-1)?.[1];if(k){const L=F[k]??=[],l=L.at(-1);l&&Math.abs(l[0].y-c.y)<8?l.push(c):L.push([c])}});
  for(const k in F)F[k].forEach((l,i)=>{l.sort((a,b)=>a.x-b.x);const e=l.map((c,j)=>[c.claro,j]).filter(z=>z[0]<90);if(i<3&&l.length===3&&e.length===1)r.cruz[k+(i+1)]='cne'[e[0][1]]})});
 return r}
/* Um incidente pode trazer dois lances: "PP bem assinalado - CA por exibir a 5B". Sem certeza, o lance fica por rever. */
const TIPO=[[/^(?:2\.?\s?º|segundo)\s*(?:CA|(?:cartão )?amarelo)\b/i,'CA2'],[/^(?:CA2B?|2CA)\b/,'CA2'],[/^(?:CA|cartão amarelo)\b/i,'CA'],[/^(?:CV|cartão vermelho)\b/i,'CV'],[/^(?:PP|(?:pontapé de )?(?:penálti|penalti|grande penalidade))\b/i,'PP'],[/^(?:FJ|fora[ -]de[ -]jogo)\b/i,'FJ'],[/^golo\b/i,'GOLO']];
const juizo=t=>{const l=limpa(t);return/suportad/.test(l)?'s':/\bpor (exibir|assinalar|mostrar|marcar)|\bmal\b|errad|incorret|ma decisao|nao aceite/.test(l)?'e':/\bbem\b|boa decisao|corret|\baceite|\bcert[ao]\b/.test(l)?'c':'r'};
function lancesDe(x){const V=[],ini=[];x.t.split(/\s+[-–]\s+/).forEach(s=>{const k=TIPO.find(z=>z[0].test(s.trim()))?.[1];if(k)V.push({c:k,S:[s.trim()]});else(V.length?V.at(-1).S:ini).push(s.trim())});
 if(!V.length)V.push({c:'OUTR',S:ini});else V[0].antes=ini;
 return V.map(({c,S,antes=[]})=>{const todo=S.join(' - '),d=juizo(todo),l={m:x.m,ex:x.ex,c,q:'A',d,n:'',e:''},j=/\b(\d{1,2})\s?([AB])\b/.exec(todo);if(j){l.n=j[1];l.e=j[2]}
  if(d==='e'&&O.FALHAS[c])l.o=/\bpor (exibir|assinalar|mostrar|marcar)|mal anulad/.test(limpa(todo))?'om':'in';
  let t=S;if(c!=='OUTR'){t=[S[0].replace(TIPO.find(z=>z[1]===c&&z[0].test(S[0]))[0],'').replace(/^\s*(bem|mal|por|foi|corretamente|incorretamente)?\s*(assinalad[oa]|exibid[oa]|mostrad[oa]|marcad[oa]|validad[oa]|anulad[oa]|exibir|assinalar|mostrar|marcar)?\s*/i,'').replace(/^(?:ao? )?(?:n\.?º ?)?\d{1,2}\s?[AB]\b[\s,]*/,''),...S.slice(1)]}
  l.t=[...antes,...t].map(z=>z.trim()).filter(z=>z&&!(d==='s'&&/^decisao suportada\.?$/.test(limpa(z)))).join(' - ');return l})}
/* Põe o relatório no jogo. Troca só o que é do árbitro: os registos dos assistentes ficam. */
function aplica(j,r,nota){
 j.ev=j.ev.filter(x=>x.q!=='A');if(r.dif[0]>=0)j.dif[0]=r.dif[0];if(r.dif[1]>=0)j.dif[1]=r.dif[1];j.mot=[[],[]];delete j.ed.A;delete j.nota.A;if(j.rel)delete j.rel.A;
 r.inc.flatMap(lancesDe).forEach(l=>O.novoLance(j,l));if(r.res)j.res=r.res;
 const d=j.rd??={},i=r.t.inf,m=(x,n=1)=>x.exec(i)?.[n]||'',H=t=>t.replace(/h/i,':').padStart(5,'0'),reu=/reunião/i.test(i)?i.slice(i.search(/reunião/i)):'',q=/(\d\d?)[/-](\d\d?)[/-](\d{4})/.exec(reu),h=/(\d\d?[h:]\d\d)/i.exec(reu),u=/duração[^.\d]*(\d{1,3}) ?min/i.exec(reu);
 const ini=/(?:começo|início|começou|iniciou)[^.\n]*?(\d\d?[h:]\d\d)/i.exec(i),int=/intervalo[^.\n]*?(\d{1,2}) ?min/i.exec(i);
 Object.assign(d,r.a1&&{a1:r.a1},r.a2&&{a2:r.a2},ini&&{ini:H(ini[1])},int&&{int:int[1]},q&&{rdia:`${q[3]}-${q[2].padStart(2,'0')}-${q[1].padStart(2,'0')}`},h&&{rhora:H(h[1])},u&&{rdur:u[1]});
 for(const k in r.cruz){O.relatorio.poeCruz(j,'A',k,r.cruz[k]);j.rel.A.c[k]=r.cruz[k]}
 for(const k of O.relatorio.partes('A'))if(r.t[k])O.relatorio.escreve(j,'A',k,r.t[k]);
 if(nota!=null)O.escolheNota(j,'A',nota);j.imp=new Date().toISOString().slice(0,10);return j}
/* O que não veio no PDF, para o observador saber antes de guardar. */
function faltas(r){const F=[],cz=['A1','A2','A3','B1','B2','B3','C1','C2','C3'].filter(k=>!r.cruz[k]);if(!r.data)F.push('A data do jogo.');if(!r.arbitro)F.push('O nome do árbitro.');if(r.dif.some(x=>x<0))F.push('O grau de dificuldade.');if(!r.inc.length)F.push('Os incidentes, ou o relatório não tem nenhum.');if(cz.length)F.push(`As cruzes de ${cz.join(', ')}.`);
 const V=['A','B','C','D'].filter(k=>!r.t[k]);if(V.length)F.push(`O texto de ${V.join(', ')}.`);if(!r.t.pos)F.push('Os fatores positivos.');if(!r.t.mel)F.push('Os fatores a melhorar.');return F}
/* Abre o PDF: textos com a posição e, nas imagens pequenas, se o quadrado é claro ou escuro. */
function claridade(o){if(!o)return null;const w=o.width,h=o.height,c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d',{willReadFrequently:true});
 if(o.bitmap){x.drawImage(o.bitmap,w*.4,h*.4,w*.2,h*.2,0,0,1,1);const p=x.getImageData(0,0,1,1).data;return(p[0]+p[1]+p[2])/3}
 if(!o.data)return null;const n=Math.round(o.data.length/(w*h));if(n<3)return null;const i=(Math.floor(h/2)*w+Math.floor(w/2))*n;return(o.data[i]+o.data[i+1]+o.data[i+2])/3}
async function abre(f){const L=await import('./pdfjs/pdf.min.js');L.GlobalWorkerOptions.workerSrc='pdfjs/pdf.worker.min.js';const T=L.getDocument({data:new Uint8Array(await f.arrayBuffer()),disableFontFace:true,useSystemFonts:false,useWasm:false}),d=await T.promise,R=[];
 try{for(let n=1;n<=Math.min(d.numPages,30);n++){const p=await d.getPage(n),H=p.view[3],it=(await p.getTextContent()).items.filter(i=>i.str).map(i=>({x:i.transform[4],y:H-i.transform[5],w:i.width,t:i.str})),o=await p.getOperatorList(),cx=[];let m=null;
  for(let i=0;i<o.fnArray.length;i++){const F=o.fnArray[i],a=o.argsArray[i];if(F===L.OPS.transform)m=a;else if(F===L.OPS.paintImageXObject&&m&&m[0]<66&&m[3]<40&&m[4]<125){const im=await new Promise(k=>{const t=setTimeout(()=>k(null),4000);(a[0].startsWith('g_')?p.commonObjs:p.objs).get(a[0],v=>{clearTimeout(t);k(v)})});cx.push({x:m[4],y:H-m[5]-m[3],w:m[0],h:m[3],claro:claridade(im)})}}
  R.push({it,cx});p.cleanup()}}finally{T.destroy()}
 return lerRelatorio(R)}
Object.assign(O,{importar:{lerRelatorio,lancesDe,aplica,faltas,abre,num}});
})(globalThis);
