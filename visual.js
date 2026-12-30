/* Desenho da plataforma: equipamentos, relvado com as equipas alinhadas e golos por período.
   Só recebe dados e devolve imagens ou HTML; não guarda estado. Usado por index.html e, nos equipamentos, por exportar.js. */
window.VIS=(()=>{
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),cor=x=>/^#[0-9a-f]{3,8}$/i.test(x||'')?x:null;
const claro=h=>{const n=parseInt(h.slice(1,7),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))>150};
const SH='M62 22 L20 44 L4 96 L36 106 L44 84 L44 196 Q100 203 156 196 L156 84 L164 106 L196 96 L180 44 L138 22 Q100 48 62 22Z',Q='#e4eae8',TR='stroke="#54656a" stroke-width="2.5" stroke-dasharray="7 6"';
/* Cores conhecidas de um equipamento ainda sem desenho: "Preto e branco; falta o desenho". Mostram-se em dois círculos, para não parecer o desenho verdadeiro. */
const NC={preto:'#17181a',branco:'#ffffff',vermelho:'#d3202c',azul:'#1f5fbf',amarelo:'#ffd21f',verde:'#0f8a43',roxo:'#6a2f8f','cor de laranja':'#f47a1f'},
 cores=k=>{const m=!k?.camisola&&/^(.+?) e (.+?); falta o desenho$/i.exec(k?.desc||''),r=m&&[m[1],m[2]].map(x=>NC[x.toLowerCase()]);return r&&r.every(Boolean)?r:null};
/* m: 'f' figura no relvado, 'c' cabide (camisola, calção e meias), 'p' o mesmo com altura fixa, para PDF e PPT, 's' só camisola, 'n' costas com o nome.
   O que não se sabe fica cinzento e a tracejado. */
function svg(k,m='c',nome=''){
 const c=k?.camisola,f=[];let camisola;
 const sc=m==='f'?null:cores(k);if(sc)camisola=`<path d="${SH}" fill="${Q}" ${TR}/><g stroke="#54656a" stroke-width="2"><circle cx="78" cy="112" r="27" fill="${sc[0]}"/><circle cx="122" cy="112" r="27" fill="${sc[1]}"/></g>`;
 else if(!c)camisola=`<path d="${SH}" fill="${Q}" ${TR}/><text x="100" y="138" text-anchor="middle" font-size="58" font-family="sans-serif" font-weight="700" fill="#54656a">?</text>`;
 else{const b=cor(c.base)||'#fff',mg=cor(c.manga)||b,go=cor(c.gola)||mg;
  if(cor(c.metade))f.push(`<rect x="100" width="100" height="210" fill="${c.metade}"/>`);
  if(cor(c.degrade))f.push(`<linearGradient id="g" x2="0" y2="1"><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c.degrade}"/></linearGradient><rect x="40" y="18" width="120" height="190" fill="url(#g)"/>`);
  if(cor(c.aneis))f.push([56,96,136,176].map(y=>`<rect y="${y}" width="200" height="20" fill="${c.aneis}"/>`).join(''));
  if(cor(c.xadrez))for(let r=0;r<7;r++)for(let n=0;n<4;n++)if(!((r+n)%2))f.push(`<rect x="${44+n*28}" y="${22+r*26}" width="28" height="26" fill="${c.xadrez}"/>`);
  if(cor(c.riscas))f.push([52,84,116,148].map(x=>`<rect x="${x-8}" y="18" width="16" height="190" fill="${c.riscas}"/>`).join(''));
  if(cor(c.faixa))f.push(`<path d="M118 20L156 34L82 204H36Z" fill="${c.faixa}"/>`);
  if(c.centro)f.push(c.centro.map((x,n)=>`<rect x="${100-c.centro.length*8+n*16}" y="18" width="16.5" height="190" fill="${cor(x)||b}"/>`).join(''));
  if(cor(c.barra))f.push(`<rect x="44" y="60" width="112" height="24" fill="${c.barra}"/>`);
  if(cor(c.peito))f.push([84,112].map(y=>`<rect x="44" y="${y}" width="112" height="14" fill="${c.peito}"/>`).join(''));
  camisola=`<clipPath id="a"><path d="${SH}"/></clipPath><g clip-path="url(#a)"><path d="${SH}" fill="${b}"/>${f.join('')}${mg!==b?`<path d="M62 22L20 44L4 96L36 106L44 84L56 40ZM138 22L180 44L196 96L164 106L156 84L144 40Z" fill="${mg}"/>`:''}${cor(c.ombro)?`<path d="M62 22L20 44L14 62L44 50L70 34ZM138 22L180 44L186 62L156 50L130 34Z" fill="${c.ombro}"/>`:''}<rect width="200" height="210" fill="url(#l)"/><g filter="url(#b)" fill="none" stroke-width="7"><path d="M50 92Q66 120 58 190M150 92Q134 120 142 190M72 60Q100 84 128 60M84 130Q96 160 88 198" stroke="#000" opacity=".2"/><path d="M62 100Q78 130 72 190M118 110Q112 150 120 196" stroke="#fff" opacity=".22"/></g><path d="M44 84L52 48M156 84L148 48" stroke="#000" opacity=".28" stroke-width="2"/></g>${m==='n'?`<path d="M62 22Q100 12 138 22Q100 34 62 22Z" fill="${go}"/>${nome?`<rect x="50" y="66" width="100" height="28" rx="3" fill="${mg}"/><text x="100" y="86.500" text-anchor="middle" font-family="Oswald,'Arial Narrow',sans-serif" font-weight="700" font-size="19"${nome.length>9?' textLength="92" lengthAdjust="spacingAndGlyphs"':''} fill="${claro(mg)?'#13201f':'#fff'}">${esc(nome)}</text>`:''}`:`<path d="M62 22Q100 48 138 22" fill="none" stroke="${go}" stroke-width="8"/>`}<path d="${SH}" fill="none" stroke="#0006" stroke-width="1.5"/>`}
 const so='M47 204H153L161 276Q134 282 107 276L100 238L93 276Q66 282 39 276Z',cl=cor(k?.calcao),me=cor(k?.meias),calcao=cl?`<path d="${so}" fill="${cl}"/><path d="${so}" fill="url(#l)" stroke="#0006"/>`:`<path d="${so}" fill="${Q}" ${TR}/>`;
 const defs='<defs><linearGradient id="l"><stop offset=".12" stop-opacity=".24"/><stop offset=".36" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset=".9" stop-opacity=".28"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="3.4"/></filter></defs>';let vb,b,t;
 if(m==='f'){const M='#28444a',mt=me?`fill="${me}"`:`fill="${Q}" ${TR}`;vb='0 0 200 470';t=[300,705];b=`<ellipse cx="100" cy="36" rx="22" ry="28" fill="${M}"/><path d="M88 54H112V86H88Z" fill="${M}"/><path d="M24 146Q28 200 46 244L60 238Q50 190 49 150ZM176 146Q172 200 154 244L140 238Q150 190 151 150Z" fill="${M}"/><path d="M62 326H94L90 440H68ZM138 326H106L110 440H132Z" fill="${M}"/><path d="M66 376H93L89 444H69ZM134 376H107L111 444H131Z" ${mt}/><path d="M66 442H90V456H56Q56 446 66 442ZM134 442H110V456H144Q144 446 134 442Z" fill="#111"/><g transform="translate(18 58) scale(.82 1)">${camisola}${calcao}</g>`}
 else if(m==='c'||m==='p'){const alto=me||m==='p';vb=alto?'0 14 200 372':'0 14 200 278';t=alto?[400,744]:[400,556];b=camisola+(c||cl?`<g transform="translate(0 6)">${calcao}</g>`:'')+(me?`<g fill="${me}" stroke="#0006"><path d="M64 296H92V354Q92 366 80 368L52 376Q42 374 48 362L64 350Z"/><path d="M108 296H136V350L152 362Q158 374 148 376L120 368Q108 366 108 354Z"/></g>`:'')}
 else{vb='0 8 200 200';t=[300,300];b=camisola}
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${t[0]}" height="${t[1]}">${defs}${b}</svg>`}
const guarda=new Map,kit=(k,m,nome='')=>{const id=m+nome+JSON.stringify([cores(k),k?.camisola,k?.calcao,k?.meias]);let u=guarda.get(id);if(!u){if(guarda.size>600)guarda.clear();guarda.set(id,u='data:image/svg+xml,'+encodeURIComponent(svg(k,m,nome)))}return u};
const bola='<svg class="v-bo" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#fff" stroke="#13201f" stroke-width="1.3"/><path d="M10 6l3.8 2.8-1.4 4.4H7.6L6.2 8.8zM10 1.4v3M18 8l-2.8 1M15 16.8l-1.700-2.3M5 16.8l1.700-2.3M2 8l2.8 1" fill="#13201f" stroke="#13201f"/></svg>';
/* Céu conforme a hora do jogo: manhã, tarde ou noite com os projetores acesos. */
const CEU={dia:['#185662','#4b979d 30%','#b9d9cf 47%','#e6ecd2 50%'],tarde:['#0c3f48','#2f7580 26%','#e3b568 45%','#ffd98a 50%'],noite:['#06191e','#0b333b 34%','#1a5159 50%']};
/* Relvado em perspetiva, com a câmara na linha lateral ao nível dos olhos. Medidas em metros.
   o: {A,gA,gB,B,arb} equipamentos, hora ("15h00") e novo (com entrada das equipas). */
function cena(el,o){
 const W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;const mob=W<760,F=mob?W*.84:Math.min(W,1400)*.56,hy=H*.49,ca=mob?1.75:1.5,px=(X,Z)=>[W/2+F*X/Z,hy+F*ca/Z],n=v=>Math.round(v*10)/10,h=parseInt(o.hora),tom=!h||h<13?'dia':h<17?'tarde':'noite',noite=tom==='noite',R=noite?['#154c33','#1c5f41']:['#1c6340','#267d55'],mt=noite?'#0a2c33':'#17464a';
 const pt=L=>L.map(p=>px(...p).map(n).join(' ')).join('L'),li=(p,w)=>`<path d="M${p}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="${w}"/>`;
 /* Cena baixa: sol ao centro e sem torres, para nada passar por trás dos nomes. */
 const bx=H<420,sx=W*(bx?.5:.74),sy=hy-(bx?14:mob?46:52);let s='';if(!noite)s+=`<circle cx="${sx}" cy="${sy}" r="${bx?62:mob?90:170}" fill="#fff3c4" opacity=".28"/><circle cx="${sx}" cy="${sy}" r="${mob?22:34}" fill="#fff6d6"/>`;
 s+=`<path d="M0 ${n(hy)}`;for(let i=0;i<=44;i++)s+=`L${n(i*W/44)} ${n(hy-20-10*Math.abs(Math.sin(i*1.9))-13*Math.abs(Math.sin(i*.47)))}`;s+=`L${W} ${n(hy)}Z" fill="${mt}"/>`;
 (bx?[]:[.07,.33,.67,.93]).forEach(x=>{const q=W*x;if(noite)s+=`<circle cx="${q}" cy="${hy-124}" r="60" fill="#fff6d6" opacity=".1"/><circle cx="${q}" cy="${hy-124}" r="30" fill="#fff6d6" opacity=".2"/>`;s+=`<path d="M${q} ${hy}V${hy-118}" stroke="${mt}" stroke-width="4"/><rect x="${q-17}" y="${hy-130}" width="34" height="13" rx="2" fill="${noite?'#fff6d6':mt}"/>`});
 s+=`<rect y="${n(hy)}" width="${W}" height="${n(H-hy+1)}" fill="${R[0]}"/>`;for(let x=-63;x<60;x+=10.5)s+=`<path d="M${pt([[x,66],[x+5.25,66],[x+5.25,1.6],[x,1.6]])}Z" fill="${R[1]}"/>`;
 s+=`<path d="M${pt([[-.06,66],[.06,66],[.06,1.5],[-.06,1.5]])}Z" fill="#fff"/>`+li(pt([[-52,66],[52,66]]),1.5);
 const c=[];for(let i=0;i<=60;i++)c.push([9.15*Math.cos(i*Math.PI/30),36+9.15*Math.sin(i*Math.PI/30)]);s+=li(pt(c),1.8);[-52,52].forEach(x=>s+=li(pt([[x,66],[x,4]]),2.4));
 const G=[],P=(X,Z,k,dx,i)=>{const[x,y]=px(X,Z),a=1.8*F/Z,w=a*200/470,u=kit(k,'f'),st=`left:${n(x-w/2)}px;top:${n(y-a*.965)}px;width:${n(w)}px;height:${n(a)}px`;G.push([Z,`<img class="v-s" src="${u}" alt="" style="${st}"><img class="v-p" src="${u}" alt="" style="${st};--dx:${dx}px;${o.novo?`animation-delay:${i*30}ms`:'animation:none'}">`])};
 for(let i=0;i<11;i++){const t=i/10,X=mob?.72+t*1.33:1.4+t*2.6,Z=mob?6.8-t*2.6:8.8-t*3.4;P(-X,Z,i>9?o.gA:o.A,-150,i);P(X,Z,i>9?o.gB:o.B,150,i)}
 if(o.arb){P(0,mob?3.95:5,o.arb,0,12);[-1,1].forEach(q=>P(q*(mob?.52:.78),mob?4.25:5.4,o.arb,0,13))}
 el.style.background=`linear-gradient(${CEU[tom].join(',')})`;
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg><div class="v-g">${G.sort((x,y)=>y[0]-x[0]).map(x=>x[1]).join('')}</div>`}
/* Campo dividido em períodos de 15 minutos, com uma bola por golo. */
const golos=(a,b,na,nb)=>{const lin=Math.max(...a,...b),L=['1–15','16–30','31–45','46–60','61–75','76–90'];return`<p class="v-nm">${na}</p><div class="v-cp" style="--l:${Math.max(2,Math.ceil(lin/2))};--g:${Math.max(2,Math.ceil(lin/6))}">${L.map((q,i)=>`<div><div class="v-z" role="img" aria-label="${a[i]}, minutos ${q}">${bola.repeat(a[i])}</div><b>${q}<small>${a[i]} e ${b[i]}</small></b><div class="v-z" role="img" aria-label="${b[i]}, minutos ${q}">${bola.repeat(b[i])}</div></div>`).join('')}</div><p class="v-nm">${nb}</p>`};
return{svg,kit,cena,golos,bola,cores}})();
