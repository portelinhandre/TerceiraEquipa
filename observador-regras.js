/* Caderno do observador: regras da nota (Guia de Atuação do Observador, AFS 2026/27) e leitura das linhas da folha.
   Não toca no ecrã. Testes: node --test ferramentas/testes/observador.test.js */
(g=>{
const ESC=[7,7.15,7.3,7.45,7.5,7.65,7.8,7.95,8,8.15,8.25,8.3,8.35,8.4,8.45,8.5,8.65,8.8,8.95,9,9.15,9.3,9.45,9.5,9.75,9.9,10],PARTIDA=8.35;
/* Notas por número de situações; a última vale também para mais. */
const R={normal:[8.4,8.45],dificil:[8.5,8.65,8.8,8.95],relevantes:[0,7.65,7.5],areas:[8.3,8.3,8.25,8.15],direito:[7.3,7.15,7],conflito:8.25,fj:{falhou:8.15,ataque:8.25}};
const CATS=['C5 PROM','CF PROM','C5D GPROM','C6'],GRAUS=['Normal','Difícil','Muito difícil'],MOTIVOS=['Velocidade','Ambiente','Incerteza do resultado','Lances críticos','Terreno','Clima'];
const QUEM={A:'Árbitro',AA1:'Árbitro assistente 1',AA2:'Árbitro assistente 2'};
const COD={PP:'Penálti',CA:'Cartão amarelo',CA2:'2.º cartão amarelo',CV:'Cartão vermelho',FJ:'Fora de jogo',GOLO:'Golo',OUTR:'Outro lance',ASP:'Aspeto'};
const NOMES={PP:['Penálti bem assinalado','Penálti por assinalar','Penálti mal assinalado'],CA:['Cartão amarelo bem exibido','Cartão amarelo por exibir','Cartão amarelo mal exibido'],CA2:['2.º cartão amarelo bem exibido','2.º cartão amarelo por exibir','2.º cartão amarelo mal exibido'],CV:['Cartão vermelho bem exibido','Cartão vermelho por exibir','Cartão vermelho mal exibido'],FJ:['Fora de jogo bem decidido','Fora de jogo por assinalar','Fora de jogo mal assinalado'],GOLO:['Golo bem decidido','Golo mal anulado','Golo mal validado'],OUTR:['Lance com decisão aceite','Lance com decisão não aceite','Lance com decisão não aceite']};
const FALHAS={PP:['Por assinalar','Mal assinalado'],CA:['Por exibir','Mal exibido'],CA2:['Por exibir','Mal exibido'],CV:['Por exibir','Mal exibido'],FJ:['Por assinalar','Mal assinalado'],GOLO:['Mal anulado','Mal validado']};
const CAUSAS={golo:'Golo ou jogador isolado',falhou:'Oportunidade falhada',ataque:'Ataque prometedor'};
const CONFLITOS='Gestão de conflitos';
const CAP={
 GES:['Gestão e personalidade','A1',['Leitura e controlo do jogo','Adaptação à mudança do jogo','Relação com os intervenientes','Firmeza e confiança',CONFLITOS]],
 TEC:['Critério técnico','A2',['Aplicação da vantagem','Uniformidade nas faltas','Mão na bola ou bola na mão','Fluidez do jogo','Controlo dos guarda-redes','Punição de simulações']],
 DIS:['Critério disciplinar','A3',['Critério definido desde o início','Combate ao jogo violento','Contenção de protestos','Atuação com os bancos','Ataque prometedor e clara oportunidade']],
 FIS:['Condição física e colocação','B',['Resistência física','Acompanhamento das jogadas','Colocação nas bolas paradas','Antecipação']],
 COL:['Colaboração da equipa','C',['Contacto visual com os assistentes','Resposta aos sinais','Partilha de autoridade','Comunicação']],
 AST:['Trabalho do assistente','A',['Técnica «espera e vê»','Colocação na linha','Atenção e concentração','Colaboração com o árbitro','Sinalética e bandeira']]};
const n2=v=>v.toFixed(2).replace('.',','),ate=(l,i)=>l[Math.min(i,l.length-1)];

const novoJogo=d=>({id:'',prova:'',numero:'',jornada:'',casa:'',fora:'',data:'',hora:'',campo:'',cat:'',nomes:{A:'',AA1:'',AA2:''},obs:'',res:'',fim:'',dif:[0,0],mot:[[],[]],ed:{},nota:{},ev:[],nx:1,...d});
/* Um aspeto positivo só valoriza a nota se o observador o marcar. */
function novoLance(j,d){const x={m:0,ex:0,c:'OUTR',cap:'',q:d.c==='FJ'||d.cap==='AST'?'AA1':'A',d:'r',n:'',e:'',t:'',o:'',r:'',k:d.c==='ASP'&&d.d==='c'?0:1,...d,id:j.nx++};j.ev.push(x);return x}
const asp=x=>x.c==='ASP',falta=x=>!asp(x)&&!x.m?'falta o minuto':x.d==='r'?'falta decidir se foi certa, errada ou suportada':x.c==='FJ'&&x.d==='e'&&!x.r?'falta dizer o que estava em causa':'',pendente=x=>!!falta(x);
const relevante=x=>x.d==='e'&&(['PP','CA2','CV','GOLO'].includes(x.c)||x.c==='FJ'&&x.r==='golo');
const falha=x=>x.o||(x.c[0]==='C'?'om':'in');
const nome=x=>asp(x)?`${CAP[x.cap][0]}, ${{c:'positivo',e:'a melhorar',r:'por rever'}[x.d]}`:x.d==='r'?`${COD[x.c]} por rever`:x.d==='s'?`${COD[x.c]}, decisão suportada`:NOMES[x.c][x.d==='c'?0:falha(x)==='om'?1:2];
const minuto=x=>x.m?x.m+(x.ex?'+'+x.ex:''):'',jogador=x=>x.n?`n.º ${x.n}${x.e?` (${x.e})`:''}`:x.e?`equipa ${x.e}`:'';
const descreve=x=>`${x.m?minuto(x)+"' - ":''}${nome(x)}${jogador(x)?', '+jogador(x):''}${x.t?': '+x.t:''}`;
const ordem=j=>[...j.ev].sort((a,b)=>(a.m||999)-(b.m||999)||a.ex-b.ex||a.id-b.id);
const abaixo=v=>ESC.filter(z=>z<v-.001).at(-1)??ESC[0];

/* Cada passo: {lance, titulo, regra, v, opcao}. v é a nota depois do passo; opcao diz se o observador pode incluir ou excluir. */
function calc(j,q,semErro){
 const T=ordem(j).filter(x=>x.q===q&&!pendente(x)),on=T.filter(x=>x.k),[a,b]=j.dif,dificil=a>0||b>0,muito=a===2&&b===2,ed=!!j.ed[q];
 const pos=on.filter(x=>x.d==='c'&&!['CA','OUTR'].includes(x.c)),rel=on.filter(relevante),fj=on.filter(x=>x.c==='FJ'&&x.d==='e'&&!relevante(x)),am=on.filter(x=>x.c==='CA'&&x.d==='e'),ar=on.filter(x=>asp(x)&&x.d==='e');
 const passos=[{lance:null,titulo:'Nota de partida',regra:'Jogo dentro do esperado',v:PARTIDA,opcao:''}];let v=PARTIDA,sit=0;
 const p=(lance,regra,n,titulo)=>{if(n!=null)v=n;passos.push({lance,titulo:titulo||descreve(lance),regra,v:n??null,opcao:!lance||lance.d==='s'||lance.c==='OUTR'||lance.c==='CA'&&lance.d==='c'?'':asp(lance)&&lance.d==='c'?'valorizar':'conta'})};
 pos.forEach((x,i)=>{if(!asp(x))sit++;p(x,`${i+1} ${i?'situações':'situação'} com impacto positivo, ${muito?'duas partes muito difíceis':dificil?'jogo com parte difícil':'jogo normal'}${!dificil&&i>=R.normal.length?'. Num jogo normal não passa de '+n2(R.normal.at(-1)):''}`,!dificil?ate(R.normal,i):muito&&sit>=4?9.5:muito&&sit>=2?9:ate(R.dificil,i))});
 if(!semErro){
  fj.forEach(x=>p(x,`Fora de jogo errado: ${CAUSAS[x.r].toLowerCase()}, no máximo ${n2(R.fj[x.r])}`,Math.min(v,R.fj[x.r])));
  const so=q==='A'&&CATS.includes(j.cat)&&T.filter(x=>x.d==='e').length===1&&!ed;
  rel.forEach((x,i)=>p(x,so?`1 erro relevante em ${j.cat}, sem outras situações a apontar`:`${i+1} ${i?'erros relevantes':`erro relevante, jogo ${dificil?'com parte difícil':'normal'}`}`,i?ate(R.relevantes,i):so?8:dificil?7.95:7.8));
 }
 const semRel=semErro||!rel.length;
 ar.forEach((x,i)=>{const z=!pos.length&&semRel;p(x,z?`${i+1} ${i?'áreas':'área'} a melhorar${i>2?'. Também pode ser 8,00, conforme a exigência do jogo':''}`:'Descreve-se no relatório: já há decisões com mais peso na nota',z?Math.min(v,ate(R.areas,i)):null)});
 am.forEach(x=>p(x,semRel?'Desce para a nota intermédia abaixo. É opcional':'Descreve-se no relatório: o erro relevante já pesa na nota',semRel?abaixo(v):null));
 if(ar.some(x=>x.t===CONFLITOS)&&v>R.conflito)p(null,'Com situações negativas, a nota não passa de 8,25',R.conflito,'Conflito mal gerido');
 if(ed&&!semErro){const imp=am.length||fj.length;p(null,rel.length?`Com ${rel.length} ${rel.length>1?'erros relevantes':'erro relevante'}`:imp?'Com um erro com impacto':'Sem outros aspetos a considerar',rel.length?ate(R.direito,rel.length-1):imp?7.45:7.5,'Erro de direito')}
 T.filter(x=>on.includes(x)?x.d==='s'||x.c==='OUTR'||x.c==='CA'&&x.d==='c':1).forEach(x=>p(x,x.d==='s'?'Decisão suportada: não sobe nem desce a nota':x.k?'Descreve-se no relatório, sem mexer na nota':asp(x)&&x.d==='c'?`Entra em ${CAP[x.cap][1]}. Marca se achares que valoriza a nota`:x.c==='CA'&&x.d==='e'?'Não desce a nota: justifica porquê no relatório':'Excluído por ti',null));
 return{v,passos,relevantes:rel.length,cond:!semErro&&(rel.length||ed)?calc(j,q,true).v:null}}
/* A dificuldade muda a sugestão deste árbitro? */
const contaDif=(j,q)=>{const v=d=>calc({...j,dif:d},q).v;return v(j.dif)!==v([0,0])};
function escolheNota(j,q,v){if(v==null)delete j.nota[q];else j.nota[q]={v,sug:calc(j,q).v}}
function notaFinal(j,q){const sug=calc(j,q).v,n=j.nota[q];return{v:n?n.v:sug,sug,escolhida:!!n,mudou:!!n&&n.sug!==sug}}

/* Linhas da folha: minuto, código, jogador, + − ? e nota. Ex.: "34 CA 24B - por trás". */
const limpa=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const ALIAS={PP:'PP',PEN:'PP',CA:'CA',CA2:'CA2','2CA':'CA2',CA2B:'CA2','2ºCA':'CA2','2.ºCA':'CA2',CV:'CV',FJ:'FJ',GOLO:'GOLO',G:'GOLO',OUTR:'OUTR',OUTRO:'OUTR',OUT:'OUTR'};
function lerLinha(txt){
 let s=String(txt).trim();const mm=s.match(/^(\d{1,3})(?:\s*\+\s*(\d{1,2}))?\s*['’´.]?\s*(?=\D|2\.?º?\s*CA)/i),l={m:0,ex:0};
 if(mm&&/^\d{1,3}\s*\S/.test(s)){l.m=+mm[1];l.ex=+(mm[2]||0);s=s.slice(mm[0].length)}
 const cm=s.match(/^(2\s*\.?\s*º?\s*CA|[A-Za-zÀ-ú]+2?B?)(?=$|[\s+\-–−?=:])\s*/i),cod=cm?cm[1].toUpperCase().replace(/\s/g,''):'';
 if(ALIAS[cod])l.c=ALIAS[cod];else if(CAP[cod]){l.c='ASP';l.cap=cod}else return{erro:`Não reconheço o código${cod?` «${cod}»`:''}. Escreve, por exemplo: 34 CA 24B - por trás`};
 if(l.c!=='ASP'&&!l.m)return{erro:'Falta o minuto no início da linha'};
 if(l.m>130||l.ex>30)return{erro:`O minuto ${l.m>130?l.m:l.m+'+'+l.ex} não parece certo`};
 s=s.slice(cm[0].length);
 if(l.c!=='ASP'||l.cap==='AST')s=s.replace(/(^|\s)AA([12])(?=\s|$|[,:;.])\s*/i,(_,z,n)=>{l.q='AA'+n;return z});
 l.q??=l.c==='FJ'||l.cap==='AST'?'AA1':'A';l.n=l.e='';
 if(l.c!=='ASP'){
  const j=s.match(/^(?:n\.?\s*[ºo°]?\.?\s*)?(\d{1,2})(?:([ABab])(?![A-Za-zÀ-ú0-9])|\s+([AB])(?![A-Za-zÀ-ú0-9]))?(?!\d)\s*/)||s.match(/^()([ABab])()(?=\s*(?:$|[+\-–−?=]))\s*/);
  if(j){l.n=j[1];l.e=(j[2]||j[3]||'').toUpperCase();s=s.slice(j[0].length)}}
 const sn=s.match(/^([+\-–−?=])\s*/);l.d=!sn?'r':sn[1]==='+'?'c':sn[1]==='?'?'r':sn[1]==='='?'s':'e';
 if(sn)s=s.slice(sn[0].length);l.t=s.replace(/^[\s:,–−-]+/,'').trim();
 const t=limpa(l.t);
 if(l.c==='ASP'){if(!sn||l.d==='s')return{erro:'Falta o sinal + ou − a seguir ao código'};if(!t)return{erro:'Falta dizer qual é o aspeto'};if(t.length>3)l.t=CAP[l.cap][2].find(x=>limpa(x).includes(t))||l.t}
 if(l.c!=='ASP'&&l.d==='e'){
  if(/\bpor (exibir|assinalar|mostrar|marcar)|\bnao (exib|assinal|mostr|marc)|omiti|mal anulad|mal invalidad/.test(t))l.o='om';else if(/\bmal (exib|assinal|mostr|marc|validad)/.test(t))l.o='in';
  if(l.c==='FJ')l.r=/golo|isolad/.test(t)?'golo':/falh/.test(t)?'falhou':/ataque/.test(t)?'ataque':''}
 return{lance:l}}
g.OBS={...g.OBS,ESC,CATS,GRAUS,MOTIVOS,QUEM,COD,CAP,FALHAS,CAUSAS,n2,novoJogo,novoLance,asp,falta,pendente,relevante,falha,nome,minuto,jogador,descreve,ordem,calc,contaDif,escolheNota,notaFinal,lerLinha};
})(globalThis);
