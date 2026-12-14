(function(){if(window.pb_online_plugin)return;window.pb_online_plugin=true;
//v1-pb-online
var ALLOHA='https://api.apbugall.org?token=8da1c9beda9545174264dc9f63a77d&tmdb=';
var PLAYER='https://aquarius.as.newplayjj.com:9443/?kp={kp}&token=b49aa6742f354edfc268a657edf430';
function kpId(movie,cb){
 var id=movie.kinopoisk_id||movie.kp_id||movie.id_kp;
 if(id)return cb(id);
 if(!movie.id)return cb(null);
 fetch(ALLOHA+movie.id).then(function(r){return r.json();}).then(function(d){
   var v=d&&(d.id_kp||(d.data&&d.data.id_kp));
   cb(v||null);
 }).catch(function(){cb(null);});
}
function open(movie){
 if(!movie)return;
 Lampa.Noty.show('Онлайн: ищу плеер…');
 kpId(movie,function(id){
  if(!id){Lampa.Noty.show('Онлайн: нет Kinopoisk ID для этого фильма');return;}
  var url=PLAYER.replace('{kp}',id);
  Lampa.Activity.push({url:url,title:'Онлайн',component:'pb_online',movie:movie,page:1});
 });
}
window.pb_online_open=open;
function component(object){
 var comp=new Lampa.InteractionMain(object);
 comp.create=function(){
  var html=$('<div style="position:absolute;inset:0;background:#000"><iframe src="'+object.url+'" style="width:100%;height:100%;border:0" allowfullscreen allow="autoplay; fullscreen"></iframe></div>');
  this.activity.loader(false);
  return html;
 };
 comp.start=function(){Lampa.Controller.add('content',{toggle:function(){},back:function(){Lampa.Activity.backward();}});Lampa.Controller.toggle('content');};
 comp.pause=function(){};comp.stop=function(){};comp.render=function(){return this.create();};comp.destroy=function(){};
 return comp;
}
function start(){try{Lampa.Component.add('pb_online',component);}catch(e){}}
if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});
})();
