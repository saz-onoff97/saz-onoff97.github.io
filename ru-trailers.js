(function () {
    'use strict';
    if (window.ru_trailers_plugin) return;
    window.ru_trailers_plugin = true;

    var INVIDIOUS = [
        'https://yt.chocolatemoo53.com',
        'https://inv.nadeko.net',
        'https://invidious.nerdvpn.de',
        'https://iv.datura.network'
    ];

    function request(url, ok, fail) {
        var r = new Lampa.Reguest();
        r.timeout(12000);
        r.silent(url, ok, fail);
    }

    function playlistFrom(items) {
        return items.map(function (v) {
            return {
                title: Lampa.Utils.shortText(v.title, 60),
                subtitle: v.subtitle || 'YouTube',
                id: v.id,
                url: 'https://www.youtube.com/watch?v=' + v.id,
                youtube: true,
                icon: '<img class="size-youtube" src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" />',
                template: 'selectbox_icon'
            };
        });
    }

    function show(items) {
        var playlist = playlistFrom(items);
        Lampa.Select.show({
            title: 'Трейлеры на русском',
            items: playlist,
            onSelect: function (a) {
                Lampa.Noty.show('Загружаю трейлер...');
                request(INVIDIOUS[0] + '/api/v1/videos/' + a.id, function (data) {
                    if (data && data.hlsUrl) {
                        var item = { title: a.title, url: data.hlsUrl, iptv: true };
                        Lampa.Player.play(item);
                        Lampa.Player.playlist([item]);
                    } else {
                        Lampa.Player.play(a);
                        Lampa.Player.playlist(playlist);
                    }
                }, function () {
                    Lampa.Player.play(a);
                    Lampa.Player.playlist(playlist);
                });
            },
            onBack: function () { Lampa.Controller.toggle('full_start'); }
        });
    }

    function youtubeSearch(movie, isTv, done) {
        var title = movie.title || movie.name || '';
        var year = (movie.release_date || movie.first_air_date || '').slice(0, 4);
        var q = encodeURIComponent(title + ' ' + year + ' русский трейлер');
        var i = 0;
        (function next() {
            if (i >= INVIDIOUS.length) return done([]);
            request(INVIDIOUS[i++] + '/api/v1/search?q=' + q + '&type=video&region=RU&hl=ru',
                function (data) {
                    var items = (data || []).filter(function (v) {
                        return v.videoId && /трейлер|тизер|trailer|teaser/i.test(v.title || '') &&
                            (!v.lengthSeconds || (v.lengthSeconds > 30 && v.lengthSeconds < 600));
                    }).slice(0, 10).map(function (v) {
                        return { id: v.videoId, title: v.title, subtitle: v.author };
                    });
                    items.length ? done(items) : next();
                }, next);
        })();
    }

    function load(movie, isTv, done) {
        var type = isTv ? 'tv' : 'movie';
        if (!movie.id) return youtubeSearch(movie, isTv, done);
        var url = Lampa.TMDB.api(type + '/' + movie.id + '/videos') +
            '?api_key=' + Lampa.TMDB.key() +
            '&language=ru-RU&include_video_language=ru';
        request(url, function (data) {
            var items = ((data && data.results) || []).filter(function (v) {
                return v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser');
            }).map(function (v) {
                return { id: v.key, title: v.name, subtitle: 'TMDB • русский' };
            });
            youtubeSearch(movie, isTv, function (yt) {
                var seen = {};
                items.concat(yt).forEach(function (v) { seen[v.id] = v; });
                done(Object.keys(seen).map(function (k) { return seen[k]; }));
            });
        }, function () { youtubeSearch(movie, isTv, done); });
    }

    window.ru_trailers_open=function(movie,isTv){Lampa.Noty.show('Ищу русский трейлер...');load(movie,isTv,function(items){if(items.length)show(items);else Lampa.Noty.show('Русский трейлер не найден');});};
    function start() {
        Lampa.Listener.follow('full', function (event) {
            if (event.type !== 'complite' || !event.data || !event.data.movie) return;
            var render = event.object.activity.render();
            if (render.find('.view--ru_trailer').length) return;
            var btn = $('<div class="full-start__button selector view--ru_trailer">' +
                '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor"/><path d="M10 9.5v5l4.5-2.5L10 9.5z" fill="#000"/></svg>' +
                '<span>Трейлер RU</span></div>');
            var trailerBtn = render.find('.view--trailer');
            if (trailerBtn.length) trailerBtn.before(btn);
            else render.find('.full-start__button:last').after(btn);
            var isTv = !!(event.object && event.object.method === 'tv');
            btn.on('hover:enter', function () {
                Lampa.Noty.show('Ищу русский трейлер...');
                load(event.data.movie, isTv, function (items) {
                    if (items.length) show(items);
                    else Lampa.Noty.show('Русский трейлер не найден');
                });
            });
        });
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) {
        if (e.type === 'ready') start();
    });
})();

//v2
