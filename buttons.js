(function(){if(window.buttons_plugin)return;window.buttons_plugin=true;
function style(el,kind,label){el.classList.add('btn-'+kind);el.style.cssText+=';width:auto!important;min-width:11em;padding:.7em 1.4em!important;border-radius:5em!important;transition:transform .18s ease,box-shadow .18s ease,background .18s ease!important;color:#fff!important;display:inline-flex!important;align-items:center;gap:.5em;justify-content:center';
el.style.background='rgba(255,255,255,.12)';el.style.backdropFilter='blur(6px)';
el.querySelectorAll('.btn-label').forEach(function(x){x.remove();});if(true){var s=document.createElement('span');s.className='btn-label';s.style.cssText='display:inline-flex!important;align-items:center;gap:.4em;font-size:1em!important;color:#fff!important;opacity:1!important;visibility:visible!important';s.innerHTML=label;el.appendChild(s);}}
Lampa.Listener.follow('full',function(e){if(e.type!=='complite')return;var movie=e.data&&e.data.movie;setTimeout(function(){var r=e.object.activity.render();
var btns=r.find('.full-start-new__buttons .selector,.full-start__buttons .selector,.full-start__button,.full-start-new__button');
btns.each(function(){if(/Торренты/.test(this.textContent))this.remove();});btns=r.find('.full-start-new__buttons .selector,.full-start__buttons .selector,.full-start__button,.full-start-new__button');btns.slice(0,2).each(function(i){var c=this.className||'';if(/torrent/i.test(c)||i===0)style(this,'torrent','<img src="https://www.utorrent.com/favicon.ico" style="width:1.2em;height:1.2em;vertical-align:middle"> Смотреть');else if(/trailer/i.test(c)||i===1)style(this,'trailer','<img src="https://www.youtube.com/favicon.ico" style="width:1.2em;height:1.2em;vertical-align:middle"> Трейлер');});
r.find('.btn-torrent').each(function(){var own=document.createElement('div');own.className='full-start__button selector btn-torrent';own.innerHTML='<span class="btn-label"></span>';style(own,'torrent','<img src="https://www.utorrent.com/favicon.ico" style="width:1.2em;height:1.2em;vertical-align:middle"> Смотреть');this.parentNode.insertBefore(own,this);this.remove();$(own).on('hover:enter click',function(){Lampa.Activity.push({url:'',title:'Торренты',component:'torrents',movie:movie,page:1});});});
r.find('.btn-trailer').each(function(){var own=document.createElement('div');own.className='full-start__button selector btn-trailer';own.innerHTML='<span class="btn-label"><img src="https://www.youtube.com/favicon.ico" style="width:1.2em;height:1.2em;vertical-align:middle"> Трейлер</span>';style(own,'trailer','<img src="https://www.youtube.com/favicon.ico" style="width:1.2em;height:1.2em;vertical-align:middle"> Трейлер');this.parentNode.insertBefore(own,this.nextSibling);this.remove();$(own).on('hover:enter click',function(){if(window.ru_trailers_open)window.ru_trailers_open(movie,false);});});
var refocus=function(){setTimeout(function(){var b=r.find('.btn-torrent')[0];if(b&&b.offsetParent!==null){r.find('.selector').removeClass('focus');b.classList.add('focus');}},100);};refocus();},300);});})();

//v3

//v4

//v5-online
//v6-focus-guard

//v7-no-controller
//v8-no-online
