(function(){if(window.filter_plugin)return;window.filter_plugin=true;
function bad(it){if(!it||typeof it!=='object')return false;var title=it.title||it.name||'';if(!title)return false;if(/[\u0900-\uFFFF]/.test(title)&&!/[А-Яа-яЁё]/.test(title))return true;if(it.original_language&&['ru','en'].indexOf(it.original_language)<0&&!/[А-Яа-яЁё]/.test(title))return true;return false;}
var _parse=JSON.parse;JSON.parse=function(text){var d=_parse.apply(this,arguments);try{if(d&&Array.isArray(d.results))d.results=d.results.filter(function(it){return !bad(it);});}catch(e){}return d;};
function start(){function scan(){document.querySelectorAll('.card').forEach(function(card){var t=card.querySelector('.card__title');if(!t)return;var title=t.textContent.trim();var hide=/[\u0900-\uFFFF]/.test(title)&&!/[А-Яа-яЁё]/.test(title);card.style.display=hide?'none':'';});}setInterval(scan,1500);scan();}
if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});})();
