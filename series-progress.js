(function(){'use strict';if(window.series_progress_plugin)return;window.series_progress_plugin=true;
var KEY='series_progress_v1';
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}');}catch(e){return{};}}
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
function parse(t){t=String(t||'');var m=t.match(/[Ss](\d{1,2})[ ._-]*[Ee](\d{1,3})/)||t.match(/(\d{1,2})\s*сезон[^\d]*(\d{1,3})\s*сери/i)||t.match(/сезон\s*(\d{1,2})[^\d]*серия\s*(\d{1,3})/i);return m?{s:+m[1],e:+m[2]}:null;}
var lastCard=null;
function hook(){try{if(window.Lampa&&Lampa.Player&&Lampa.Player.listener)Lampa.Player.listener.follow('start',function(e){var p=parse(JSON.stringify(e||''));var mv=lastCard||{};var id=mv.id||mv.name||mv.title;if(p&&id){var d=load();d[id]={s:p.s,e:p.e,title:mv.name||mv.title||'',t:Date.now()};save(d);}});}catch(e){}
 if(window.Lampa&&Lampa.Listener&&Lampa.Listener.follow){Lampa.Listener.follow('full',function(e){if(e.type==='complite'&&e.data&&e.data.movie)lastCard=e.data.movie;});}
 if(window.Lampa&&Lampa.Player&&Lampa.Player.play&&!Lampa.Player.__sp){Lampa.Player.__sp=1;var orig=Lampa.Player.play;Lampa.Player.play=function(a){try{var p=parse(a&&(a.title||a.name||a.url||''))||parse(JSON.stringify(a&&a.playlist||''));var mv=lastCard||{};var id=mv.id||mv.name||mv.title;if(p&&id){var d=load();d[id]={s:p.s,e:p.e,title:mv.name||mv.title||'',t:Date.now()};save(d);}}catch(e){}return orig.apply(this,arguments);};}
}
function badge(card){var t=card.querySelector('.card__title');if(!t)return;var title=t.textContent.trim();var d=load();var rec=null;Object.keys(d).forEach(function(k){if(d[k].title===title)rec=d[k];});if(card.card_data&&d[card.card_data.id])rec=d[card.card_data.id];var v=card.querySelector('.card__view')||card;var old=v.querySelector('.series-progress');if(!rec){if(old)old.remove();return;}var txt=rec.s+' сезон '+rec.e+' серия';if(old&&old.textContent===txt)return;if(old)old.remove();var el=document.createElement('div');el.className='series-progress';el.textContent=txt;el.style.cssText='position:absolute;top:.45em;left:.45em;z-index:7;background:rgba(0,0,0,.75);color:#fff;font-weight:700;font-size:.85em;padding:.2em .55em;border-radius:.35em';if(getComputedStyle(v).position==='static')v.style.position='relative';v.appendChild(el);}
function scan(){document.querySelectorAll('.card').forEach(badge);}
setInterval(function(){hook();scan();},1500);hook();scan();
})();
