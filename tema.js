/* Fundo claro ou escuro. Sem escolha, segue o telemóvel ou computador; a escolha fica só neste aparelho. Corre antes de a página se desenhar. */
{const R=document.documentElement,sis=matchMedia('(prefers-color-scheme:dark)');
 const le=()=>{try{const t=localStorage.tema;return t==='light'||t==='dark'?t:''}catch{return''}},escuro=()=>(R.dataset.theme||(sis.matches?'dark':'light'))==='dark';
 const poe=t=>{if(t)R.dataset.theme=t;else delete R.dataset.theme;nomes()},nomes=()=>document.querySelectorAll('[data-tema]').forEach(b=>{b.classList.toggle('e',escuro());b.setAttribute('aria-label',escuro()?'Mudar para fundo claro':'Mudar para fundo escuro');b.title=b.getAttribute('aria-label')});
 poe(le());document.addEventListener('DOMContentLoaded',nomes);sis.addEventListener('change',nomes);
 addEventListener('storage',e=>{if(e.key==='tema'||e.key===null)poe(le())});
 document.addEventListener('click',e=>{if(!e.target.closest('[data-tema]'))return;const t=escuro()?'light':'dark';try{localStorage.tema=t}catch{}poe(t)})}
