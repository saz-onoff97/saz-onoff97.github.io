//v15-overlay
(function(){if(window.own_online_plugin)return;window.own_online_plugin=true;
var SERVER='https://yt-proxy.downface1.workers.dev/online';
function iframeComp(object){var comp=new Lampa.InteractionMain(object);
 comp.create=function(){var h=$('<div style="position:absolute;inset:0;background:#000"><iframe src="'+object.url+'" style="width:100%;height:100%;border:0" allowfullscreen allow="autoplay; fullscreen"></iframe></div>');this.activity.loader(false);return h;};
 comp.start=function(){Lampa.Controller.add('content',{toggle:function(){},back:function(){Lampa.Activity.backward();}});Lampa.Controller.toggle('content');};
 comp.pause=function(){};comp.stop=function(){};comp.render=function(){return this.create();};comp.destroy=function(){};return comp;}
window.pb_online_open=function(movie){
 if(!movie)return;
 Lampa.Noty.show('Ищу онлайн-ссылки…');
 var kp=movie.kinopoisk_id||movie.kp_id||movie.id_kp||'';
 var req=new Lampa.Reguest();req.timeout(20000);
 req.silent(SERVER+'?kp='+encodeURIComponent(kp)+'&tmdb='+encodeURIComponent(movie.id||''),
  function(d){
   var items=(d&&d.items)||[];
   if(!items.length){Lampa.Noty.show('Онлайн-ссылок не найдено');return;}
   Lampa.Select.show({
    title:'Онлайн',
    items:items.map(function(it){return{title:[it.source,it.voice,it.quality].filter(Boolean).join(' • '),it:it};}),
    onSelect:function(a){
     var it=a.it;
     if(it.type==='stream')Lampa.Player.play({url:it.url,title:(movie.title||movie.name)+' • '+a.title});
     else{var ov=$('<div id="own-ov" style="position:fixed;inset:0;z-index:9999;background:#000"><iframe src="'+it.url+'" style="width:100%;height:100%;border:0" allowfullscreen allow="autoplay; fullscreen"></iframe></div>');$('body').append(ov);Lampa.Controller.add('own_ov',{toggle:function(){},back:function(){ov.remove();Lampa.Controller.toggle('full_start');}});Lampa.Controller.toggle('own_ov');}
    },
    onBack:function(){Lampa.Controller.toggle('full_start');}
   });
  },
  function(){Lampa.Noty.show('Сервер онлайн не отвечает');});
};
function start(){try{Lampa.Component.add('own_online_player',iframeComp);}catch(e){}}
if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});
})();
