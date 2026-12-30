/* Nomeações da AF Setúbal: lê o PDF semanal e junta-as aos jogos que já estão na plataforma (window.NOM).
   O PDF lê-se no aparelho: só seguem os jogos que existem na plataforma.
   lerNomeacoes recebe, por página, os textos com a posição: {x, y (de cima para baixo), t}. */
(g=>{
const limpa=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),MIN=/^(de|do|da|dos|das|e|o|a|d')$/i;
const maiuscula=w=>w.toLowerCase().replace(/(^|[^a-zà-ú])([a-zà-ú])/g,(_,a,b)=>a+b.toUpperCase());
/* O PDF vem em maiúsculas. Nas equipas, as siglas curtas ficam como estão. */
const pessoa=t=>t.split(/\s+/).map((w,i)=>i&&MIN.test(w)?w.toLowerCase():maiuscula(w)).join(' ');
const lugar=t=>t.split(/\s+/).map((w,i)=>/^(de|do|da|dos|das|e)$/i.test(w)&&i?w.toLowerCase():/^(mar|sul|rio|são|os|as)$/i.test(w)?maiuscula(w):w.replace(/[^A-Za-zÀ-ú]/g,'').length>3?maiuscula(w):w).join(' ');
const COD=/^(\d{3}\.\d{2}\.\d{3}\.\d)\s+(.+)$/,CEL=9.9,DATA=/^(\d\d)-(\d\d)-(\d{4})(?:\s+(\d\d:\d\d))?/;
function linhas(it){const L=[];it.filter(i=>i.t.trim()).sort((a,b)=>a.y-b.y||a.x-b.x).forEach(i=>{const l=L.at(-1);l&&Math.abs(l.y-i.y)<3?l.i.push(i):L.push({y:i.y,i:[i]})});return L.map(l=>{l.i.sort((a,b)=>a.x-b.x);return{y:l.y,x:l.i[0].x,t:l.i.map(z=>z.t).join(' ').replace(/\s+/g,' ').trim()}})}
/* Nome das equipas e campo podem ocupar duas linhas: dentro da mesma célula as linhas estão mais juntas. */
function fecha(a){let y=a.y;a.resto.forEach(l=>{if(!a.campo&&l.y-y<CEL)a.titulo+=' '+l.t;else a.campo+=(a.campo?' ':'')+l.t;y=l.y});a.resto=[]}
function lerNomeacoes(paginas){
 const J=[];let prova='',a=null;
 for(const p of paginas){
  const cab=linhas(p).find(l=>/^Jogo Árbitro Função$/.test(l.t)),em=t=>p.find(i=>cab&&Math.abs(i.y-cab.y)<3&&i.t.trim()===t)?.x,xa=em('Árbitro'),xf=em('Função');if(!xa||!xf)continue;
  const ev=[];linhas(p).forEach(l=>{if(/- \d+ª Jornada$/.test(l.t)&&!COD.test(l.t))ev.push({y:l.y,k:'p',t:l.t})});
  const fora=y=>ev.some(e=>e.k==='p'&&Math.abs(e.y-y)<3),col=(x0,x1)=>linhas(p.filter(i=>i.x>=x0-3&&i.x<x1-3&&!fora(i.y))),F=col(xf,1e4);
  col(-9,xa).forEach(l=>ev.push({y:l.y-(COD.test(l.t)?5:0),k:'j',t:l.t}));col(xa,xf).forEach(l=>ev.push({y:l.y,k:'n',t:l.t,fn:F.find(z=>Math.abs(z.y-l.y)<4)?.t||''}));
  ev.sort((m,n)=>m.y-n.y).forEach(e=>{
   if(e.k==='p'){prova=e.t;a=null;return}
   let m;
   if(e.k==='j'){
    if(m=COD.exec(e.t))J.push(a={numero:m[1],prova,titulo:m[2],y:e.y+5,resto:[],campo:'',data:'',hora:'',nomes:{A:'',AA1:'',AA2:''},obs:[]});
    else if(!a)return;
    else if(m=DATA.exec(e.t)){a.data=`${m[3]}-${m[2]}-${m[1]}`;a.hora=m[4]||'';fecha(a)}
    else if(!a.data)a.resto.push(e)
   }else if(a&&(m=/^(OBSV:\s*)?\(\d+\)\s*(.+)$/.exec(e.t))){
    if(m[1])a.obs.push(pessoa(m[2]));else{const q={ARBITRO:'A','ARBITRO ASSISTENTE 1':'AA1','ARBITRO ASSISTENTE 2':'AA2'}[limpa(e.fn).toUpperCase()];if(q&&!a.nomes[q])a.nomes[q]=pessoa(m[2])}}})}
 /* Há clubes com " - " no nome: separa pelo nome que já apareceu noutro jogo. */
 const nomes=new Set;J.forEach(j=>{const s=j.titulo.split(' - ');if(s.length===2)s.forEach(x=>nomes.add(x.trim()))});
 return J.map(({y,resto,titulo,...j})=>{const s=titulo.split(' - ').map(x=>x.trim());let c=s.length-1;
  if(s.length>2){const op=s.slice(1).map((_,i)=>[i+1,s.slice(0,i+1).join(' - '),s.slice(i+1).join(' - ')]);c=(op.find(o=>nomes.has(o[1])&&nomes.has(o[2]))||op.filter(o=>!/^(FUTEBOL |FUTSAL )?SAD\b/.test(o[2])).find(o=>nomes.has(o[2])||nomes.has(o[1]))||op.at(-1))[0]}
  return{...j,casa:lugar(s.slice(0,c).join(' - ')),fora:lugar(s.slice(c).join(' - ')),campo:lugar(j.campo.replace(/\s*\([^)]*\)(\s*-)?\s*/,', ').replace(/,\s*$/,'')).replace(/\s+,/g,','),jornada:(/(\d+)ª Jornada$/.exec(j.prova)||[])[1]||'',futsal:/futsal/i.test(j.prova)}})}
/* O mesmo jogo na plataforma tem nomes mais curtos: junta-os pela data e pelas palavras dos nomes. Basta uma equipa certa, porque cada uma só joga uma vez por dia. */
const GEN=/^(clube|futebol|desportivo|desportiva|grupo|uniao|associacao|sport|sporting|atletico|juventude|centro|cultural|recreativo|municipal|olimpico)$/,pal=t=>limpa(t).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!GEN.test(w)),comum=(a,b)=>{const B=pal(b);return pal(a).some(w=>B.includes(w))};
const perto=(a,b)=>Math.abs(new Date(a)-new Date(b))<=7*864e5;
/* Se o jogo mudou de dia, só o aceita com as duas equipas certas e até uma semana de diferença. */
const naPlataforma=(n,L)=>{const tq=/^taca .*sousa marques/.test(limpa(n.prova));if(!tq&&!/^cd seniores [12]/.test(limpa(n.prova)))return null;L=L.filter(g=>(g.pid==='taca-afs')===tq);const D=L.filter(g=>g.data===n.data),c=g=>comum(n.casa,g.casa+' '+(g.casaN||'')),f=g=>comum(n.fora,g.fora+' '+(g.foraN||'')),um=r=>r.length===1?r[0]:null;return um(D.filter(g=>c(g)&&f(g)))||um(D.filter(g=>c(g)||f(g)))||um(L.filter(g=>g.data&&perto(g.data,n.data)&&c(g)&&f(g)))};
/* Jogos dos seniores distritais, a partir das provas de dados.json. h é o endereço da página do jogo. */
/* T: a Taça AF Setúbal, que vem em fase3, com equipas das três provas. */
const jogosDe=(P,T)=>[...P.filter(p=>/^(1|2a|2b)$/.test(p.id)),...(T?[{id:T.id,prova:T.titulo,equipas:Object.assign({},...P.filter(p=>/^(1|2a|2b)$/.test(p.id)).map(p=>p.equipas)),taca:T.series[0].jogos.filter(g=>!g.golos),jogos:T.fichas||{}}]:[])].flatMap(p=>{const m=new Map,poe=(g,h)=>{const a=p.equipas[g.casa],b=p.equipas[g.fora];if(a&&b&&g.data)m.set(g.casa+'/'+g.fora+(p.taca?g.data:''),{h,pid:p.id,prova:p.prova,jornada:g.j||'',casa:a.curto,casaN:a.nome,sc:g.casa,sf:g.fora,fora:b.curto,foraN:b.nome,data:g.data,hora:(g.hora||'').replace(':','h'),campo:g.campo||'',arbitro:(g.arbitro||'').replace(/\s*\(.*/,'')})};
 (p.taca||[...Object.values(p.equipas).flatMap(e=>e.proximos||[]),...p.proxima||[]]).forEach(g=>poe(g,`jogo/${g.casa}/${g.fora}`));Object.entries(p.jogos).forEach(([id,g])=>poe(g,id));return[...m.values()]});
/* As nomeações estão em nomeacoes.json, iguais para toda a gente. Quem tem a chave do GitHub junta-lhes o PDF da semana.
   O que ainda não chegou ao ficheiro fica neste aparelho; entre duas versões do mesmo jogo vale a mais recente (em). */
const SIT='nomeacoes',CHV='gh:nomeacoes',
 /* A conta e o repositório saem do endereço do site, para nada ter de mudar se ele mudar de sítio. */
 LOC=globalThis.location||{hostname:'',pathname:''},[CONTA,REPO]=(h=>h.endsWith('.github.io')?[h.split('.')[0],(s=>s&&!s.includes('.')?s:h)(LOC.pathname.split('/')[1])]:['portelinhandre','TerceiraEquipa'])(LOC.hostname),FIC=`https://api.github.com/repos/${CONTA}/${REPO}/contents/nomeacoes.json`,ch=g=>[g.casa,g.fora,g.data].join('|');let mem=null,pub={};
const minhas=()=>{try{return JSON.parse(localStorage.getItem(SIT))||mem||{}}catch{return mem||{}}},poeM=T=>{mem=T;try{Object.keys(T).length?localStorage.setItem(SIT,JSON.stringify(T)):localStorage.removeItem(SIT)}catch{}};
const une=(a,b)=>{const T={...a};for(const k in b)if(!T[k]||(b[k].em||'')>(T[k].em||''))T[k]=b[k];return T};
const chave=()=>{try{return localStorage.getItem(CHV)||''}catch{return''}},todas=()=>chave()?une(pub,minhas()):pub;
/* Se o jogo mudou de dia na plataforma, a nomeação continua a ser a dele até duas semanas de diferença. */
const de=g=>{const T=todas(),n=T[ch(g)];if(n||!g.data)return n||null;const i=[g.casa,g.fora,''].join('|'),k=Object.keys(T).find(k=>k.startsWith(i)&&Math.abs(new Date(k.slice(i.length))-new Date(g.data))<=14*864e5);return k?T[k]:null};
const poe=J=>{pub=J&&J.jogos||{};const m=minhas();for(const k in m)if(pub[k]&&(pub[k].em||'')>=(m[k].em||''))delete m[k];if(mem||Object.keys(m).length)poeM(m)};
const carrega=()=>fetch('nomeacoes.json').then(r=>r.ok?r.json():null).then(poe).catch(()=>{});
function junta(N,L){const T=minhas(),J=[],em=new Date().toISOString();
 N.filter(n=>!n.futsal).forEach(n=>{const g=naPlataforma(n,L);if(g){T[ch(g)]={numero:n.numero,data:n.data,hora:n.hora,campo:n.campo,nomes:n.nomes,obs:n.obs,em};J.push(g)}});poeM(T);return{total:N.length,juntos:J}}
const b64=t=>btoa(Array.from(new TextEncoder().encode(t),c=>String.fromCharCode(c)).join('')),deB64=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const pede=(k,o={})=>fetch(FIC,{...o,cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+k}}).catch(()=>{throw'rede'});
const erro=r=>r.status===401?'chave':r.status===403||r.status===404?'acesso':'github';
/* Lê primeiro a versão mais recente e só acrescenta. Se entretanto o ficheiro mudou, tenta de novo. */
async function grava(vez=0){const k=chave(),m=minhas();if(!k)throw'chave';if(!Object.keys(m).length)return 0;
 const r=await pede(k);if(!r.ok)throw erro(r);const a=await r.json(),J=JSON.parse(deB64(a.content)),T=une(J.jogos||{},m),q={name:'Terceira Equipa',email:'nomeacoes@portelinhandre.github.io'};
 const w=await pede(k,{method:'PUT',body:JSON.stringify({message:'Nomeações da semana',content:b64(JSON.stringify({atualizado:new Date().toISOString().slice(0,10),jogos:T},null,1)+'\n'),sha:a.sha,committer:q,author:q})});
 if((w.status===409||w.status===422)&&vez<2)return grava(vez+1);if(!w.ok)throw erro(w);const n=Object.keys(m).length;pub=T;return n}
/* Só guarda a chave se o GitHub a aceitar. */
async function liga(k){k=k.trim();if(!/^github_pat_\w{20,}$/.test(k))throw'formato';const r=await pede(k);if(!r.ok)throw erro(r);localStorage.setItem(CHV,k)}
const desliga=()=>{try{localStorage.removeItem(CHV);localStorage.removeItem(SIT)}catch{}mem=null},porGravar=()=>{const m=minhas();return chave()?Object.keys(m).filter(k=>!pub[k]||(m[k].em||'')>(pub[k].em||'')).length:0};
/* A biblioteca só se carrega quando alguém abre um PDF. */
async function abrePdf(ficheiro){const P=await import('./pdfjs/pdf.min.js');P.GlobalWorkerOptions.workerSrc='pdfjs/pdf.worker.min.js';
 const T=P.getDocument({data:new Uint8Array(await ficheiro.arrayBuffer()),disableFontFace:true,useSystemFonts:false,useWasm:false}),d=await T.promise,R=[];
 try{for(let n=1;n<=d.numPages;n++){const p=await d.getPage(n),h=p.view[3];R.push((await p.getTextContent()).items.filter(i=>i.str).map(i=>({x:i.transform[4],y:h-i.transform[5],t:i.str})));p.cleanup()}}finally{T.destroy()}
 return lerNomeacoes(R)}
g.NOM={pessoa,lugar,lerNomeacoes,naPlataforma,jogosDe,junta,de,todas,abrePdf,limpa,poe,carrega,grava,liga,desliga,chave,porGravar,CONTA,REPO};
})(globalThis);
