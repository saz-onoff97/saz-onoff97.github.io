export default{async fetch(req){const u=new URL(req.url);const cors={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'};
if(u.pathname==='/zona'){const page=Math.max(1,parseInt(u.searchParams.get('page')||'1',10)||1);const year=parseInt(u.searchParams.get('year')||'',10)||new Date().getFullYear();const target='https://w140.zona.plus/movies/filter/year-'+year+(page>1?'?page='+page:'');const r=await fetch(target,{headers:{'User-Agent':'Mozilla/5.0','Accept-Language':'ru'}});const t=await r.text();return new Response(t,{status:r.status,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'text/html; charset=utf-8','Cache-Control':'public, max-age=10800'}});}
if(u.pathname==='/jacred'){
const q=u.searchParams.get('q')||'';const r=await fetch('https://jacred.su/api/v1.0/torrents?search='+encodeURIComponent(q));const t=await r.text();return new Response(t,{status:r.status,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/json','Cache-Control':'public, max-age=86400'}});}
if(u.pathname==='/stream'){const id=u.searchParams.get('id')||'';const body=JSON.stringify({context:{client:{clientName:'ANDROID_VR',clientVersion:'1.60.19',hl:'ru',gl:'RU'}},videoId:id});const r=await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false',{method:'POST',headers:{'Content-Type':'application/json','User-Agent':'com.google.android.apps.youtube.vr.oculus/1.60.19'},body});const d=await r.json();const sd=d.streamingData||{};const formats=(sd.formats||[]).filter(f=>f.url);return new Response(JSON.stringify({status:d.playabilityStatus&&d.playabilityStatus.status,hls:sd.hlsManifestUrl||null,url:formats.length?formats[formats.length-1].url:null}),{headers:cors});}

if(u.pathname==='/online'){
 const kp=u.searchParams.get('kp')||'';const tmdb=u.searchParams.get('tmdb')||'';
 const out=[];
 try{
  const api='https://api.apbugall.org?token=8da1c9beda9545174264dc9f63a77d&'+(kp?'kp='+encodeURIComponent(kp):'tmdb='+encodeURIComponent(tmdb));
  const r=await fetch(api,{headers:{'User-Agent':'Mozilla/5.0'}});const d=await r.json();
  const ti=(d.data&&d.data.translation_iframe)||{};
  for(const k in ti){
   let url=ti[k].iframe,type='iframe';
   try{const rr=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0','Referer':'https://pb.wtf/'},signal:AbortSignal.timeout(6000)});
    if(rr.ok){const tt=await rr.text();const mm=tt.match(/https?:[^"'\s]+\.(?:m3u8|mp4)(?:\?[^"'\s]*)?/);
     if(mm){url=mm[0].replace(/\\\//g,'/');type='stream';}}
   }catch(e){}
   out.push({source:'Alloha',voice:ti[k].name,quality:ti[k].quality||'',url:url,type:type});
  }
  if(!out.length&&d.data&&d.data.iframe)out.push({source:'Alloha',voice:'',quality:d.data.quality||'',url:d.data.iframe,type:'iframe'});
 }catch(e){}
 const kpid=kp||'';
 if(kpid){
  const embeds=[['Collaps','https://api.zenithjs.ws/embed/kp/'+kpid],['Kodik','https://kodik.info/find-player?kinopoiskID='+kpid],['HDVB','https://hdvb.cc/embed/kp/'+kpid]];
  for(const [name,url] of embeds){
   try{const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0'},signal:AbortSignal.timeout(5000)});
    if(r.ok){const t=await r.text();
     const m=t.match(/https?:[^"'\s]+\.(?:m3u8|mp4)(?:\?[^"'\s]*)?/g);
     if(m){[...new Set(m)].slice(0,8).forEach(s=>out.push({source:name,voice:'',quality:(s.match(/(\d{3,4})p/)||[])[1]||'',url:s,type:'stream'}));}
     else out.push({source:name,voice:'',quality:'',url:url,type:'iframe'});
    }
   }catch(e){}
  }
 }
 return new Response(JSON.stringify({items:out}),{headers:cors});
}
if(u.pathname.startsWith('/lite/')||u.pathname==='/lifeevents'){const lr=await liteHandler(u);if(lr)return lr;}
const q=u.searchParams.get('q')||'';const r=await fetch('https://www.youtube.com/results?search_query='+encodeURIComponent(q)+'&hl=ru&gl=RU',{headers:{'User-Agent':'Mozilla/5.0'}});const t=await r.text();const out=[];const seen={};const re=/"videoId":"([\w-]{11})".*?"title":\{"runs":\[\{"text":"([^"]+)"/g;let m;while((m=re.exec(t))&&out.length<10){if(seen[m[1]])continue;seen[m[1]]=1;out.push({videoId:m[1],title:m[2]});}return new Response(JSON.stringify(out),{headers:cors});}}
// ===== Online v2.0: протокол Lampac, все источники cinema.js =====
const BALANSERS=[
 ['alloha','Alloha'],['collaps','Collaps'],['kodik','Kodik'],['kinobase','Kinobase'],
 ['cdnvideohub','CDNVideoHUB'],['veoveo','VeoVeo'],['kinogo','Kinogo'],['uakino','UaKino'],
 ['filmix','Filmix'],['vkmovie','VK Видео'],['zetflixdb','ZetflixDB'],['hdvb','HDVB'],
 ['rutubemovie','Rutube'],['vidsrc','VidSrc ENG'],['vidlink','VidLink ENG'],['videasy','Videasy ENG'],
 ['movpi','MovPI ENG'],['rezka','Rezka'],['fxapi','FXAPI'],['mirage','Mirage'],['phantom','Phantom'],
 ['vibix','Vibix'],['fancdn','FanCDN'],['spectre','Spectre'],['pizdatoehd','PizdatoeHD'],
 ['geosaitebi','Geosaitebi'],['uafilm','UaFilm'],['eneyida','Eneyida'],['anilibria','AniLibria'],
 ['animevost','AnimeVOST'],['kinopub','KinoPub'],['vokino','VoKino'],['kinoflix','KinoFlix'],
 ['smashystream','SmashyStream'],['hydraflix','HydraFlix'],['asiage','AsiaGe'],['mikai','Mikai'],
 ['animebesst','AnimeBesst'],['animego','AnimeGo'],['kinoukr','KinoUkr'],['kinotochka','KinoTochka'],
 ['dreamerscast','DreamersCast'],['iptvonline','IPTVOnline'],['getstv','GetsTV'],['animelib','AnimeLib'],
 ['videoseed','VideoSeed'],['aladin','Aladin']
];
const UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36','Accept-Language':'ru,en;q=0.8'};
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const dj=o=>esc(JSON.stringify(o));
async function fetchT(url,ms,opt){try{const r=await fetch(url,Object.assign({headers:UA,signal:AbortSignal.timeout(ms||6000),redirect:'follow'},opt||{}));return r;}catch(e){return null;}}
function streamsFrom(html){
  const out=[];const re=/https?:[^"'\s<>\\]+\.(?:m3u8|mp4)(?:\?[^"'\s<>\\]*)?/g;let m;
  const clean=String(html||'').replace(/\\\//g,'/');
  while((m=re.exec(clean))&&out.length<12){if(!out.includes(m[0]))out.push(m[0]);}
  return out;
}
function qualityOf(s){const m=String(s).match(/(2160|1440|1080|720|480|360)p/);return m?m[1]+'p':'';}
// URL embed-страницы источника по параметрам фильма; null = нет публичного embed-паттерна
function embedUrl(name,p){
  const kp=p.kinopoisk_id,tmdb=p.tmdb_id||p.id,imdb=p.imdb_id,title=encodeURIComponent(p.title||'');
  const serial=p.serial==='1';
  switch(name){
    case 'collaps': return kp?'https://api.zenithjs.ws/embed/kp/'+kp:null;
    case 'kodik': return kp?'https://kodik.info/find-player?kinopoiskID='+kp:null;
    case 'hdvb': return kp?'https://hdvb.cc/embed/kp/'+kp:null;
    case 'vidsrc': return tmdb?'https://vidsrc.to/embed/'+(serial?'tv':'movie')+'/'+tmdb:null;
    case 'vidlink': return tmdb?'https://vidlink.pro/'+(serial?'tv':'movie')+'/'+tmdb:null;
    case 'videasy': return tmdb?'https://player.videasy.net/'+(serial?'tv':'movie')+'/'+tmdb:null;
    case 'smashystream': return tmdb?'https://embed.smashystream.com/playere.php?tmdb='+tmdb:null;
    case 'kinogo': return 'https://kinogo.biz/index.php?do=search&subaction=search&story='+title;
    case 'rezka': return 'https://rezka.ag/search/?do=search&subaction=search&q='+title;
    case 'filmix': return 'https://filmix.ac/search/'+title;
    case 'kinobase': return 'https://kinobase.org/search?q='+title;
    case 'uakino': return 'https://uakino.club/index.php?do=search&subaction=search&story='+title;
    case 'uafilm': return 'https://uafilm.tv/index.php?do=search&subaction=search&story='+title;
    case 'eneyida': return 'https://eneyida.tv/index.php?do=search&subaction=search&story='+title;
    case 'vokino': return 'https://vokino.tv/search/'+title;
    case 'animevost': return 'https://animevost.org/index.php?do=search&subaction=search&story='+title;
    case 'rutubemovie': return 'https://rutube.ru/search/?query='+title;
    case 'vkmovie': return 'https://vk.com/video?q='+title;
    case 'zetflixdb': return kp?'https://zetflix.online/embed/kp/'+kp:null;
    case 'cdnvideohub': return kp?'https://cdnvideohub.com/embed/kp/'+kp:null;
    case 'veoveo': return kp?'https://veoveo.ru/embed/kp/'+kp:null;
    case 'vibix': return kp?'https://vibix.org/embed/kp/'+kp:null;
    case 'fancdn': return kp?'https://fancdn.xyz/embed/kp/'+kp:null;
    case 'videoseed': return kp?'https://videoseed.ru/embed/kp/'+kp:null;
    default: return null;
  }
}
async function allohaData(p){
  const q=p.kinopoisk_id?'kp='+encodeURIComponent(p.kinopoisk_id):'tmdb='+encodeURIComponent(p.tmdb_id||p.id||'');
  const r=await fetchT('https://api.apbugall.org?token='+'8da1c9beda9545174264dc9f63a77d'+'&'+q,8000);
  if(!r||!r.ok)return null;
  try{const d=await r.json();return d&&d.data?d.data:null;}catch(e){return null;}
}
// Проверка источника: возвращает {name,quality,items:[{voice,url,quality}]} или null
async function probe(name,p){
  if(name==='alloha'){
    const d=await allohaData(p);if(!d)return null;
    const ti=d.translation_iframe||{};const items=[];
    for(const k in ti)items.push({voice:ti[k].name,url:ti[k].iframe,quality:ti[k].quality||d.quality||''});
    if(!items.length&&d.iframe)items.push({voice:'',url:d.iframe,quality:d.quality||''});
    return items.length?{quality:d.quality||'',items}:null;
  }
  const url=embedUrl(name,p);if(!url)return null;
  const r=await fetchT(url,6000);if(!r||!r.ok)return null;
  const t=await r.text();
  if(/just a moment|attention required|checking your browser/i.test(t))return null;
  const ss=streamsFrom(t);
  if(ss.length)return{quality:qualityOf(ss[0]),items:ss.map(s=>({voice:'',url:s,quality:qualityOf(s),direct:true}))};
  // embed-страница живёт, но прямая ссылка добывается только в call (JS-плеер)
  if(/<video|player|iframe/i.test(t)&&t.length>3000)return{quality:'',items:[{voice:'',url:url,quality:'',embed:true}]};
  return null;
}
function paramsOf(u){const p={};for(const[k,v]of u.searchParams)p[k]=v;return p;}
async function liteHandler(u){
  const path=u.pathname;const p=paramsOf(u);
  const json=(o)=>new Response(JSON.stringify(o),{headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/json'}});
  const html=(s)=>new Response(s,{headers:{'Access-Control-Allow-Origin':'*','Content-Type':'text/html; charset=utf-8'}});
  if(path==='/lite/withsearch')return json(BALANSERS.map(b=>b[0]));
  if(path==='/lite/events'||path==='/lifeevents'){
    const results=await Promise.all(BALANSERS.map(async([name,label])=>{
      const pr=await probe(name,p).catch(()=>null);
      return pr?{name:label+(pr.quality?' - '+pr.quality:''),balanser:name,url:'/lite/'+name,show:true}:null;
    }));
    const online=results.filter(Boolean);
    if(path==='/lifeevents')return json({online,pending:[],ready:true});
    return json(online);
  }
  const m=path.match(/^\/lite\/([a-z0-9]+)(\/call)?$/);
  if(m){
    const name=m[1];
    if(m[2]){ // call: добыть прямую ссылку
      const embed=u.searchParams.get('embed')||'';
      if(embed){
        let queue=[embed];const seen=new Set();
        for(let depth=0;depth<3&&queue.length;depth++){
          const next=[];
          for(const page of queue.slice(0,4)){
            if(seen.has(page))continue;seen.add(page);
            const r=await fetchT(page,8000,{headers:Object.assign({},UA,{'Referer':'https://pb.wtf/'})});
            if(!r||!r.ok)continue;
            const t=await r.text();const ss=streamsFrom(t);
            if(ss.length){const quality={};ss.forEach(s=>{const q=qualityOf(s);if(q)quality[q]=s;});
              return json({url:ss[0],quality});}
            const im=t.match(/<iframe[^>]+src=["']([^"']+)["']/gi)||[];
            im.forEach(tag=>{const mm=tag.match(/src=["']([^"']+)["']/i);if(mm)try{next.push(new URL(mm[1],page).href);}catch(e){}});
          }
          queue=next;
        }
      }
      return json({});
    }
    const pr=await probe(name,p).catch(()=>null);
    if(!pr)return html('');
    let out='';
    const voices=pr.items.filter(i=>i.voice);
    if(voices.length>1){
      // кнопки озвучек: каждая ведёт на тот же балансер с voice=
      const sel=u.searchParams.get('voice')||'';
      out+=voices.map(i=>'<div class="videos__button" data-json="'+dj({method:'link',url:'/lite/'+name+'?voice='+encodeURIComponent(i.voice),voice_name:i.voice})+'">'+esc(i.voice)+'</div>').join('');
      const cur=voices.find(i=>i.voice===sel)||voices[0];
      out+='<div class="videos__item" data-json="'+dj({method:'call',url:'/lite/'+name+'/call?embed='+encodeURIComponent(cur.url),voice_name:cur.voice,quality:cur.quality?{[cur.quality]:''}:undefined})+'">'+esc(p.title||'Фильм')+'</div>';
      return html(out);
    }
    out+=pr.items.map(i=>{
      const data=i.direct?{method:'play',url:i.url,quality:i.quality?{[i.quality]:i.url}:undefined}
                         :{method:'call',url:'/lite/'+name+'/call?embed='+encodeURIComponent(i.url)};
      return '<div class="videos__item" data-json="'+dj(data)+'">'+esc(i.quality||p.title||'Фильм')+'</div>';
    }).join('');
    return html(out);
  }
  return null;
}
