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
const q=u.searchParams.get('q')||'';const r=await fetch('https://www.youtube.com/results?search_query='+encodeURIComponent(q)+'&hl=ru&gl=RU',{headers:{'User-Agent':'Mozilla/5.0'}});const t=await r.text();const out=[];const seen={};const re=/"videoId":"([\w-]{11})".*?"title":\{"runs":\[\{"text":"([^"]+)"/g;let m;while((m=re.exec(t))&&out.length<10){if(seen[m[1]])continue;seen[m[1]]=1;out.push({videoId:m[1],title:m[2]});}return new Response(JSON.stringify(out),{headers:cors});}}
