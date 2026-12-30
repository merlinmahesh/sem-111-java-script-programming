/* Loads a picture from Wikipedia for any card still showing a title card. */
(()=>{
const found=new Map(),queue=[];let active=0;
const norm=s=>s.toLowerCase().replace(/\s*\([^)]*\)$/,'').replace(/[^a-z0-9]/g,'');
async function lookup(title,year,type){
  const key='cini_pic_'+title+'_'+year;
  try{const c=localStorage.getItem(key);if(c)return c}catch{}
  const p=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrsearch:`${title} ${year} ${type==='tv'?'television series':'film'}`,gsrlimit:5,prop:'pageimages|description',piprop:'thumbnail',pithumbsize:500,pilicense:'any'});
  const res=await fetch('https://en.wikipedia.org/w/api.php?'+p);
  if(!res.ok)return '';
  const pages=Object.values((await res.json()).query?.pages||{}).sort((a,b)=>a.index-b.index);
  const hit=pages.find(x=>x.thumbnail&&norm(x.title)===norm(title)&&/film|series|movie|show|drama/i.test(x.description||''));
  const url=hit?hit.thumbnail.source:'';
  if(url)try{localStorage.setItem(key,url)}catch{}
  return url;
}
function next(){
  while(active<3&&queue.length){const job=queue.shift();active++;job().finally(()=>{active--;next()})}
}
function fill(img){
  const {title,year,type}=img.dataset;if(!title||img.dataset.tried||!img.src.startsWith('data:'))return;
  img.dataset.tried='1';const key=title+year;
  if(!found.has(key))found.set(key,new Promise(done=>{queue.push(()=>lookup(title,year,type).catch(()=>'').then(done));next()}));
  found.get(key).then(url=>{if(url){const back=img.src;img.onerror=()=>{img.onerror=null;img.src=back};img.src=url}});
}
const see=window.IntersectionObserver?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){see.unobserve(e.target);fill(e.target)}}),{rootMargin:'300px'}):null;
const watch=img=>see&&!img.dataset.tried?see.observe(img):fill(img);
const scan=()=>document.querySelectorAll('img[data-title]').forEach(i=>{if(!i.dataset.tried)watch(i)});
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
document.addEventListener('load',e=>{if(e.target.matches?.('img[data-title]'))watch(e.target)},true);
scan();
})();
