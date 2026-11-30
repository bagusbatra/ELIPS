// Direktori: assets/js/glass-real.js
/*
 * Kaca asli (refraksi) untuk elemen bertanda [data-glass].
 *
 * Blur CSS biasa hanya mengaburkan latar menjadi kabut abu-abu. Kaca asli
 * MEMBELOKKAN latar di tepinya seperti lensa, lalu memecah warna sedikit
 * (aberasi kromatik) dan memberi kilau pada rim.
 *
 * Cara kerja:
 *  1. Peta pergeseran (displacement map) digambar di canvas sesuai ukuran dan
 *     radius sudut elemen: netral di tengah, makin kuat mendekati tepi.
 *  2. Peta itu dipakai filter SVG (feDisplacementMap) tiga kali, sekali per
 *     kanal warna R/G/B dengan kekuatan berbeda -> tepi berpendar tipis.
 *  3. Filter dipasang lewat backdrop-filter: url(#id).
 *
 * Hanya Chromium (Chrome, Edge, Opera, Brave) yang menjalankan url() pada
 * backdrop-filter. Peramban lain otomatis memakai tampilan blur lama karena
 * kelas html.glass-refract tidak dipasang. Gaya ada di assets/css/glass-real.css.
 */
(function () {
    'use strict';

    // --- Deteksi dukungan: Chromium desktop/Android, bukan iOS ---
    var ua = navigator.userAgent || '';
    var brands = (navigator.userAgentData && navigator.userAgentData.brands || [])
        .map(function (b) { return b.brand; }).join(' ');
    var isChromium = /Chromium|Google Chrome|Microsoft Edge|Opera/i.test(brands) ||
        (/Chrome\//.test(ua) && !/CriOS|FxiOS|iPhone|iPad/.test(ua));
    var supportsBackdrop = window.CSS && CSS.supports &&
        (CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)'));
    if (!isChromium || !supportsBackdrop) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-transparency: reduce)').matches) return;

    var SVG_NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    var defs = document.createElementNS(SVG_NS, 'defs');
    svg.appendChild(defs);

    var counter = 0;
    var states = new WeakMap();
    var filterByKey = {};   // kartu berukuran sama berbagi satu filter

    // Kartu konten yang otomatis menjadi kaca (termasuk yang dirender JS belakangan).
    var AUTO_SELECTOR = '.lp-card, .lp-track, .lp-step';

    // Jarak bertanda ke tepi kotak membulat (negatif = di dalam).
    function sdRoundRect(px, py, hw, hh, r) {
        var qx = Math.abs(px) - (hw - r);
        var qy = Math.abs(py) - (hh - r);
        var ox = Math.max(qx, 0);
        var oy = Math.max(qy, 0);
        return Math.min(Math.max(qx, qy), 0) + Math.sqrt(ox * ox + oy * oy) - r;
    }

    // Gambar peta pergeseran. R = geser X, G = geser Y, 128 = tanpa geser.
    function buildMap(w, h, radius, bezel) {
        var c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        var ctx = c.getContext('2d');
        var img = ctx.createImageData(w, h);
        var d = img.data;
        var hw = w / 2, hh = h / 2;
        var e = 0.75; // langkah turunan untuk normal
        for (var y = 0; y < h; y++) {
            for (var x = 0; x < w; x++) {
                var px = x + 0.5 - hw;
                var py = y + 0.5 - hh;
                var sd = sdRoundRect(px, py, hw, hh, radius);
                var i = (y * w + x) * 4;
                var depth = -sd;
                var vx = 0, vy = 0;
                if (depth > 0 && depth < bezel) {
                    // normal keluar dari gradien SDF
                    var gx = sdRoundRect(px + e, py, hw, hh, radius) - sdRoundRect(px - e, py, hw, hh, radius);
                    var gy = sdRoundRect(px, py + e, hw, hh, radius) - sdRoundRect(px, py - e, hw, hh, radius);
                    var gl = Math.sqrt(gx * gx + gy * gy) || 1;
                    gx /= gl; gy /= gl;
                    // profil cembung: pembelokan terkuat di tepi, hilang menuju tengah
                    var t = depth / bezel;               // 0 di tepi, 1 di dalam
                    var m = Math.pow(1 - t, 2.2);        // kekuatan 0..1
                    vx = -gx * m;                         // arah ke dalam: latar tepi "tertarik"
                    vy = -gy * m;
                }
                d[i]     = Math.round(128 + 127 * vx);
                d[i + 1] = Math.round(128 + 127 * vy);
                d[i + 2] = 128;
                d[i + 3] = 255;
            }
        }
        ctx.putImageData(img, 0, 0);
        return c.toDataURL('image/png');
    }

    function el(name, attrs) {
        var n = document.createElementNS(SVG_NS, name);
        for (var k in attrs) n.setAttribute(k, attrs[k]);
        return n;
    }

    function channelMatrix(ch) {
        // Pertahankan satu kanal, nolkan sisanya.
        var m = {
            r: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
            g: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
            b: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'
        };
        return m[ch];
    }

    function build(target) {
        var rect = target.getBoundingClientRect();
        var w = Math.round(rect.width);
        var h = Math.round(rect.height);
        if (w < 8 || h < 8) return;

        var cs = getComputedStyle(target);
        var radius = parseFloat(cs.borderTopLeftRadius) || 0;
        radius = Math.min(radius, w / 2, h / 2);
        var bezelAttr = parseFloat(target.getAttribute('data-glass-bezel'));
        var bezel = bezelAttr || Math.max(10, Math.min(radius * 0.95, Math.min(w, h) / 2 - 1, 30));
        var strength = parseFloat(target.getAttribute('data-glass-strength')) || Math.min(34, bezel * 1.35);
        var key = [w, h, Math.round(radius), Math.round(bezel), Math.round(strength)].join('|');

        var st = states.get(target);
        if (st && st.key === key) return;

        if (filterByKey[key]) {
            states.set(target, { id: filterByKey[key], key: key });
            target.style.setProperty('--glass-filter', 'url(#' + filterByKey[key] + ')');
            return;
        }

        var id = 'glass-r-' + (++counter);
        var map = buildMap(w, h, radius, bezel);
        filterByKey[key] = id;

        var f = el('filter', {
            id: id, x: '0', y: '0', width: String(w), height: String(h),
            filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse',
            'color-interpolation-filters': 'sRGB'
        });
        f.appendChild(el('feImage', {
            href: map, x: '0', y: '0', width: String(w), height: String(h),
            preserveAspectRatio: 'none', result: 'map'
        }));
        // Tiga kanal, kekuatan sedikit berbeda -> aberasi kromatik di rim.
        var spread = [1.0, 0.9, 0.8];
        ['r', 'g', 'b'].forEach(function (ch, i) {
            f.appendChild(el('feDisplacementMap', {
                in: 'SourceGraphic', in2: 'map',
                scale: String((strength * spread[i]).toFixed(2)),
                xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' + ch
            }));
            f.appendChild(el('feColorMatrix', {
                in: 'd' + ch, type: 'matrix', values: channelMatrix(ch), result: 'c' + ch
            }));
        });
        f.appendChild(el('feBlend', { in: 'cr', in2: 'cg', mode: 'screen', result: 'rg' }));
        f.appendChild(el('feBlend', { in: 'rg', in2: 'cb', mode: 'screen' }));
        defs.appendChild(f);

        states.set(target, { id: id, key: key });
        target.style.setProperty('--glass-filter', 'url(#' + id + ')');
    }

    var pending = new Set();
    var raf = 0;
    function schedule(t) {
        pending.add(t);
        if (raf) return;
        raf = requestAnimationFrame(function () {
            raf = 0;
            pending.forEach(build);
            pending.clear();
        });
    }

    function init() {
        document.body.appendChild(svg);
        document.documentElement.classList.add('glass-refract');
        var ro = window.ResizeObserver ? new ResizeObserver(function (entries) {
            entries.forEach(function (en) { schedule(en.target); });
        }) : null;
        var seen = new WeakSet();

        function adopt(t) {
            if (seen.has(t)) return;
            seen.add(t);
            t.setAttribute('data-glass', '');
            schedule(t);
            if (ro) ro.observe(t);
        }
        function scan(root) {
            if (root.matches && root.matches(AUTO_SELECTOR + ', [data-glass]')) adopt(root);
            if (root.querySelectorAll) root.querySelectorAll(AUTO_SELECTOR + ', [data-glass]').forEach(adopt);
        }
        scan(document);
        // Kartu kursus dirender ui.js setelah halaman dimuat.
        if (window.MutationObserver) {
            new MutationObserver(function (list) {
                list.forEach(function (m) {
                    m.addedNodes.forEach(function (n) { if (n.nodeType === 1) scan(n); });
                });
            }).observe(document.body, { childList: true, subtree: true });
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();