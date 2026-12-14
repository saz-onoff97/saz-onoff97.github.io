//v12-own-server
(function(){if(window.own_online_plugin)return;window.own_online_plugin=true;
var SERVER='https://yt-proxy.downface1.workers.dev/online';
function iframeComp(object){var comp=new Lampa.InteractionMain(object);
 comp.create=function(){var h=$('<div style="position:absolute;inset:0;background:#000"><iframe src="'+object.url+'" style="width:100%;height:100%;border:0" allowfullscreen allow="autoplay; fullscreen"></iframe></div>');this.activity.loader(false);return h;};
 comp.start=function(){Lampa.Controller.add('content',{toggle:function(){},back:function(){Lampa.Activity.backward();}});Lampa.Controller.toggle('content');};
 comp.pause=function(){};comp.stop=function(){};comp.render=function(){return this.create();};comp.destroy=function(){};return comp;}
function listComp(object){var comp=new Lampa.InteractionMain(object);var movie=object.movie;var html;
 function show(items){
  html.empty();
  if(!items.length){html.html('<div style="padding:2em;color:#fff;font-size:1.4em">Онлайн-ссылок не найдено</div>');return;}
  items.forEach(function(it){
   var title=[it.source,it.voice,it.quality].filter(Boolean).join(' • ');
   var el=$('<div class="selector" style="padding:1em 1.4em;margin:.4em 2em;background:rgba(255,255,255,.08);border-radius:.6em;font-size:1.3em;color:#fff">'+title+'</div>');
   el.on('hover:enter click',function(){
    if(it.type==='stream')Lampa.Player.play({url:it.url,title:(movie.title||movie.name)+' • '+title});
    else Lampa.Activity.push({url:it.url,title:title,component:'own_online_player',page:1});
   });
   html.append(el);
  });
  Lampa.Controller.add('content',{toggle:function(){Lampa.Controller.collectionSet(html);Lampa.Controller.collectionFocus(html.find('.selector')[0],html);},back:function(){Lampa.Activity.backward();}});
  Lampa.Controller.toggle('content');
 }
 comp.create=function(){
  html=$('<div style="position:absolute;inset:0;background:#111;overflow:auto;padding-top:2em"><div style="padding:2em;color:#fff;font-size:1.4em">Ищу онлайн-ссылки…</div></div>');
  this.activity.loader(false);
  var kp=movie.kinopoisk_id||movie.kp_id||movie.id_kp||'';
  fetch(SERVER+'?kp='+encodeURIComponent(kp)+'&tmdb='+encodeURIComponent(movie.id||''))
   .then(function(r){return r.json();})
   .then(function(d){show((d&&d.items)||[]);})
   .catch(function(){show([]);});
  return html;
 };
 comp.start=function(){};comp.pause=function(){};comp.stop=function(){};comp.render=function(){return this.create();};comp.destroy=function(){};return comp;}
window.pb_online_open=function(movie){if(movie)Lampa.Activity.push({url:'',title:'Онлайн',component:'own_online',movie:movie,page:1});};
function start(){try{Lampa.Component.add('own_online',listComp);Lampa.Component.add('own_online_player',iframeComp);}catch(e){}}
if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});
})();
