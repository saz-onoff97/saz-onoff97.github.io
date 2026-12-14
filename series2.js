(function(){'use strict';if(window.series_progress_plugin)return;window.series_progress_plugin=true;
var KEY='series_progress_v2';
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}');}catch(e){return{};}}
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
var current=null;
try{var CM=Lampa.Maker.map('Card');var oo=CM.Card.onVisible;CM.Card.onVisible=function(){oo.apply(this,arguments);try{window.__sdata=window.__sdata||{};var d=this.data||this.card_data||{};var tt=d.title||d.name||'';if(tt)window.__sdata[tt]=d;}catch(e){}};}catch(e){}
document.addEventListener('click',function(ev){var c=ev.target.closest&&ev.target.closest('.card');if(c){var tt=c.querySelector('.card__title');if(tt)current={title:tt.textContent.trim()};}},true);
try{Lampa.Listener.follow('full',function(e){if(e.type==='complite'&&e.data&&e.data.movie){current=e.data.movie;setTimeout(function(){fullBadge(e);},600);}});}catch(e){}
function recFor(title,data){
 var d=load();var rec=d[title]||null;
 try{if(data&&window.Lampa&&Lampa.Timeline&&Lampa.Timeline.watchedEpisode){var best=null;for(var se=1;se<=15;se++)for(var ep=1;ep<=80;ep++){var v=Lampa.Timeline.watchedEpisode(data,se,ep);if(v&&(v.percent>0||v.time>0))best={s:se,e:ep};}if(best)rec=best;}}catch(e){}
 return rec;
}
function badge(card){
 var t=card.querySelector('.card__title');if(!t)return;var title=t.textContent.trim();
 var data=card.card_data||(window.__sdata&&window.__sdata[title])||null;
 var rec=recFor(title,data);
 var v=card.querySelector('.card__view')||card;var old=v.querySelector('.series-progress');
 if(!rec){if(old)old.remove();return;}
 var txt=rec.s+' сезон '+rec.e+' серия';
 if(old&&old.textContent===txt)return;if(old)old.remove();
 var el=document.createElement('div');el.className='series-progress';el.textContent=txt;
 el.style.cssText='position:absolute;top:.45em;left:.45em;z-index:7;background:rgba(0,0,0,.8);color:#fff;font-weight:700;font-size:.85em;padding:.2em .55em;border-radius:.35em';
 if(getComputedStyle(v).position==='static')v.style.position='relative';v.appendChild(el);
}
function fullBadge(e){
 try{var m=e.data.movie,title=m.title||m.name||'';var rec=recFor(title,m);if(!rec)return;
 var render=e.object.activity.render();var line=render.find('.full-start-new__rate-line,.full-start__rate-line').first();
 if(!line.length||line.find('.series-progress-full').length)return;
 var el=document.createElement('div');el.className='series-progress-full';el.textContent=rec.s+' сезон '+rec.e+' серия';
 el.style.cssText='display:inline-flex;align-items:center;background:rgba(255,255,255,.15);color:#fff;border-radius:.5em;padding:.25em .6em;font-weight:800;margin-left:.5em';
 line.append(el);}catch(err){}
}
function parserScan(){try{if(window.Lampa&&Lampa.Noty&&!window.__sdbg){window.__sdbg=1;setTimeout(function(){Lampa.Noty.show('Серии: '+(current?current.title||current.name:'нет сериала')+' | '+(document.body.innerText.match(/Torrent\s*[•·]\s*Сезон\s*\d+\s*[•·]\s*Серия\s*\d+/)||['нет строки'])[0]);},3000);}}catch(e){}
 try{var m=document.body.innerText.match(/Torrent\s*[•·]\s*Сезон\s*(\d+)\s*[•·]\s*Серия\s*(\d+)/);
 if(m&&current){var title=current.title||current.name||'';if(title){var d=load();d[title]={s:+m[1],e:+m[2],t:Date.now()};save(d);}}}catch(e){}
}
function scan(){parserScan();document.querySelectorAll('.card').forEach(function(c){var r=c.getBoundingClientRect();if(r.bottom>-200&&r.top<window.innerHeight+200)badge(c);});}
setInterval(scan,1200);scan();
})();
