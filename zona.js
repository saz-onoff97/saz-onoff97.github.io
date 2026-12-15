//v9-zona-home-source
// Главная на выбор пользователя: в Настройки → Остальное →
// «Основной источник» рядом с TMDB есть Zona. Выбрана Zona —
// главная подменяется каталогом «Популярные фильмы», выбран
// TMDB — обычная главная. Выбор хранится в source и переживает
// перезапуск (на нашем сервере синхронизируется с профилем).
// Отдельного пункта Zona в боковом меню больше нет.
// Первый запуск после обновления сохраняет прежнее поведение
// (главная Zona), дальше решает только пользователь.
// На нашем сервере без авторизации профиля плагин не запускается:
// гость стартует с обычной главной. На других хостах работает
// как раньше.
(function(){'use strict';if(window.zona_plugin)return;
try{if(location.hostname==='lampa97.mooo.com'&&!/^[0-9a-f]{32}$/.test(localStorage.getItem('profile_token')||''))return;}catch(e){}
window.zona_plugin=true;
function parseZona(html){var tp=html.match(/js-pageInfo[^>]*data-total="(\d+)"/);if(tp)window.__zona_total=parseInt(tp[1],10);var out=[],re=/results-item-title"[^>]*>(.*?)<\/div>[\s\S]*?<span>([\d.]+)<\/span>[\s\S]*?results-item-year">(\d+)/g,m;
while((m=re.exec(html))!==null){var t=m[1].replace(/<[^>]+>/g,'').trim();out.push([t,parseFloat(m[2]),parseInt(m[3],10),'',0]);}return out;}
function fetchPage(page,cb){
var url='https://w140.zona.plus/movies'+(page>1?'?page='+page:'');
var bust=Math.floor(Date.now()/600000);var tries=['https://lampa97.mooo.com/zona-live?page='+page+'&t='+bust,
'https://cors.eu.org/'+url,
'https://api.codetabs.com/v1/proxy?quest='+url,
'https://api.allorigins.win/raw?url='+encodeURIComponent(url)];
(function next(i){if(i>=tries.length)return cb(null);var r=new Lampa.Reguest();r.timeout(15000);
r.silent(tries[i],function(d){var html=typeof d==='string'?d:'';var items=parseZona(html);if(items.length>10||(page>1&&items.length>0))cb(items);else next(i+1);},function(){next(i+1);},false,{dataType:'text'});})(0);}
function loadLive(page,cb,attempt){var ck='zona_live4_'+page;try{var c=JSON.parse(localStorage.getItem(ck)||'null');if(c&&Date.now()-c.t<600000)return cb(c.v);}catch(e){}
fetchPage(page,function(items){if(items){try{localStorage.setItem(ck,JSON.stringify({v:items,t:Date.now()}));}catch(e){}cb(items);}
else if(!attempt){setTimeout(function(){loadLive(page,cb,1);},3000);}
else{try{var c=JSON.parse(localStorage.getItem(ck)||'null');if(c&&c.v&&c.v.length)return cb(c.v);}catch(e){}cb(null);}});}
function load(page,cb){loadLive(page,function(LIST){if(!LIST||!LIST.length)return cb([]);
var sig=LIST.map(function(z){return z[0]+':'+z[1]+':'+z[2];}).join('|');var ck='zona_cards4_'+page;
try{var c=JSON.parse(localStorage.getItem(ck)||'null');if(c&&c.sig===sig&&Date.now()-c.t<600000)return cb(c.v);}catch(e){}
var out=new Array(LIST.length),left=LIST.length;
LIST.forEach(function(z,i){var r=new Lampa.Reguest();r.timeout(10000);
var url='https://api.themoviedb.org/3/search/movie?api_key='+Lampa.TMDB.key()+'&language=ru-RU&query='+encodeURIComponent(z[0])+'&year='+z[2];
function done(){if(--left===0){var res=out.filter(Boolean);try{localStorage.setItem(ck,JSON.stringify({v:res,sig:sig,t:Date.now()}));}catch(e){}cb(res);}}
function pick(d){var rs=(d&&d.results)||[];if(!rs.length)return null;var norm=function(x){return String(x||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').trim();};var zt=norm(z[0]),best=null,bs=-1;rs.forEach(function(it){var sc=0;if(norm(it.title)===zt||norm(it.original_title)===zt)sc+=10;else if(norm(it.title).indexOf(zt)>=0||zt.indexOf(norm(it.title))>=0)sc+=4;var y=parseInt(String(it.release_date||'').slice(0,4),10);if(y===z[2])sc+=5;else if(Math.abs(y-z[2])===1)sc+=1;if(it.poster_path)sc+=1;if(sc>bs){bs=sc;best=it;}});return best;}
function use(it){if(it){it.title=z[0];it.source='tmdb';if(it.original_language==='ru'&&window.zona_ru)window.zona_ru(z[0]);it.vote_average=z[1];it.kp_rating=z[1];it.zona_quality=z[3]||'';out[i]=it;}done();}
r.silent(url,function(d){var it=pick(d);if(it)return use(it);var r2=new Lampa.Reguest();r2.timeout(10000);r2.silent(url.replace('&year='+z[2],''),function(d2){use(pick(d2));},done);},done);});});}
function focusFirst(activity){var tries=0;(function go(){tries++;try{var act=Lampa.Activity.active();if(act&&act.component&&act.component!=='zona2026')return;}catch(e){}
try{var render=activity&&activity.render?activity.render():$(document);
var cards=render.find('.card.selector:visible,.card:visible').filter(function(){return this.offsetParent!==null;});
if(cards.length&&!render.find('.card.focus:visible').length){render.find('.selector.focus').removeClass('focus');cards.eq(0).addClass('focus');Lampa.Controller.toggle('content');return;}
if(!cards.length&&tries<20)setTimeout(go,500);}catch(e){if(tries<20)setTimeout(go,500);}})();}
function comp(object){var c=new Lampa.InteractionCategory(object);
c.create=function(){var _t=this;this.activity.loader(true);load(object.page||1,function(items){_t.build({results:items,total_pages:window.__zona_total||100,total_results:1000});window.__zona_built=Date.now();window.__zona_empty=0;try{_t.activity.loader(false);}catch(e){}focusFirst(_t.activity);});};
c.nextPageReuest=function(object,resolve,reject){load(object.page,function(items){resolve({results:items,total_pages:window.__zona_total||100,total_results:1000});});};
return c;}
function chosen(){try{return String(Lampa.Storage.field('source')||Lampa.Storage.get('source','tmdb')||'tmdb');}catch(e){return 'tmdb';}}
function zonaActivity(){return {url:'',title:'Популярные фильмы',component:'zona2026',source:'zona',page:1};}
function tmdbActivity(){return {url:'',title:'Главная - TMDB',component:'main',source:'tmdb',page:1};}
function migrateChoice(){
try{
if(localStorage.getItem('home_source_zona_v9'))return;
localStorage.setItem('home_source_zona_v9','1');
// До v9 главная всегда была Zona: первый запуск сохраняет это,
// дальше пользователь сам выбирает TMDB или Zona в настройках.
Lampa.Storage.set('source','zona');
}catch(e){}}
function registerSourceValues(){
try{
if(Lampa.Params&&Lampa.Params.values&&typeof Lampa.Params.values==='object'){
Lampa.Params.values.source={'tmdb':'TMDB','zona':'Zona'};
}
}catch(e){}}
function tmdbSource(){return Lampa.Api&&Lampa.Api.sources&&Lampa.Api.sources.tmdb;}
function delegate(method){
return function(params,oncomplete,onerror){
var src=tmdbSource();
if(!src||typeof src[method]!=='function'){if(onerror)onerror();return;}
var p={};for(var k in (params||{}))p[k]=params[k];p.source='tmdb';
return src[method](p,oncomplete,onerror);
};}
function registerApiSource(){
try{
if(!Lampa.Api||!Lampa.Api.sources||Lampa.Api.sources.zona)return;
Lampa.Api.sources.zona={
// Запасной путь, если главная открылась обычным компонентом main:
// одна строка «Популярные фильмы» из того же живого каталога Zona.
main:function(params,oncomplete,onerror){
var parts=[function(call){load(1,function(items){
call({title:'Популярные фильмы',results:items,total_pages:window.__zona_total||100,total_results:1000,source:'zona'});
});}];
if(Lampa.Api.partNext)return Lampa.Api.partNext(parts,1,oncomplete,onerror);
parts[0](oncomplete);return parts[0];
},
list:function(params,oncomplete,onerror){
load((params&&params.page)||1,function(items){
oncomplete({results:items,total_pages:window.__zona_total||100,total_results:1000,source:'zona'});
});
},
// Фильмы/сериалы/каталог/карточки при источнике Zona берём из TMDB:
// Zona задаёт только главную, карточки остаются обычными TMDB.
category:delegate('category'),
full:delegate('full'),
person:delegate('person'),
seasons:delegate('seasons'),
menu:delegate('menu'),
menuCategory:delegate('menuCategory'),
search:delegate('search'),
genres:delegate('genres'),
get:delegate('get'),
img:function(){var src=tmdbSource();return src&&src.img?src.img.apply(src,arguments):'';},
clear:function(){}
};
}catch(e){}}
function transformMain(object){
if(object&&object.component==='main'&&chosen()==='zona')return zonaActivity();
return object;
}
function guardMain(){
try{
if(!Lampa.Activity||Lampa.Activity.__zona_home_guard)return;
Lampa.Activity.__zona_home_guard=true;
['push','replace'].forEach(function(name){
var orig=Lampa.Activity[name];
if(typeof orig!=='function')return;
Lampa.Activity[name]=function(object){
var args=Array.prototype.slice.call(arguments);
args[0]=transformMain(object);
return orig.apply(this,args);
};
});
}catch(e){}}
function applyChoice(){
try{
var a=Lampa.Activity.active();
if(!a)return;
if(chosen()==='zona'&&a.component==='main')Lampa.Activity.replace(zonaActivity());
else if(chosen()==='tmdb'&&a.component==='zona2026')Lampa.Activity.replace(tmdbActivity());
}catch(e){}}
function removeSideItem(){
try{
$('.menu .menu__item').filter(function(){
return $(this).find('.menu__ico').text().trim()==='Z'&&
$(this).find('.menu__text').text().trim()==='Зона';
}).remove();
}catch(e){}}
function start(){Lampa.Component.add('zona2026',comp);
migrateChoice();
registerSourceValues();
registerApiSource();
guardMain();
removeSideItem();
try{
if(Lampa.Storage&&Lampa.Storage.listener&&Lampa.Storage.listener.follow){
Lampa.Storage.listener.follow('change',function(e){
if(e&&e.name==='source')setTimeout(applyChoice,50);
});
}
}catch(e){}
setInterval(function(){try{var a=Lampa.Activity.active();if(chosen()==='zona'&&a&&a.component==='zona2026'&&window.__zona_built&&Date.now()-window.__zona_built>10000){var cards=$('.card:visible').filter(function(){return this.offsetParent!==null;});if(!cards.length){window.__zona_empty=(window.__zona_empty||0)+1;if(window.__zona_empty>=2&&!window.__zona_fixing){window.__zona_fixing=true;window.__zona_built=0;window.__zona_empty=0;Lampa.Activity.replace(zonaActivity());setTimeout(function(){window.__zona_fixing=false;},8000);}}else window.__zona_empty=0;}}catch(e){}},3000);
setTimeout(applyChoice,800);}
if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});})();
