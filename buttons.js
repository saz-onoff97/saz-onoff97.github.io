(function(){if(window.buttons_plugin)return;window.buttons_plugin=true;
function start(){var st=document.createElement('style');st.textContent=
'.full-start__button.view--torrent,.full-start__button.view--trailer,.full-start__button.view--ru_trailer{width:auto!important;min-width:11em;padding:.7em 1.4em!important;border-radius:.7em!important;transition:transform .18s ease,box-shadow .18s ease,background .18s ease!important;color:#fff!important}'+
'.full-start__button.view--torrent{background:linear-gradient(135deg,#1b8a3c,#27c24c)!important}'+
'.full-start__button.view--trailer,.full-start__button.view--ru_trailer{background:linear-gradient(135deg,#1456c8,#1e90ff)!important}'+
'.full-start__button.view--torrent.focus,.full-start__button.view--torrent:hover{transform:scale(1.06);box-shadow:0 0 1.2em rgba(39,194,76,.9);background:linear-gradient(135deg,#27c24c,#4be06f)!important}'+
'.full-start__button.view--trailer.focus,.full-start__button.view--ru_trailer.focus,.full-start__button.view--trailer:hover,.full-start__button.view--ru_trailer:hover{transform:scale(1.06);box-shadow:0 0 1.2em rgba(80,180,255,.95);background:linear-gradient(135deg,#2f8cff,#6fc4ff)!important}';
document.head.appendChild(st);
Lampa.Listener.follow('full',function(e){if(e.type!=='complite')return;var r=e.object.activity.render();
r.find('.view--torrent').each(function(){if(!this.querySelector('.btn-label')){var s=document.createElement('span');s.className='btn-label';s.textContent=' Торрент';this.appendChild(s);}});
r.find('.view--trailer').each(function(){if(!this.querySelector('.btn-label')){var s=document.createElement('span');s.className='btn-label';s.textContent=' Трейлер';this.appendChild(s);}});
});}
if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});})();
