/* Loads 200 well-known films per language and popular series from Wikidata, with pictures from Wikipedia.
   No API key needed. Results are saved in this browser for 7 days. */
(()=>{
if(state.key)return; // with a TMDB key the app uses TMDB instead
const SIZE=200;
const LANGS={ta:'Q5885',en:'Q1860',ml:'Q36236',hi:'Q1568',te:'Q8097',kn:'Q33673',ko:'Q9176'};
const FILM='wd:Q11424 wd:Q202866 wd:Q29168811', SERIES='wd:Q5398426 wd:Q526877 wd:Q1259759';
const GENRES=[[/action/,28],[/adventure/,12],[/animat/,16],[/comedy/,35],[/crime|gangster|heist/,80],[/documentary/,99],[/drama/,18],[/family/,10751],[/fantasy/,14],[/histor|period/,36],[/horror/,27],[/myster/,9648],[/romantic|romance/,10749],[/science fiction/,878],[/thriller/,53],[/\bwar\b/,10752]];
const status=document.createElement('p');status.className='loading-line';
$('movies').prepend(status);
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
async function getJson(url){
  for(let tries=0;tries<3;tries++){
    const res=await fetch(url);
    if(res.ok)return res.json();
    await new Promise(r=>setTimeout(r,2000*(tries+1)));
  }
  throw new Error('Request failed');
}
// Movies: Wikipedia's "<year> <language>-language films" lists, newest first, only titles with a picture
async function loadMovies(code){
  const key=`cini_films_${code}`;
  try{const c=JSON.parse(localStorage.getItem(key));if(c&&Date.now()-c.time<6048e5)return c.items}catch{}
  const items=[];let errors=0;
  for(let y=2026;y>=1980&&items.length<SIZE&&errors<3;y--){
    let more={},pages=0;
    do{
      const p=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'categorymembers',gcmtitle:`Category:${y} ${LANGUAGES[code]}-language films`,gcmtype:'page',gcmlimit:50,prop:'pageimages|description',piprop:'thumbnail',pithumbsize:500,pilimit:50,pilicense:'any',...more});
      let data;try{data=await getJson('https://en.wikipedia.org/w/api.php?'+p)}catch{errors++;break}
      for(const q of Object.values(data.query?.pages||{})){
        if(!q.thumbnail||items.length>=SIZE)continue;
        const about=q.description||'';
        items.push({id:-q.pageid-100000000,media_type:'movie',title:q.title.replace(/\s*\([^)]*\)$/,''),release_date:String(y),original_language:code,poster_path:q.thumbnail.source,overview:about,genre_ids:GENRES.filter(([re])=>re.test(about.toLowerCase())).map(g=>g[1])});
      }
      more=data.continue;pages++;
    }while(more&&pages<3&&items.length<SIZE);
  }
  if(!items.length)throw new Error('No films loaded');
  if(!errors)try{localStorage.setItem(key,JSON.stringify({time:Date.now(),items}))}catch{}
  return items;
}
async function load(code,type){
  const key=`cini_list_${type}_${code}`;
  try{const c=JSON.parse(localStorage.getItem(key));if(c&&Date.now()-c.time<6048e5)return c.items}catch{}
  const min=code==='en'?(type==='tv'?30:60):0;
  const query=`SELECT ?item ?article ?links (MIN(YEAR(?d)) AS ?year) WHERE {
    VALUES ?kind { ${type==='tv'?SERIES:FILM} }
    ?item wdt:P31 ?kind; wdt:P364 wd:${LANGS[code]}; wikibase:sitelinks ?links.
    FILTER(?links > ${min})
    ?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>.
    OPTIONAL { ?item wdt:P577|wdt:P580 ?d }
  } GROUP BY ?item ?article ?links ORDER BY DESC(?links) LIMIT ${type==='tv'?40:SIZE}`;
  const rows=(await getJson('https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(query))).results.bindings;
  const items=rows.map(r=>{const page=decodeURIComponent(r.article.value.split('/wiki/')[1]).replace(/_/g,' ');return{id:-(1000000+Number(r.item.value.split('/Q')[1])),media_type:type,page,title:page.replace(/\s*\([^)]*\)$/,''),release_date:r.year?.value||'',original_language:code,genre_ids:[],overview:''}});
  let complete=true;
  for(let i=0;i<items.length;i+=50){
    const batch=items.slice(i,i+50);
    const p=new URLSearchParams({action:'query',format:'json',origin:'*',titles:batch.map(x=>x.page).join('|'),prop:'pageimages|description',piprop:'thumbnail',pithumbsize:500,pilimit:50,pilicense:'any'});
    try{
      const pages=Object.values((await getJson('https://en.wikipedia.org/w/api.php?'+p)).query.pages);
      batch.forEach(x=>{const hit=pages.find(q=>q.title===x.page);if(!hit)return;x.poster_path=hit.thumbnail?.source;x.overview=hit.description||'';x.genre_ids=GENRES.filter(([re])=>re.test(x.overview.toLowerCase())).map(g=>g[1])});
    }catch{complete=false}
  }
  if(complete&&items.length)try{localStorage.setItem(key,JSON.stringify({time:Date.now(),items}))}catch{}
  return items;
}
function merge(items){
  items.forEach(x=>{
    const same=STARTER_MOVIES.find(m=>m.media_type===x.media_type&&m.original_language===x.original_language&&norm(m.title)===norm(x.title));
    if(!same)STARTER_MOVIES.push(x);
    else if(x.poster_path)same.poster_path=x.poster_path;
  });
}
// Take turns between languages so each popular row is a mix
function mix(type,count){
  const lists=Object.keys(LANGS).map(l=>STARTER_MOVIES.filter(x=>x.media_type===type&&x.original_language===l));
  const out=[];for(let i=0;out.length<count&&lists.some(l=>l[i]);i++)lists.forEach(l=>{if(l[i]&&out.length<count)out.push(l[i])});
  return out;
}
function show(){
  if(state.key)return;
  renderRow('trendingRow',mix('movie',70));
  renderRow('seriesRow',mix('tv',70));
  renderRow('animationRow',STARTER_MOVIES.filter(x=>x.genre_ids.includes(16)).slice(0,60));
}
(async()=>{
  const failed=[];
  $('movies').querySelector('h2').innerHTML='Popular <em>movies</em>';
  for(const type of ['movie','tv'])for(const code of Object.keys(LANGS)){
    if(state.key)break;
    status.textContent=`Loading ${LANGUAGES[code]} ${type==='tv'?'web series':'movies'}...`;
    try{merge(type==='movie'?await loadMovies(code):await load(code,type));show()}catch{failed.push(LANGUAGES[code]+(type==='tv'?' series':' movies'))}
  }
  const movies=STARTER_MOVIES.filter(x=>x.media_type==='movie').length;
  status.textContent=failed.length?`Could not load: ${failed.join(', ')}. Check your internet connection and refresh.`:`${movies} movies and ${STARTER_MOVIES.length-movies} series ready.`;
})();
})();
