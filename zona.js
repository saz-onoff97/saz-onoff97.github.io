//v5-watchdog-guard
(function(){'use strict';if(window.zona_plugin)return;window.zona_plugin=true;
function parseZona(html){var out=[],re=/results-item-title"[^>]*>(.*?)<\/div>[\s\S]*?<span>([\d.]+)<\/span>[\s\S]*?results-item-year">(\d+)/g,m;
while((m=re.exec(html))!==null){var t=m[1].replace(/<[^>]+>/g,'').trim();out.push([t,parseFloat(m[2]),parseInt(m[3],10),'',0]);}return out;}
function fetchPage(page,cb){var year=new Date().getFullYear();
var url='https://w140.zona.plus/movies/filter/year-'+year+(page>1?'?page='+page:'');
var tries=['https://yt-proxy.downface1.workers.dev/zona?page='+page+'&year='+year,
'https://cors.eu.org/'+url,
'https://api.codetabs.com/v1/proxy?quest='+url,
'https://api.allorigins.win/raw?url='+encodeURIComponent(url)];
(function next(i){if(i>=tries.length)return cb(null);var r=new Lampa.Reguest();r.timeout(15000);
r.silent(tries[i],function(d){var html=typeof d==='string'?d:'';var items=parseZona(html);if(items.length>10||(page>1&&items.length>0))cb(items);else next(i+1);},function(){next(i+1);},false,{dataType:'text'});})(0);}
function loadLive(page,cb,attempt){var ck='zona_live2_'+page;try{var c=JSON.parse(localStorage.getItem(ck)||'null');if(c&&Date.now()-c.t<10800000)return cb(c.v);}catch(e){}
fetchPage(page,function(items){if(items){try{localStorage.setItem(ck,JSON.stringify({v:items,t:Date.now()}));}catch(e){}cb(items);}
else if(!attempt){setTimeout(function(){loadLive(page,cb,1);},3000);}
else{try{var c=JSON.parse(localStorage.getItem(ck)||'null');if(c&&c.v&&c.v.length)return cb(c.v);}catch(e){}cb(null);}});}
function load(page,cb){loadLive(page,function(LIST){if(!LIST||!LIST.length)return cb([]);
var sig=LIST.map(function(z){return z[0];}).join('|');var ck='zona_cards2_'+page;
try{var c=JSON.parse(localStorage.getItem(ck)||'null');if(c&&c.sig===sig&&Date.now()-c.t<10800000)return cb(c.v);}catch(e){}
var out=new Array(LIST.length),left=LIST.length;
LIST.forEach(function(z,i){var r=new Lampa.Reguest();r.timeout(10000);
var url='https://api.themoviedb.org/3/search/movie?api_key='+Lampa.TMDB.key()+'&language=ru-RU&query='+encodeURIComponent(z[0])+'&year='+z[2];
function done(){if(--left===0){var res=out.filter(Boolean);try{localStorage.setItem(ck,JSON.stringify({v:res,sig:sig,t:Date.now()}));}catch(e){}cb(res);}}
r.silent(url,function(d){var it=(d.results||[])[0];if(it){it.title=z[0];if(it.original_language==='ru'&&window.zona_ru)window.zona_ru(z[0]);it.vote_average=z[1];it.kp_rating=z[1];it.zona_quality=z[3]||'';out[i]=it;}done();},done);});});}
function focusFirst(activity){var tries=0;(function go(){tries++;try{var act=Lampa.Activity.active();if(act&&act.component&&act.component!=='zona2026')return;}catch(e){}
try{var render=activity&&activity.render?activity.render():$(document);
var cards=render.find('.card.selector:visible,.card:visible').filter(function(){return this.offsetParent!==null;});
if(cards.length&&!render.find('.card.focus:visible').length){render.find('.selector.focus').removeClass('focus');cards.eq(0).addClass('focus');Lampa.Controller.toggle('content');return;}
if(!cards.length&&tries<20)setTimeout(go,500);}catch(e){if(tries<20)setTimeout(go,500);}})();}
function comp(object){var c=new Lampa.InteractionCategory(object);
c.create=function(){var _t=this;this.activity.loader(true);load(object.page||1,function(items){_t.build({results:items,total_pages:14,total_results:1000});window.__zona_built=Date.now();window.__zona_empty=0;try{_t.activity.loader(false);}catch(e){}focusFirst(_t.activity);});};
c.nextPageReuest=function(object,resolve,reject){load(object.page,function(items){resolve({results:items,total_pages:14,total_results:1000});});};
return c;}
function start(){Lampa.Component.add('zona2026',comp);
var li=$('<li class="menu__item selector"><div class="menu__ico">Z</div><div class="menu__text">Зона</div></li>');
li.on('hover:enter',function(){Lampa.Activity.push({title:'Популярные фильмы '+new Date().getFullYear(),component:'zona2026',page:1});});
$('.menu .menu__list').eq(0).append(li);
setInterval(function(){try{var a=Lampa.Activity.active();if(a&&a.component==='zona2026'&&window.__zona_built&&Date.now()-window.__zona_built>10000){var cards=$('.card:visible').filter(function(){return this.offsetParent!==null;});if(!cards.length){window.__zona_empty=(window.__zona_empty||0)+1;if(window.__zona_empty>=2&&!window.__zona_fixing){window.__zona_fixing=true;window.__zona_built=0;window.__zona_empty=0;Lampa.Activity.replace({title:'Популярные фильмы '+new Date().getFullYear(),component:'zona2026',page:1});setTimeout(function(){window.__zona_fixing=false;},8000);}}else window.__zona_empty=0;}}catch(e){}},3000);
setTimeout(function(){Lampa.Activity.replace({title:'Популярные фильмы '+new Date().getFullYear(),component:'zona2026',page:1});},800);}
if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});})();
