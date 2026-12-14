(function(){if(window.pb_online_plugin)return;window.pb_online_plugin=true;
//v2-balancers-choice
var ALLOHA='https://api.apbugall.org?token=8da1c9beda9545174264dc9f63a77d&tmdb=';
var HOST='https://ab2024.ru';
var BALANSERS=['pbwtf','fxapi','mirage','vkmovie','rezka','kinobase','alloha','filmix','hdvb','collaps','vibix','kodik','cdnvideohub','zetflixdb','videoseed','fancdn','kinogo','uafilm','movpi','veoveo'];
function uid(){var u='';try{u=Lampa.Storage.get('lampac_unic_id','');}catch(e){}
 if(!u){u='';for(var i=0;i<8;i++)u+='abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random()*36)];
  try{Lampa.Storage.set('lampac_unic_id',u);}catch(e){}}return u;}
function kpId(movie,cb){var id=movie.kinopoisk_id||movie.kp_id||movie.id_kp;if(id)return cb(id);
 if(!movie.id)return cb(null);
 fetch(ALLOHA+movie.id).then(function(r){return r.json();}).then(function(d){cb((d&&(d.id_kp||(d.data&&d.data.id_kp)))||null);}).catch(function(){cb(null);});}
function collect(obj,out,path){
 if(!obj||typeof obj!=='object')return;
 if(Array.isArray(obj)){obj.forEach(function(x){collect(x,out,path);});return;}
 var url=obj.url||obj.file||obj.stream||obj.link;
 if(url&&typeof url==='string'&&/^https?:/.test(url)){
  out.push({url:url,title:[obj.quality,obj.voice||obj.translate||obj.title||obj.name].filter(Boolean).join(' • ')||path||'Смотреть'});
  return;}
 Object.keys(obj).forEach(function(k){collect(obj[k],out,obj.title||obj.name||path);});
}
function component(object){
 var comp=new Lampa.InteractionMain(object);var movie=object.movie;var html;
 function list(items,onPick){
  html.empty();
  items.forEach(function(it){
   var el=$('<div class="selector" style="padding:1em 1.4em;margin:.4em 2em;background:rgba(255,255,255,.08);border-radius:.6em;font-size:1.3em;color:#fff">'+it.title+'</div>');
   el.on('hover:enter click',function(){onPick(it);});
   html.append(el);
  });
  Lampa.Controller.add('content',{toggle:function(){Lampa.Controller.collectionSet(html);Lampa.Controller.collectionFocus(html.find('.selector')[0],html);},back:function(){Lampa.Activity.backward();}});
  Lampa.Controller.toggle('content');
 }
 function showBalancers(){
  list(BALANSERS.map(function(b){return{title:b==='pbwtf'?'PB.WTF':b.toUpperCase(),b:b};}),function(it){
   if(it.b==='pbwtf'){
    kpId(movie,function(id){
     if(!id){Lampa.Noty.show('Нет Kinopoisk ID');return;}
     html.html('<iframe src="https://aquarius.as.newplayjj.com:9443/?kp='+id+'&token=b49aa6742f354edfc268a657edf430" style="width:100%;height:100%;border:0" allowfullscreen allow="autoplay; fullscreen"></iframe>');
    });return;
   }
   html.html('<div style="padding:2em;color:#fff;font-size:1.4em">Загрузка '+it.title+'…</div>');
   kpId(movie,function(kp){
    var year=(movie.release_date||movie.first_air_date||'').slice(0,4);
    var q='kinopoisk_id='+(kp||'')+'&imdb_id='+(movie.imdb_id||'')+'&title='+encodeURIComponent(movie.title||movie.name||'')+'&original_title='+encodeURIComponent(movie.original_title||movie.original_name||'')+'&year='+year+'&serial='+(movie.original_name?1:0)+'&uid='+uid();
    fetch(HOST+'/lite/'+it.b+'?'+q).then(function(r){return r.json();}).then(function(d){
     if(d&&d.accsdb){html.html('<div style="padding:2em;color:#fff;font-size:1.4em">'+d.msg+'</div>');return;}
     var out=[];collect(d,out,'');
     if(!out.length){Lampa.Noty.show(it.title+': ссылок нет');showBalancers();return;}
     list(out,function(v){Lampa.Player.play({url:v.url,title:(movie.title||movie.name)+' • '+v.title});});
    }).catch(function(){Lampa.Noty.show(it.title+': не отвечает');showBalancers();});
   });
  });
 }
 comp.create=function(){html=$('<div style="position:absolute;inset:0;background:#111;overflow:auto;padding-top:2em"></div>');this.activity.loader(false);setTimeout(showBalancers,50);return html;};
 comp.start=function(){};comp.pause=function(){};comp.stop=function(){};comp.render=function(){return this.create();};comp.destroy=function(){};
 return comp;
}
window.pb_online_open=function(movie){if(movie)Lampa.Activity.push({url:'',title:'Онлайн',component:'pb_online',movie:movie,page:1});};
function start(){try{Lampa.Component.add('pb_online',component);}catch(e){}}
if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});
})();
