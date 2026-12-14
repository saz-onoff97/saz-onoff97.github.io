//v1-flash
// «⚡ Флеш» — отдельный автономный плагин Lampa.
// Кнопка в карточке фильма: по нажатию ищет раздачу в нашем JacRed
// (только kinozal, если такие есть), даёт выбрать качество/раздачу,
// добавляет её в наш TorrServer (save_to_db) и запускает preload —
// фильм заранее грузится на диск сервера. При повторном открытии карточки,
// если фильм уже на сервере, предлагает выбор: «▶ Из флеша» (играть сразу
// с сервера) или «🧲 Торрентом» (обычный список торрентов Lampa).
// Хранение на сервере — 7 дней (cron на сервере, плагин этим не управляет).
// Не зависит от buttons.js и других плагинов: отключение любого из них
// этот не ломает, и наоборот.
(function () {
    'use strict';
    if (window.flash_plugin) return;
    window.flash_plugin = true;

    var SERVER = 'http://92.5.100.223';
    var JACRED = SERVER + '/api/v1.0/torrents?search=';
    var TS = SERVER + '/ts';
    var STORE_KEY = 'flash_movies_v1';

    // ---------- хранилище: какой фильм уже лежит во флеше ----------
    function store() {
        try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; }
        catch (e) { return {}; }
    }
    function storeSave(all) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(all)); } catch (e) {}
    }
    function movieKey(movie) {
        if (movie && movie.id) return 'tmdb_' + movie.id;
        return 't_' + titleOf(movie) + '_' + yearOf(movie);
    }
    function titleOf(movie) { return (movie && (movie.title || movie.name)) || ''; }
    function yearOf(movie) {
        return ((movie && (movie.release_date || movie.first_air_date)) || '').slice(0, 4);
    }
    function posterOf(movie) {
        return movie && movie.poster_path
            ? 'https://image.tmdb.org/t/p/w500' + movie.poster_path : '';
    }

    // ---------- HTTP (XHR: fetch в WebView ТВ вёл себя ненадёжно) ----------
    function http(method, url, body, ok, fail) {
        var xhr = new XMLHttpRequest();
        xhr.open(method, url, true);
        xhr.timeout = 60000;
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                var data = xhr.responseText;
                try { data = JSON.parse(data); } catch (e) {}
                ok(data);
            } else if (fail) fail(xhr.status);
        };
        xhr.ontimeout = xhr.onerror = function () { if (fail) fail(0); };
        if (body) {
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.send(JSON.stringify(body));
        } else xhr.send();
    }

    // ---------- разбор раздачи JacRed (качество/озвучка — из названия) ----------
    function qualityOf(item) {
        if (item.quality) return item.quality; // числовое, если парсер отдаёт
        var t = item.title || '';
        if (/2160p|4k|uhd/i.test(t)) return 2160;
        if (/1440p|2k/i.test(t)) return 1440;
        if (/1080p|fhd/i.test(t)) return 1080;
        if (/720p/i.test(t)) return 720;
        if (/480p/i.test(t)) return 480;
        return 0;
    }
    function qualityLabel(q) {
        if (q >= 2160) return '4K';
        if (q >= 1440) return '2K';
        if (q >= 1080) return 'HD 1080p';
        if (q >= 720) return '720p';
        if (q >= 480) return '480p';
        return 'качество ?';
    }
    function dubLabel(item) {
        var t = item.title || '';
        if (/дубляж|дублирован|дубляжная|дублир|дубль|rus\s*dub|russian\s*dub|\bdub\b/i.test(t) ||
            /(^|[\s\/,])ДБ(?=[\s\/,]|$)/.test(t)) return 'ДУБЛЯЖ';
        if (/\bMVO\b|многоголос|закадров/i.test(t)) return 'MVO';
        return '';
    }
    function sizeLabel(bytes) {
        if (!bytes) return '';
        var gb = bytes / 1073741824;
        return gb >= 1 ? gb.toFixed(gb >= 10 ? 0 : 1) + ' ГБ'
                       : Math.round(bytes / 1048576) + ' МБ';
    }
    function clean(s) { return String(s || '').replace(/[<>&]/g, ' '); }

    // ---------- TorrServer ----------
    function tsList(ok, fail) {
        http('POST', TS + '/torrents', { action: 'list' }, function (data) {
            ok(Array.isArray(data) ? data : []);
        }, fail);
    }
    function tsGet(hash, ok, fail) {
        http('POST', TS + '/torrents', { action: 'get', hash: hash }, ok, fail);
    }
    // Готовность: сколько байт уже лежит в кэше сервера против размера торрента.
    function progressOf(stats) {
        if (!stats) return null;
        var total = stats.torrent_size || 0;
        var loaded = Math.max(stats.loaded_size || 0, stats.preloaded_bytes || 0);
        if (!total) return null;
        var pct = Math.min(100, Math.round(loaded / total * 100));
        return { pct: pct, ready: loaded >= total * 0.98 };
    }
    function pickFile(stats) {
        var files = (stats && stats.file_stats) || [];
        var video = files.filter(function (f) {
            return /\.(mkv|mp4|avi|ts|m2ts|mov|webm)$/i.test(f.path || '');
        });
        var pool = video.length ? video : files;
        if (!pool.length) return null;
        return pool.slice().sort(function (a, b) {
            return (b.length || 0) - (a.length || 0);
        })[0];
    }
    function streamUrl(entry) {
        var name = (entry.file || 'movie.mkv').split('/').pop();
        return TS + '/stream/' + encodeURIComponent(name) +
            '?link=' + entry.hash + '&index=' + entry.index + '&play';
    }

    // Фоновая проверка: как только флеш догрузился — сообщить (пока Lampa открыта).
    var watching = {};
    function watchProgress(entry, movie) {
        if (watching[entry.hash]) return;
        watching[entry.hash] = true;
        var tries = 0;
        var timer = setInterval(function () {
            if (++tries > 180) { clearInterval(timer); delete watching[entry.hash]; return; }
            tsGet(entry.hash, function (stats) {
                var p = progressOf(stats);
                if (p && p.ready) {
                    clearInterval(timer); delete watching[entry.hash];
                    Lampa.Noty.show('⚡ Флеш готов: ' + titleOf(movie) + ' — можно смотреть сразу');
                }
            }, function () {});
        }, 60000);
    }

    // ---------- воспроизведение ----------
    function playFlash(entry, movie) {
        var element = {
            title: titleOf(movie) || entry.title || 'Флеш',
            url: streamUrl(entry),
            poster: posterOf(movie) || entry.poster || '',
            movie: movie
        };
        Lampa.Player.play(element);
        if (Lampa.Player.playlist) Lampa.Player.playlist([element]);
    }
    function playTorrent(movie) {
        Lampa.Activity.push({
            url: '', title: 'Торренты', component: 'torrents', movie: movie, page: 1
        });
    }

    // ---------- выбор раздачи и добавление во флеш ----------
    function searchReleases(movie, done) {
        var queries = [titleOf(movie)];
        if (movie.original_title && movie.original_title !== queries[0]) queries.push(movie.original_title);
        if (movie.original_name && movie.original_name !== queries[0]) queries.push(movie.original_name);
        (function next(i) {
            if (i >= queries.length) return done([]);
            http('GET', JACRED + encodeURIComponent(queries[i]), null, function (data) {
                var items = (Array.isArray(data) ? data : []).filter(function (it) {
                    return it && it.magnet;
                });
                if (items.length) return done(items);
                next(i + 1);
            }, function () { next(i + 1); });
        })(0);
    }

    function chooseRelease(movie) {
        Lampa.Noty.show('⚡ Ищу раздачи во флеш…');
        searchReleases(movie, function (items) {
            if (!items.length) {
                Lampa.Noty.show('⚡ Раздач не нашлось');
                return;
            }
            // Только kinozal, если такие раздачи есть.
            var kinozal = items.filter(function (it) {
                return /kinozal/i.test(it.tracker || '');
            });
            if (kinozal.length) items = kinozal;
            // Год фильма в названии — если есть совпадения, чужие годы отсекаем.
            var year = yearOf(movie);
            if (year) {
                var byYear = items.filter(function (it) {
                    return (it.title || '').indexOf(year) !== -1;
                });
                if (byYear.length) items = byYear;
            }
            items.sort(function (a, b) {
                return qualityOf(b) - qualityOf(a) || (b.sid || 0) - (a.sid || 0);
            });
            items = items.slice(0, 15);

            Lampa.Select.show({
                title: '⚡ Во флеш: ' + clean(titleOf(movie)),
                items: items.map(function (it) {
                    var dub = dubLabel(it);
                    return {
                        title: qualityLabel(qualityOf(it)) +
                            (dub ? ' • ' + dub : '') +
                            ' • ' + sizeLabel(it.size) +
                            ' • сидов: ' + (it.sid || 0),
                        subtitle: clean(it.title),
                        release: it
                    };
                }),
                onSelect: function (a) { addToFlash(movie, a.release); },
                onBack: function () { backToCard(); }
            });
        });
    }

    function addToFlash(movie, release) {
        Lampa.Noty.show('⚡ Добавляю во флеш на сервер…');
        http('POST', TS + '/torrents', {
            action: 'add',
            link: release.magnet,
            title: titleOf(movie) + (yearOf(movie) ? ' (' + yearOf(movie) + ')' : ''),
            poster: posterOf(movie),
            save_to_db: true,
            data: JSON.stringify({ flash: true, tmdb_id: movie.id || null, year: yearOf(movie) })
        }, function (stats) {
            waitFiles(movie, release, stats, 0);
        }, function () {
            Lampa.Noty.show('⚡ Сервер не ответил, флеш не добавлен');
        });
    }

    // Метаданные торрента могут появиться не сразу — ждём список файлов.
    function waitFiles(movie, release, stats, tries) {
        var file = pickFile(stats);
        if (file && stats && stats.hash) return startPreload(movie, release, stats, file);
        if (!stats || !stats.hash || tries >= 15) {
            Lampa.Noty.show('⚡ Торрент добавлен, но файлы пока не видны — открой карточку позже');
            return;
        }
        setTimeout(function () {
            tsGet(stats.hash, function (fresh) {
                waitFiles(movie, release, fresh, tries + 1);
            }, function () { waitFiles(movie, release, stats, tries + 1); });
        }, 2000);
    }

    function startPreload(movie, release, stats, file) {
        var entry = {
            hash: stats.hash,
            index: file.id,
            file: file.path,
            title: titleOf(movie),
            release: release.title,
            size: release.size || stats.torrent_size || 0,
            poster: posterOf(movie),
            added: Date.now()
        };
        var all = store();
        all[movieKey(movie)] = entry;
        storeSave(all);

        // Preload: TorrServer начинает качать файл в диск-кэш заранее,
        // не дожидаясь нажатия Play. Размер предзагрузки задаётся
        // настройками сервера (CacheSize / ReaderReadAHead).
        http('GET', TS + '/stream?link=' + entry.hash + '&index=' + entry.index + '&preload',
            null, function () {}, function () {});

        Lampa.Noty.show('⚡ Флеш: «' + titleOf(movie) + '» грузится на сервер (' +
            sizeLabel(entry.size) + '). Потом откроется сразу');
        watchProgress(entry, movie);
    }

    // ---------- главное меню флеша ----------
    function backToCard() {
        try { Lampa.Controller.toggle('full_start'); } catch (e) {}
    }

    function open(movie) {
        if (!movie) return;
        var entry = store()[movieKey(movie)];

        Lampa.Noty.show('⚡ Проверяю флеш на сервере…');
        tsList(function (list) {
            var stats = null;
            if (entry && entry.hash) {
                list.forEach(function (t) { if (t.hash === entry.hash) stats = t; });
            }
            if (!stats) {
                // Нет записи на этом устройстве — ищем фильм прямо на сервере
                // по названию (флеш мог положить другое устройство).
                var want = (titleOf(movie) + (yearOf(movie) ? ' (' + yearOf(movie) + ')' : '')).toLowerCase();
                list.forEach(function (t) {
                    if (!stats && (t.title || '').toLowerCase() === want) stats = t;
                });
                if (stats) {
                    var file = pickFile(stats);
                    if (file) {
                        entry = {
                            hash: stats.hash, index: file.id, file: file.path,
                            title: titleOf(movie), release: stats.name || stats.title || '',
                            size: stats.torrent_size || 0, poster: stats.poster || posterOf(movie),
                            added: Date.now()
                        };
                        var all0 = store(); all0[movieKey(movie)] = entry; storeSave(all0);
                    } else stats = null;
                }
            }
            if (!stats) {
                if (entry && entry.hash) {
                    // Был во флеше, но на сервере уже нет (истекли 7 дней / удалён).
                    var all = store(); delete all[movieKey(movie)]; storeSave(all);
                    Lampa.Noty.show('⚡ Во флеше уже нет, ищу раздачи заново');
                }
                return chooseRelease(movie);
            }
            var p = progressOf(stats);
            var flashLabel = '▶ Из флеша' + (p
                ? (p.ready ? ' (готов, сразу)' : ' (загружено ' + p.pct + '%, догрузится)')
                : ' (сразу с сервера)');
            Lampa.Select.show({
                title: '⚡ ' + clean(titleOf(movie)),
                items: [
                    { title: flashLabel, subtitle: clean(entry.release || ''), action: 'flash' },
                    { title: '🧲 Торрентом', subtitle: 'Обычный список торрентов', action: 'torrent' },
                    { title: '⚡ Загрузить другую раздачу', subtitle: 'Заменить качество/озвучку во флеше', action: 'replace' }
                ],
                onSelect: function (a) {
                    if (a.action === 'flash') playFlash(entry, movie);
                    else if (a.action === 'torrent') playTorrent(movie);
                    else chooseRelease(movie);
                },
                onBack: function () { backToCard(); }
            });
            if (p && !p.ready) watchProgress(entry, movie);
        }, function () {
            // Сервер недоступен — честно говорим и даём обычный торрент-путь.
            Lampa.Select.show({
                title: '⚡ Сервер флеша не отвечает',
                items: [
                    { title: '🧲 Торрентом', subtitle: 'Обычный список торрентов', action: 'torrent' }
                ],
                onSelect: function () { playTorrent(movie); },
                onBack: function () { backToCard(); }
            });
        });
    }
    window.flash_open = open;

    // ---------- кнопка в карточке (стиль капсул как в buttons.js) ----------
    function addButton(event) {
        var movie = event.data && event.data.movie;
        if (!movie) return;
        setTimeout(function () {
            var render = event.object.activity.render();
            if (!render || render.find('.btn-flash').length) return;
            var anchor = render.find('.btn-trailer').last();
            if (!anchor.length) anchor = render.find('.full-start__button, .full-start-new__button').last();
            if (!anchor.length) return;

            var btn = document.createElement('div');
            btn.className = 'full-start__button selector btn-flash';
            btn.style.cssText = 'width:auto!important;min-width:11em;padding:.7em 1.4em!important;' +
                'border-radius:5em!important;transition:transform .18s ease,box-shadow .18s ease,background .18s ease!important;' +
                'color:#fff!important;display:inline-flex!important;align-items:center;gap:.5em;justify-content:center;' +
                'background:rgba(255,255,255,.12);backdrop-filter:blur(6px)';
            btn.innerHTML = '<span class="btn-label" style="display:inline-flex!important;align-items:center;gap:.4em;' +
                'font-size:1em!important;color:#fff!important;opacity:1!important;visibility:visible!important">⚡ Флеш</span>';
            anchor.after(btn);

            var lastFire = 0;
            $(btn).on('hover:enter click', function () {
                var now = Date.now();
                if (now - lastFire < 800) return; // hover:enter + click не должны срабатывать дважды
                lastFire = now;
                // Фильм берём из активной карточки в момент нажатия, не из замыкания.
                var active = Lampa.Activity.active();
                open((active && active.movie) || movie);
            });
        }, 350);
    }

    function start() {
        Lampa.Listener.follow('full', function (event) {
            if (event.type === 'complite') addButton(event);
        });
    }
    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) {
        if (e.type === 'ready') start();
    });
})();

//v1-flash
