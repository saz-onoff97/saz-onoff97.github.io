(function(){if(window.buttons_plugin)return;window.buttons_plugin=true;
function style(el,kind,label){el.classList.add('btn-'+kind);el.style.cssText+=';width:auto!important;min-width:11em;padding:.7em 1.4em!important;border-radius:.7em!important;transition:transform .18s ease,box-shadow .18s ease,background .18s ease!important;color:#fff!important;display:inline-flex!important;align-items:center;gap:.5em;justify-content:center';
el.style.background=kind==='torrent'?'linear-gradient(135deg,#1b8a3c,#27c24c)':'linear-gradient(135deg,#1456c8,#1e90ff)';
if(!el.querySelector('.btn-label')){var s=document.createElement('span');s.className='btn-label';s.textContent=label;el.appendChild(s);}
el.addEventListener('mouseenter',function(){el.style.transform='scale(1.06)';el.style.boxShadow=kind==='torrent'?'0 0 1.2em rgba(39,194,76,.9)':'0 0 1.2em rgba(80,180,255,.95)';el.style.background=kind==='torrent'?'linear-gradient(135deg,#27c24c,#4be06f)':'linear-gradient(135deg,#2f8cff,#6fc4ff)';});
el.addEventListener('mouseleave',function(){el.style.transform='';el.style.boxShadow='';el.style.background=kind==='torrent'?'linear-gradient(135deg,#1b8a3c,#27c24c)':'linear-gradient(135deg,#1456c8,#1e90ff)';});}
function start(){var st=document.createElement('style');st.textContent='.btn-torrent.focus{transform:scale(1.06);box-shadow:0 0 1.2em rgba(39,194,76,.9);background:linear-gradient(135deg,#27c24c,#4be06f)!important}.btn-trailer.focus{transform:scale(1.06);box-shadow:0 0 1.2em rgba(80,180,255,.95);background:linear-gradient(135deg,#2f8cff,#6fc4ff)!important}';document.head.appendChild(st);
Lampa.Listener.follow('full',function(e){if(e.type!=='complite')return;var e_movie=e.data&&e.data.movie;setTimeout(function(){var r=e.object.activity.render();
var btns=r.find('.full-start-new__buttons .selector,.full-start__buttons .selector,.full-start__button,.full-start-new__button');btns.each(function(i){var c=this.className||'';if(/torrent/i.test(c)||i===0)style(this,'torrent','Торрент');else if(/trailer/i.test(c)||i===1)style(this,'trailer',/ru_trailer/.test(c)?'Трейлер RU':'Трейлер');});
},300);
r.find('.btn-trailer').each(function(){var el=this;['hover:enter','click'].forEach(function(ev){el.addEventListener(ev,function(e){e.stopImmediatePropagation();e.preventDefault();if(window.ru_trailers_open)window.ru_trailers_open(e_movie,false);},true);});});
});}
if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});})();

//v2
