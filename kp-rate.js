(function () {
    'use strict';
    if (window.kp_rate_plugin) return;
    window.kp_rate_plugin = true;
    var API = 'https://kinopoiskapiunofficial.tech/';
    var CACHE_KEY = 'kp_rate_cache_v1';
    var TTL = 7 * 24 * 3600 * 1000;
    var queue = [], active = 0, MAX = 6;
    var pending = {};
    function apiKey() { return String(Lampa.Storage.get('rating_kp_api_key', '') || Lampa.Storage.get('source_api_key', '') || '6cf5b235-b0f3-4614-ae0d-99c080e16a9b').trim(); }
    function cache() { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}'); } catch (e) { return {}; } }
    function cacheSet(id, kp) { var c = cache(); c[id] = { kp: kp, t: Date.now() }; try { localStorage.setItem(CACHE_KEY, JSON.stringify(c)); } catch (e) {} }
    function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/gi, ' ').trim(); }
    function runQueue() { while (active < MAX && queue.length) { active++; queue.shift()(function () { active--; runQueue(); }); } }
    function enqueue(fn) { queue.push(fn); runQueue(); }
    function request(url, ok, fail) { var r = new Lampa.Reguest(); r.timeout(8000); r.silent(url, ok, fail, false, { headers: { 'X-API-KEY': apiKey() } }); }
    function fetchKp(item, done) {
        var id = (item.name ? 'tv_' : 'movie_') + item.id;
        var c = cache()[id];
        if (c && Date.now() - c.t < TTL && c.kp > 0) return done(c.kp);
        if (item.kp_rating > 0) { cacheSet(id, item.kp_rating); return done(item.kp_rating); }
        if (!apiKey()) return done(0);
        if (pending[id]) { pending[id].push(done); return; }
        pending[id] = [done];
        var finish = function (kp) { if (kp > 0) cacheSet(id, kp); (pending[id] || []).forEach(function (f) { f(kp); }); delete pending[id]; };
        enqueue(function (release) {
            var title = item.title || item.name || '';
            var year = parseInt(String(item.release_date || item.first_air_date || '0').slice(0, 4), 10);
            var orig = norm(item.original_title || item.original_name);
            var url = item.kinopoisk_id ? API + 'api/v2.2/films/' + item.kinopoisk_id : API + 'api/v2.1/films/search-by-keyword?keyword=' + encodeURIComponent(title);
            request(url, function (data) {
                release();
                if (item.kinopoisk_id) return finish(parseFloat(data.ratingKinopoisk) || 0);
                var results = data.films || data.items || [];
                var best = null, bestScore = -1;
                results.forEach(function (r) { var score = 0; if (orig && (norm(r.nameEn) === orig || norm(r.nameOriginal) === orig)) score += 3; if (norm(r.nameRu || r.name) === norm(title)) score += 2; if (year && parseInt(r.year, 10) === year) score += 2; if (parseFloat(r.rating) > 0) score += 1; if (score > bestScore) { bestScore = score; best = r; } });
                finish(best ? (parseFloat(best.rating || best.ratingKinopoisk) || 0) : 0);
            }, function () { release(); finish(0); });
        });
    }
    function badge(card, kp) {
        var view = card.querySelector('.card__view') || card;
        var el = view.querySelector('.kp-rate-badge');
        if (!kp) { if (el) el.remove(); return; }
        if (!el) { el = document.createElement('div'); el.className = 'kp-rate-badge'; el.style.cssText = 'position:absolute;left:.35em;bottom:.35em;z-index:5;background:rgba(0,0,0,.72);color:#fff;border-radius:.45em;padding:.12em .45em;font-size:1.05em;font-weight:700;line-height:1.25;display:flex;align-items:center;gap:.3em;pointer-events:none'; el.innerHTML = '<span style="color:#f60;font-weight:900">КП</span><span class="kp-rate-val"></span>'; if (getComputedStyle(view).position === 'static') view.style.position = 'relative'; view.appendChild(el); }
        el.querySelector('.kp-rate-val').textContent = kp.toFixed(1);
    }
    function process(card) { var item = card.card_data; if (!item || !item.id || card.dataset.kpRate === String(item.id)) return; card.dataset.kpRate = String(item.id); fetchKp(item, function (kp) { if (kp > 0) badge(card, kp); else delete card.dataset.kpRate; }); }
    function scan() { document.querySelectorAll('.card').forEach(process); }
    function start() {
        Lampa.SettingsApi.addParam({
            component: 'interface',
            param: { name: 'kp_rate_key_trigger', type: 'trigger', default: false },
            field: { name: 'Ключ Кинопоиска', description: apiKey() ? 'Ключ задан' : 'Нажми и вставь ключ с kinopoiskapiunofficial.tech' },
            onChange: function () {
                Lampa.Input.edit({
                    title: 'Ключ Кинопоиска',
                    nosave: true,
                    value: apiKey(),
                    nomic: true
                }, function (raw) {
                    Lampa.Storage.set('rating_kp_api_key', String(raw || '').trim());
                    document.querySelectorAll('.card').forEach(function (c) { delete c.dataset.kpRate; });
                    scan();
                });
            }
        }); new MutationObserver(function () { scan(); }).observe(document.body, { childList: true, subtree: true }); setInterval(scan, 1500); scan(); }
    if (window.appready) start(); else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
