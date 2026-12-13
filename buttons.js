(function(){if(window.buttons_plugin)return;window.buttons_plugin=true;
function style(el,kind,label){el.classList.add('btn-'+kind);el.style.cssText+=';width:auto!important;min-width:11em;padding:.7em 1.4em!important;border-radius:.7em!important;transition:transform .18s ease,box-shadow .18s ease,background .18s ease!important;color:#fff!important;display:inline-flex!important;align-items:center;gap:.5em;justify-content:center';
el.style.background=kind==='torrent'?'linear-gradient(135deg,#1b8a3c,#27c24c)':'linear-gradient(135deg,#1456c8,#1e90ff)';
el.querySelectorAll('.btn-label').forEach(function(x){x.remove();});if(el.textContent.indexOf(label)<0){var s=document.createElement('span');s.className='btn-label';s.textContent=label;el.appendChild(s);}}
function start(){var st=document.createElement('style');st.textContent='.btn-torrent.focus{transform:scale(1.06);box-shadow:0 0 1.2em rgba(39,194,76,.9);background:linear-gradient(135deg,#27c24c,#4be06f)!important}.btn-trailer.focus{transform:scale(1.06);box-shadow:0 0 1.2em rgba(80,180,255,.95);background:linear-gradient(135deg,#2f8cff,#6fc4ff)!important}';document.head.appendChild(st);
Lampa.Listener.follow('full',function(e){if(e.type!=='complite')return;var movie=e.data&&e.data.movie;setTimeout(function(){var r=e.object.activity.render();
var btns=r.find('.full-start-new__buttons .selector,.full-start__buttons .selector,.full-start__button,.full-start-new__button');
btns.slice(0,2).each(function(i){var c=this.className||'';if(/torrent/i.test(c)||i===0)style(this,'torrent','🧲 Смотреть');else if(/trailer/i.test(c)||i===1)style(this,'trailer','▶️ Трейлер');});
r.find('.btn-trailer').each(function(){var own=document.createElement('div');own.className='full-start__button selector btn-trailer';own.innerHTML='<span class="btn-label">▶️ Трейлер</span>';style(own,'trailer','▶️ Трейлер');this.parentNode.insertBefore(own,this.nextSibling);this.style.display='none';$(own).on('hover:enter click',function(){if(window.ru_trailers_open)window.ru_trailers_open(movie,false);});});
},300);});}
if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});})();
