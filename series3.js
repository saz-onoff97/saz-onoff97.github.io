//v3-timeline-percent-fix
(function(){'use strict';if(window.series_progress_plugin)return;window.series_progress_plugin=true;
var KEY='series_progress_v2';
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}');}catch(e){return{};}}
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
var current=null;
var recCache={};
try{var CM=Lampa.Maker.map('Card');var oo=CM.Card.onVisible;CM.Card.onVisible=function(){oo.apply(this,arguments);try{window.__sdata=window.__sdata||{};var d=this.data||this.card_data||{};var tt=d.title||d.name||'';if(tt)window.__sdata[tt]=d;}catch(e){}};}catch(e){}
document.addEventListener('click',function(ev){var c=ev.target.closest&&ev.target.closest('.card');if(c){var tt=c.querySelector('.card__title');if(tt)current={title:tt.textContent.trim()};}},true);
try{Lampa.Listener.follow('full',function(e){if(e.type==='complite'&&e.data&&e.data.movie){current=e.data.movie;var n=0;var iv=setInterval(function(){fullBadge(e);if(++n>=5)clearInterval(iv);},600);}});}catch(e){}
function timelineRec(data){try{var fv=JSON.parse(localStorage.getItem('file_view')||'{}');var best2=null;for(var h in fv){var r=fv[h];if(r&&r.card===('tv_'+data.id)&&r.season&&r.episode&&(!best2||(r.updated||0)>(best2.updated||0)))best2={s:r.season,e:r.episode,updated:r.updated||0};}if(best2)return best2;}catch(e){}
 if(!data||!data.original_name||!window.Lampa||!Lampa.Timeline||!Lampa.Timeline.watchedEpisode)return null;
 var cacheKey=(data.id||data.original_name)+'|'+data.original_name;
 var cached=recCache[cacheKey];
 if(cached&&Date.now()-cached.t<10000)return cached.rec;
 var best=null;
 var maxSeason=data.number_of_seasons||12;
 try{
  for(var se=1;se<=maxSeason;se++){
   for(var ep=1;ep<=60;ep++){
    // watchedEpisode(card, season, episode, return_time):
    // without return_time it returns a percent NUMBER, with true an object.
    var v=Lampa.Timeline.watchedEpisode(data,se,ep,true);
    var percent=(typeof v==='number')?v:(v&&v.percent)||0;
    var time=(v&&typeof v==='object'&&v.time)||0;
    var updated=(v&&typeof v==='object'&&v.updated)||0;
    if(percent>0||time>0){
     if(!best||updated>best.updated||(updated===best.updated&&(se>best.s||(se===best.s&&ep>best.e)))){
      best={s:se,e:ep,updated:updated};
     }
    }
   }
  }
 }catch(e){}
 recCache[cacheKey]={t:Date.now(),rec:best};
 return best;
}
function recFor(title,data){
 var d=load();var saved=d[title]||null;var fromTimeline=timelineRec(data);if(saved)return saved;return fromTimeline;
}
function isTv(card,data){
 if(data&&(data.original_name||data.number_of_seasons||data.first_air_date||data.type==='tv'))return true;
 if(card&&card.classList&&card.classList.contains('card--tv'))return true;
 var typeEl=card&&card.querySelector&&card.querySelector('.card__type');
 if(typeEl&&/TV/i.test(typeEl.textContent||''))return true;
 // No data yet: allow a saved parser record, it was only saved for a series screen.
 return !data;
}
function badge(card){
 var t=card.querySelector('.card__title');if(!t)return;var title=t.textContent.trim();
 var data=card.card_data||(window.__sdata&&window.__sdata[title])||null;
 var v=card.querySelector('.card__view')||card;var old=v.querySelector('.series-progress');
 if(!isTv(card,data)){if(old)old.remove();return;}
 var rec=recFor(title,data);
 if(!rec){if(old)old.remove();return;}
 var tot='';if(data&&data.seasons){var sn=data.seasons.filter(function(x){return x.season_number===rec.s;})[0];if(sn&&sn.episode_count)tot=' из '+sn.episode_count;}var txt=rec.s+' сезон '+rec.e+tot+' серия';
 if(old&&old.textContent===txt)return;if(old)old.remove();
 var el=document.createElement('div');el.className='series-progress';el.textContent=txt;
 el.style.cssText='position:absolute;top:.45em;left:.45em;z-index:7;background:rgba(0,0,0,.8);color:#fff;font-weight:700;font-size:.85em;padding:.2em .55em;border-radius:.35em';
 if(getComputedStyle(v).position==='static')v.style.position='relative';v.appendChild(el);
}
function fullBadge(e){
 try{var m=e.data.movie,title=m.title||m.name||'';var rec=recFor(title,m);if(!rec)return;
 var render=e.object.activity.render();var line=render.find('.full-start-new__rate-line,.full-start__rate-line').first();
 if(!line.length)return;
 var tot='';if(m.seasons){var sn=m.seasons.filter(function(x){return x.season_number===rec.s;})[0];if(sn&&sn.episode_count)tot=' из '+sn.episode_count;}var txt=rec.s+' сезон '+rec.e+tot+' серия';
 var existing=line.find('.series-progress-full');
 if(existing.length){existing.text(txt);return;}
 var el=document.createElement('div');el.className='series-progress-full';el.textContent=txt;
 el.style.cssText='display:inline-flex;align-items:center;background:rgba(255,255,255,.15);color:#fff;border-radius:.5em;padding:.25em .6em;font-weight:800;margin-left:.5em';
 line.append(el);}catch(err){}
}
function parserScan(){
 try{var m=document.body.innerText.match(/Torrent\s*[•·]\s*Сезон\s*(\d+)\s*[•·]\s*Серия\s*(\d+)/);
 if(!m)return;
 var act=null;try{act=Lampa.Activity.active();}catch(e){}
 var cur=(act&&(act.card||act.movie||act.object))||current;if(!cur||!(cur.title||cur.name)){var tm=document.body.innerText.match(/Серия\s*\d+\s*\n([^\n(]+)/);if(tm)cur={title:tm[1].trim()};}
 if(cur){var title=cur.title||cur.name||'';if(title){var d=load();var prev=d[title];if(!prev||prev.s!==+m[1]||prev.e!==+m[2]){d[title]={s:+m[1],e:+m[2],t:Date.now()};save(d);recCache={};}}}}catch(e){}
}
function scan(){parserScan();try{var a=Lampa.Activity.active();if(a&&a.component==='full'&&a.card){var line=document.querySelector('.full-start-new__rate-line,.full-start__rate-line');var rec=recFor(a.card.title||a.card.name||'',a.card);if(line&&rec){var el=line.querySelector('.series-progress-full');if(el)var tot='';if(a.card.seasons){var sn=a.card.seasons.filter(function(x){return x.season_number===rec.s;})[0];if(sn&&sn.episode_count)tot=' из '+sn.episode_count;}el.textContent=rec.s+' сезон '+rec.e+tot+' серия';}}}catch(e){}document.querySelectorAll('.card').forEach(function(c){var r=c.getBoundingClientRect();if(r.bottom>-200&&r.top<window.innerHeight+200)badge(c);});}
setInterval(scan,1500);scan();
})();
