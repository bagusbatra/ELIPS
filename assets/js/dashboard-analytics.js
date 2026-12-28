// Direktori: assets/js/dashboard-analytics.js
// ============================================================
// ELIPS LMS - dashboard-analytics.js
// Analitik dashboard admin: siswa baru, siswa lulus, ketepatan waktu kelas,
// reschedule, dan pembatalan. Semua dihitung di browser dari data snapshot
// (ELIPS.getEnrollments / getCertificates / getClassSessions / getClasses).
//
// Definisi (ditampilkan juga di halaman):
//  - Siswa baru   : pendaftaran siswa ke kelas pada tanggal daftar (selain yang dibatalkan).
//  - Siswa lulus  : pendaftaran berstatus selesai; tanggal = persetujuan sertifikat,
//                   atau tanggal pembaruan bila belum ada sertifikat.
//  - Tepat waktu  : sesi selesai yang bukan hasil jadwal ulang.
//  - Reschedule   : sesi yang jadwalnya dipindah. Batal: sesi berstatus dibatalkan.
//  - Rasio tepat waktu = tepat waktu / (tepat waktu + reschedule + batal + tidak hadir).
// ============================================================
(function (root) {
    'use strict';

    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    // Urutan warna tervalidasi (validate_palette.js, mode terang): semua lulus.
    var COLORS = { baru: '#e98c1e', lulus: '#257de0', ontime: '#008a17', resched: '#6a4ce2', cancel: '#ec4647', noshow: '#8f8072' };
    var TRACK_ONTIME = '#d5ecd9';

    // ---------- Tanggal (YYYY-MM-DD, dihitung dalam UTC agar bebas zona waktu) ----------
    function pad(n) { return String(n).padStart(2, '0'); }
    function toKey(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
    function fromKey(k) { var p = String(k).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
    function addDays(k, n) { var d = fromKey(k); d.setUTCDate(d.getUTCDate() + n); return toKey(d); }
    function diffDays(a, b) { return Math.round((fromKey(b) - fromKey(a)) / 86400000); }
    function weekStart(k) { var d = fromKey(k); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return toKey(d); }
    function monthStart(k) { return String(k).slice(0, 7) + '-01'; }
    function isoToKey(iso) {
        if (!iso) return null;
        var s = String(iso);
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
        var d = new Date(s);
        if (isNaN(d.getTime())) return s.slice(0, 10);
        try { return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }); } catch (e) { return s.slice(0, 10); }
    }
    function todayKey() { return isoToKey(new Date().toISOString()); }
    function fmtDay(k) { var d = fromKey(k); return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()]; }
    function fmtDayYear(k) { var d = fromKey(k); return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }

    function bucketStart(k, g) { return g === 'day' ? k : (g === 'week' ? weekStart(k) : monthStart(k)); }
    function nextStart(k, g) {
        if (g === 'day') return addDays(k, 1);
        if (g === 'week') return addDays(k, 7);
        var d = fromKey(k); d.setUTCMonth(d.getUTCMonth() + 1); return toKey(d);
    }
    function buildBuckets(from, to, g) {
        var out = [], cur = bucketStart(from, g), guard = 0;
        while (cur <= to && guard++ < 1500) {
            var nxt = nextStart(cur, g), end = addDays(nxt, -1), d = fromKey(cur), label, long;
            if (g === 'month') {
                label = MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
                long = MONTHS_LONG[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
            } else if (g === 'week') {
                label = fmtDay(cur);
                long = fmtDay(cur) + ' – ' + fmtDayYear(end);
            } else {
                label = fmtDay(cur);
                long = fmtDayYear(cur);
            }
            out.push({ start: cur, end: end, label: label, long: long });
            cur = nxt;
        }
        return out;
    }
    function autoGran(from, to) {
        var days = diffDays(from, to) + 1;
        return days <= 45 ? 'day' : (days <= 150 ? 'week' : 'month');
    }

    // ---------- Data ----------
    function num(v) { return v === null || v === undefined || v === '' ? null : Number(v); }

    /** Susun peristiwa (pendaftaran, kelulusan, sesi) dari koleksi mentah. */
    function buildEvents(data) {
        var classMap = {};
        (data.classes || []).forEach(function (c) { classMap[c.id] = c; });
        var certByEnrollment = {};
        (data.certificates || []).forEach(function (c) {
            if (c.status === 'publish' && c.enrollmentId !== null && c.enrollmentId !== undefined) certByEnrollment[c.enrollmentId] = c;
        });
        var people = [], grads = [], sessions = [];
        (data.enrollments || []).forEach(function (e) {
            var cls = classMap[e.classId] || null;
            var base = {
                branchId: cls ? num(cls.branchId) : null,
                courseId: num(e.courseId),
                classId: num(e.classId),
                instructorId: cls ? num(cls.instructorId) : null
            };
            if (e.status !== 'cancelled') people.push(Object.assign({ date: isoToKey(e.enrolledAt) }, base));
            if (e.status === 'completed') {
                var cert = certByEnrollment[e.id];
                grads.push(Object.assign({ date: isoToKey((cert && cert.approvedAt) || e.updatedAt || e.enrolledAt) }, base));
            }
        });
        (data.sessions || []).forEach(function (s) {
            var cls = classMap[s.classId] || {};
            sessions.push({
                date: isoToKey(s.sessionDate),
                status: s.status,
                resched: s.rescheduledFromId !== null && s.rescheduledFromId !== undefined,
                branchId: s.branchId !== undefined && s.branchId !== null ? num(s.branchId) : num(cls.branchId),
                courseId: s.courseId !== undefined && s.courseId !== null ? num(s.courseId) : num(cls.courseId),
                classId: num(s.classId),
                instructorId: s.instructorId !== undefined && s.instructorId !== null ? num(s.instructorId) : num(cls.instructorId)
            });
        });
        return { people: people, grads: grads, sessions: sessions };
    }

    function matches(ev, f) {
        return (f.branchId === null || ev.branchId === f.branchId) &&
            (f.courseId === null || ev.courseId === f.courseId) &&
            (f.classId === null || ev.classId === f.classId) &&
            (f.instructorId === null || ev.instructorId === f.instructorId);
    }
    function zeros(n) { var a = []; for (var i = 0; i < n; i++) a.push(0); return a; }
    function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }

    /** Hitung deret per periode dan total untuk satu rentang + filter. */
    function compute(events, f) {
        var gran = f.gran === 'auto' ? autoGran(f.from, f.to) : f.gran;
        var buckets = buildBuckets(f.from, f.to, gran);
        var index = {};
        buckets.forEach(function (b, i) { index[b.start] = i; });
        var n = buckets.length;
        var s = { baru: zeros(n), lulus: zeros(n), ontime: zeros(n), resched: zeros(n), cancel: zeros(n), noshow: zeros(n) };
        function slot(date) {
            if (!date || date < f.from || date > f.to) return -1;
            var i = index[bucketStart(date, gran)];
            return i === undefined ? -1 : i;
        }
        events.people.forEach(function (ev) { var i = slot(ev.date); if (i >= 0 && matches(ev, f)) s.baru[i]++; });
        events.grads.forEach(function (ev) { var i = slot(ev.date); if (i >= 0 && matches(ev, f)) s.lulus[i]++; });
        events.sessions.forEach(function (ev) {
            var i = slot(ev.date);
            if (i < 0 || !matches(ev, f)) return;
            if (ev.status === 'completed') { if (!ev.resched) s.ontime[i]++; }
            else if (ev.status === 'rescheduled') s.resched[i]++;
            else if (ev.status === 'cancelled') s.cancel[i]++;
            else if (ev.status === 'no_show') s.noshow[i]++;
        });
        s.ratio = buckets.map(function (b, i) {
            var den = s.ontime[i] + s.resched[i] + s.cancel[i] + s.noshow[i];
            return den ? s.ontime[i] / den * 100 : null;
        });
        var t = { baru: sum(s.baru), lulus: sum(s.lulus), ontime: sum(s.ontime), resched: sum(s.resched), cancel: sum(s.cancel), noshow: sum(s.noshow) };
        t.den = t.ontime + t.resched + t.cancel + t.noshow;
        t.ratio = t.den ? t.ontime / t.den * 100 : null;
        return { gran: gran, buckets: buckets, series: s, totals: t };
    }

    /** Rincian ketepatan waktu per kursus / cabang / kelas / tentor. */
    function breakdown(events, f, by, names) {
        var key = { course: 'courseId', branch: 'branchId', class: 'classId', instructor: 'instructorId' }[by] || 'courseId';
        var map = {};
        events.sessions.forEach(function (ev) {
            if (!ev.date || ev.date < f.from || ev.date > f.to || !matches(ev, f)) return;
            var isOn = ev.status === 'completed' && !ev.resched;
            var isOut = ev.status === 'rescheduled' || ev.status === 'cancelled' || ev.status === 'no_show';
            if (!isOn && !isOut) return;
            var id = ev[key];
            var k = id === null ? 'none' : String(id);
            var row = map[k] || (map[k] = { id: id, den: 0, ontime: 0 });
            row.den++;
            if (isOn) row.ontime++;
        });
        var rows = Object.keys(map).map(function (k) {
            var r = map[k];
            var name = r.id === null ? 'Tidak ditentukan' : ((names[by] && names[by][r.id]) || ('#' + r.id));
            return { id: r.id, name: name, den: r.den, ontime: r.ontime, ratio: r.ontime / r.den * 100 };
        });
        rows.sort(function (a, b) { return b.ratio - a.ratio || b.den - a.den || a.name.localeCompare(b.name); });
        return rows;
    }

    // ---------- Rentang periode ----------
    function resolveRange(state, today, events) {
        if (state.preset === 'custom') return { from: state.from, to: state.to };
        if (state.preset === 'year') return { from: today.slice(0, 4) + '-01-01', to: today };
        if (state.preset === 'all') {
            var min = today;
            [events.people, events.grads, events.sessions].forEach(function (list) {
                list.forEach(function (ev) { if (ev.date && ev.date < min) min = ev.date; });
            });
            var floor = addDays(today, -365 * 5);
            return { from: min < floor ? floor : min, to: today };
        }
        var days = Number(state.preset) || 30;
        return { from: addDays(today, -(days - 1)), to: today };
    }
    function previousRange(r) {
        var len = diffDays(r.from, r.to) + 1;
        return { from: addDays(r.from, -len), to: addDays(r.from, -1) };
    }

    // ---------- Utilitas tampilan ----------
    function esc(v) {
        return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function fmtInt(v) { return Number(v).toLocaleString('id-ID'); }
    function fmtPct(v) { return v === null ? '–' : (Math.round(v * 10) / 10).toLocaleString('id-ID') + '%'; }
    function niceTicks(max, target) {
        if (max <= 0) return [0, 1];
        var raw = max / target, exp = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / exp;
        var step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * exp;
        if (step < 1) step = 1;
        var top = Math.ceil(max / step) * step, out = [];
        for (var v = 0; v <= top + 1e-9; v += step) out.push(v);
        return out;
    }
    function svgNode(tag, attrs) {
        var n = document.createElementNS('http://www.w3.org/2000/svg', tag);
        Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
        return n;
    }
    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    }
    function emptyNote(host, msg) {
        host.innerHTML = '';
        host.appendChild(el('div', 'an-empty', msg));
    }

    // ---------- Tooltip bersama ----------
    function makeTip(host) {
        var tip = el('div', 'an-tip');
        tip.hidden = true;
        tip.setAttribute('role', 'status');
        host.appendChild(tip);
        return {
            show: function (x, y, title, rows) {
                tip.innerHTML = '';
                tip.appendChild(el('div', 'an-tip-title', title));
                rows.forEach(function (r) {
                    var row = el('div', 'an-tip-row');
                    var key = el('span', 'an-tip-key');
                    key.style.background = r.color;
                    row.appendChild(key);
                    row.appendChild(el('strong', '', r.value));
                    row.appendChild(el('span', 'an-tip-name', r.name));
                    tip.appendChild(row);
                });
                tip.hidden = false;
                var w = tip.offsetWidth, hostW = host.clientWidth;
                var left = x + 14;
                if (left + w > hostW - 4) left = Math.max(4, x - w - 14);
                tip.style.left = left + 'px';
                tip.style.top = Math.max(4, y) + 'px';
            },
            hide: function () { tip.hidden = true; }
        };
    }

    // ---------- Grafik garis ----------
    function lineChart(host, cfg) {
        host.innerHTML = '';
        var n = cfg.labels.length;
        var all = [];
        cfg.series.forEach(function (s) { s.values.forEach(function (v) { if (v !== null) all.push(v); }); });
        if (!n || !all.length || (!cfg.percent && Math.max.apply(null, all) === 0)) {
            emptyNote(host, cfg.empty || 'Belum ada data pada filter ini.');
            return;
        }
        var W = Math.max(host.clientWidth || 600, 280), H = cfg.height || 260;
        var m = { l: 40, r: 52, t: 14, b: 30 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
        var tk = cfg.percent ? [0, 25, 50, 75, 100] : niceTicks(Math.max.apply(null, all), 4);
        var top = tk[tk.length - 1];
        function X(i) { return m.l + (i + 0.5) * pw / n; }
        function Y(v) { return m.t + ph - (v / top) * ph; }

        var svg = svgNode('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, class: 'an-svg', tabindex: 0, role: 'img', 'aria-label': cfg.aria });
        tk.forEach(function (v) {
            svg.appendChild(svgNode('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: v === 0 ? 'an-axis' : 'an-grid' }));
            var t = svgNode('text', { x: m.l - 8, y: Y(v) + 4, class: 'an-tick', 'text-anchor': 'end' });
            t.textContent = cfg.percent ? v + '%' : fmtInt(v);
            svg.appendChild(t);
        });
        var every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(pw / 64))));
        cfg.labels.forEach(function (lab, i) {
            if (i % every !== 0 && i !== n - 1) return;
            if (i !== n - 1 && (n - 1 - i) < every / 2) return;
            var t = svgNode('text', { x: X(i), y: H - 8, class: 'an-tick', 'text-anchor': 'middle' });
            t.textContent = lab;
            svg.appendChild(t);
        });

        cfg.series.forEach(function (s) {
            var d = '', pen = false;
            s.values.forEach(function (v, i) {
                if (v === null) { pen = false; return; }
                d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1);
                pen = true;
            });
            svg.appendChild(svgNode('path', { d: d, fill: 'none', stroke: s.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
            // Titik tunggal (tanpa tetangga) tetap terlihat; titik akhir diberi label nilai.
            s.values.forEach(function (v, i) {
                if (v === null) return;
                var lonely = (i === 0 || s.values[i - 1] === null) && (i === n - 1 || s.values[i + 1] === null);
                if (lonely) svg.appendChild(svgNode('circle', { cx: X(i), cy: Y(v), r: 4, fill: s.color, stroke: '#fff', 'stroke-width': 2 }));
            });
            var last = -1;
            s.values.forEach(function (v, i) { if (v !== null) last = i; });
            if (last >= 0) {
                svg.appendChild(svgNode('circle', { cx: X(last), cy: Y(s.values[last]), r: 4, fill: s.color, stroke: '#fff', 'stroke-width': 2 }));
                var lt = svgNode('text', { x: X(last) + 9, y: Y(s.values[last]) + 4, class: 'an-endlabel' });
                lt.textContent = cfg.percent ? fmtPct(s.values[last]) : fmtInt(s.values[last]);
                svg.appendChild(lt);
            }
        });

        var cross = svgNode('line', { y1: m.t, y2: m.t + ph, class: 'an-cross', visibility: 'hidden' });
        svg.appendChild(cross);
        var dots = cfg.series.map(function (s) {
            var c = svgNode('circle', { r: 4, fill: s.color, stroke: '#fff', 'stroke-width': 2, visibility: 'hidden' });
            svg.appendChild(c);
            return c;
        });
        host.appendChild(svg);
        var tip = makeTip(host);
        var cur = -1;
        function show(i) {
            i = Math.max(0, Math.min(n - 1, i));
            cur = i;
            cross.setAttribute('x1', X(i)); cross.setAttribute('x2', X(i)); cross.setAttribute('visibility', 'visible');
            var rows = [];
            cfg.series.forEach(function (s, k) {
                var v = s.values[i];
                dots[k].setAttribute('visibility', v === null ? 'hidden' : 'visible');
                if (v !== null) { dots[k].setAttribute('cx', X(i)); dots[k].setAttribute('cy', Y(v)); }
                rows.push({ color: s.color, value: v === null ? 'Tidak ada data' : (cfg.percent ? fmtPct(v) : fmtInt(v)), name: s.name });
            });
            tip.show(X(i), m.t, cfg.longLabels[i], rows);
        }
        function hide() {
            cur = -1;
            cross.setAttribute('visibility', 'hidden');
            dots.forEach(function (d) { d.setAttribute('visibility', 'hidden'); });
            tip.hide();
        }
        svg.addEventListener('pointermove', function (e) {
            var r = svg.getBoundingClientRect();
            show(Math.floor((e.clientX - r.left - m.l) / (pw / n)));
        });
        svg.addEventListener('pointerleave', hide);
        svg.addEventListener('blur', hide);
        svg.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowRight') { e.preventDefault(); show(cur < 0 ? 0 : cur + 1); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur < 0 ? n - 1 : cur - 1); }
            else if (e.key === 'Escape') hide();
        });
    }

    // ---------- Grafik batang berkelompok ----------
    function barChart(host, cfg) {
        host.innerHTML = '';
        var n = cfg.labels.length, all = [];
        cfg.series.forEach(function (s) { s.values.forEach(function (v) { all.push(v); }); });
        if (!n || Math.max.apply(null, [0].concat(all)) === 0) {
            emptyNote(host, cfg.empty || 'Belum ada data pada filter ini.');
            return;
        }
        var W = Math.max(host.clientWidth || 600, 280), H = cfg.height || 260;
        var m = { l: 40, r: 12, t: 14, b: 30 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
        var tk = niceTicks(Math.max.apply(null, all), 4), top = tk[tk.length - 1];
        var band = pw / n;
        function Y(v) { return m.t + ph - (v / top) * ph; }
        var svg = svgNode('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, class: 'an-svg', tabindex: 0, role: 'img', 'aria-label': cfg.aria });
        tk.forEach(function (v) {
            svg.appendChild(svgNode('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: v === 0 ? 'an-axis' : 'an-grid' }));
            var t = svgNode('text', { x: m.l - 8, y: Y(v) + 4, class: 'an-tick', 'text-anchor': 'end' });
            t.textContent = fmtInt(v);
            svg.appendChild(t);
        });
        var every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(pw / 64))));
        cfg.labels.forEach(function (lab, i) {
            if (i % every !== 0) return;
            var t = svgNode('text', { x: m.l + (i + 0.5) * band, y: H - 8, class: 'an-tick', 'text-anchor': 'middle' });
            t.textContent = lab;
            svg.appendChild(t);
        });

        var k = cfg.series.length, gap = 2;
        var barW = Math.min(24, Math.max(3, (band * 0.72 - gap * (k - 1)) / k));
        var groupW = barW * k + gap * (k - 1);
        var groups = [];
        for (var i = 0; i < n; i++) {
            var g = svgNode('g', { class: 'an-bargroup' });
            var x0 = m.l + i * band + (band - groupW) / 2;
            cfg.series.forEach(function (s, si) {
                var v = s.values[i];
                if (!v) return;
                var h = Math.max(2, (v / top) * ph), x = x0 + si * (barW + gap), y = m.t + ph - h, r = Math.min(4, barW / 2, h);
                // Ujung data membulat 4px, dasar lurus.
                var d = 'M' + x + ' ' + (y + h) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y +
                    'H' + (x + barW - r) + 'Q' + (x + barW) + ' ' + y + ' ' + (x + barW) + ' ' + (y + r) + 'V' + (y + h) + 'Z';
                g.appendChild(svgNode('path', { d: d, fill: s.color, class: 'an-bar' }));
            });
            svg.appendChild(g);
            groups.push(g);
        }
        var hl = svgNode('rect', { y: m.t, height: ph, width: band, class: 'an-hover', visibility: 'hidden' });
        svg.insertBefore(hl, svg.firstChild.nextSibling);
        host.appendChild(svg);
        var tip = makeTip(host), cur = -1;
        function show(i) {
            i = Math.max(0, Math.min(n - 1, i));
            cur = i;
            hl.setAttribute('x', m.l + i * band); hl.setAttribute('visibility', 'visible');
            groups.forEach(function (g, gi) { g.classList.toggle('is-hot', gi === i); });
            tip.show(m.l + (i + 0.5) * band, m.t, cfg.longLabels[i], cfg.series.map(function (s) {
                return { color: s.color, value: fmtInt(s.values[i]), name: s.name };
            }));
        }
        function hide() {
            cur = -1;
            hl.setAttribute('visibility', 'hidden');
            groups.forEach(function (g) { g.classList.remove('is-hot'); });
            tip.hide();
        }
        svg.addEventListener('pointermove', function (e) {
            var r = svg.getBoundingClientRect();
            show(Math.floor((e.clientX - r.left - m.l) / band));
        });
        svg.addEventListener('pointerleave', hide);
        svg.addEventListener('blur', hide);
        svg.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowRight') { e.preventDefault(); show(cur < 0 ? 0 : cur + 1); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur < 0 ? n - 1 : cur - 1); }
            else if (e.key === 'Escape') hide();
        });
    }

    // ---------- Sparkline ----------
    function sparkline(values, color) {
        var pts = values.slice(-24), n = pts.length, W = 96, H = 32;
        var svg = svgNode('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, class: 'an-spark', 'aria-hidden': 'true' });
        var nums = pts.filter(function (v) { return v !== null; });
        if (n < 2 || !nums.length) return svg;
        var max = Math.max.apply(null, nums), min = Math.min.apply(null, nums);
        if (max === min) { max += 1; min = Math.max(0, min - 1); }
        function X(i) { return 4 + i * (W - 8) / (n - 1); }
        function Y(v) { return H - 5 - (v - min) / (max - min) * (H - 10); }
        var d = '', pen = false, last = -1;
        pts.forEach(function (v, i) {
            if (v === null) { pen = false; return; }
            d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1);
            pen = true; last = i;
        });
        svg.appendChild(svgNode('path', { d: d, fill: 'none', stroke: '#cdbfae', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
        svg.appendChild(svgNode('circle', { cx: X(last), cy: Y(pts[last]), r: 4, fill: color, stroke: '#fff', 'stroke-width': 2 }));
        return svg;
    }

    // ---------- Tabel (kembaran grafik, 20 baris/halaman) ----------
    function pageState() {
        if (!ctl) return null;
        if (!ctl.tablePages) ctl.tablePages = {};
        return ctl.tablePages;
    }

    function pagerFor(host) {
        var id = host.id + 'Pager';
        var node = document.getElementById(id);
        if (!node) {
            node = document.createElement('div');
            node.id = id;
            node.className = 'lm-pager';
            if (host.parentNode) host.parentNode.insertBefore(node, host.nextSibling);
        }
        return node;
    }

    function fillTable(host, headers, rows, caption) {
        var pages = pageState();
        var sig = caption + '|' + headers.join('|') + '|' + rows.length + '|'
            + JSON.stringify(rows[0] || []) + '|' + JSON.stringify(rows[rows.length - 1] || []);
        var page = 1;
        if (pages) {
            if (pages[host.id + '_sig'] !== sig) { pages[host.id + '_sig'] = sig; pages[host.id] = 1; }
            page = pages[host.id] || 1;
        }
        function draw() {
            host.innerHTML = '';
            var pg = (root.ELIPS && root.ELIPS.pagination)
                ? root.ELIPS.pagination.normalize({ page: page, pageSize: 20, total: rows.length })
                : null;
            var visible = pg ? rows.slice((pg.page - 1) * 20, pg.page * 20) : rows;
            var wrap = el('div', 'an-table-wrap');
            var table = el('table', 'an-table');
            var cap = el('caption', 'an-sr', caption);
            table.appendChild(cap);
            var thead = el('thead'), trh = el('tr');
            headers.forEach(function (h) { var th = el('th', '', h); th.scope = 'col'; trh.appendChild(th); });
            thead.appendChild(trh); table.appendChild(thead);
            var tbody = el('tbody');
            visible.forEach(function (r) {
                var tr = el('tr');
                r.forEach(function (c, i) { var cell = el(i === 0 ? 'th' : 'td', '', c); if (i === 0) cell.scope = 'row'; tr.appendChild(cell); });
                tbody.appendChild(tr);
            });
            table.appendChild(tbody);
            wrap.appendChild(table);
            host.appendChild(wrap);
            if (pg && root.ELIPS.pagination) {
                page = pg.page;
                if (pages) pages[host.id] = page;
                root.ELIPS.pagination.render(pagerFor(host), pg, function (next) {
                    page = next;
                    if (pages) pages[host.id] = next;
                    draw();
                });
            }
        }
        draw();
    }

    // ============================================================
    // Pengendali halaman
    // ============================================================
    var ctl = null;

    function readState() {
        var q = new URLSearchParams(window.location.search);
        var st = { preset: '30', from: '', to: '', gran: 'auto', branchId: null, courseId: null, classId: null, instructorId: null, by: 'course', showAll: false };
        var p = q.get('periode');
        if (['7', '30', '90', 'year', 'all', 'custom'].indexOf(p) !== -1) st.preset = p;
        if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('dari') || '')) st.from = q.get('dari');
        if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('sampai') || '')) st.to = q.get('sampai');
        if (st.preset === 'custom' && (!st.from || !st.to)) st.preset = '30';
        if (['auto', 'day', 'week', 'month'].indexOf(q.get('satuan')) !== -1) st.gran = q.get('satuan');
        ['cabang:branchId', 'kursus:courseId', 'kelas:classId', 'tentor:instructorId'].forEach(function (pair) {
            var kv = pair.split(':'), v = q.get(kv[0]);
            if (v !== null && /^\d+$/.test(v)) st[kv[1]] = Number(v);
        });
        if (['course', 'branch', 'class', 'instructor'].indexOf(q.get('per')) !== -1) st.by = q.get('per');
        return st;
    }
    function writeState(st) {
        var q = new URLSearchParams();
        if (st.preset !== '30') q.set('periode', st.preset);
        if (st.preset === 'custom') { q.set('dari', st.from); q.set('sampai', st.to); }
        if (st.gran !== 'auto') q.set('satuan', st.gran);
        if (st.branchId !== null) q.set('cabang', st.branchId);
        if (st.courseId !== null) q.set('kursus', st.courseId);
        if (st.classId !== null) q.set('kelas', st.classId);
        if (st.instructorId !== null) q.set('tentor', st.instructorId);
        if (st.by !== 'course') q.set('per', st.by);
        var s = q.toString();
        try { window.history.replaceState(null, '', window.location.pathname + (s ? '?' + s : '')); } catch (e) { /* abaikan */ }
    }

    function $(id) { return document.getElementById(id); }

    function loadData() {
        var E = root.ELIPS;
        return {
            classes: E.getClasses ? E.getClasses() : [],
            enrollments: E.getEnrollments ? E.getEnrollments() : [],
            certificates: E.getCertificates ? E.getCertificates() : [],
            sessions: E.getClassSessions ? E.getClassSessions() : [],
            branches: E.getBranches ? E.getBranches() : [],
            courses: E.getCourses ? E.getCourses() : [],
            instructors: E.getUsersByRole ? E.getUsersByRole('instruktur') : []
        };
    }

    function optionList(select, items, selected, allLabel) {
        select.innerHTML = '';
        var o = document.createElement('option');
        o.value = ''; o.textContent = allLabel;
        select.appendChild(o);
        items.forEach(function (it) {
            var op = document.createElement('option');
            op.value = String(it.id); op.textContent = it.name;
            select.appendChild(op);
        });
        select.value = selected === null ? '' : String(selected);
        if (select.value !== (selected === null ? '' : String(selected))) select.value = '';
    }

    function fillFilters() {
        var d = ctl.data, st = ctl.state;
        optionList($('anBranch'), d.branches.map(function (b) { return { id: b.id, name: b.name }; }), st.branchId, 'Semua cabang');
        optionList($('anCourse'), d.courses.map(function (c) { return { id: c.id, name: c.title }; }), st.courseId, 'Semua kursus');
        optionList($('anInstructor'), d.instructors.map(function (u) { return { id: u.id, name: u.name }; }), st.instructorId, 'Semua tentor');
        // Kelas mengikuti cabang, kursus, dan tentor yang dipilih.
        var classes = d.classes.filter(function (c) {
            return (st.branchId === null || num(c.branchId) === st.branchId) &&
                (st.courseId === null || num(c.courseId) === st.courseId) &&
                (st.instructorId === null || num(c.instructorId) === st.instructorId);
        });
        if (st.classId !== null && !classes.some(function (c) { return c.id === st.classId; })) st.classId = null;
        optionList($('anClass'), classes.map(function (c) { return { id: c.id, name: c.name }; }), st.classId, 'Semua kelas');
        $('anGran').value = st.gran;
        document.querySelectorAll('[data-preset]').forEach(function (b) {
            var on = b.getAttribute('data-preset') === st.preset;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var custom = $('anCustom');
        custom.hidden = st.preset !== 'custom';
        if (st.preset === 'custom') { $('anFrom').value = st.from; $('anTo').value = st.to; }
    }

    function names() {
        var d = ctl.data, out = { course: {}, branch: {}, class: {}, instructor: {} };
        d.courses.forEach(function (c) { out.course[c.id] = c.title; });
        d.branches.forEach(function (b) { out.branch[b.id] = b.name; });
        d.classes.forEach(function (c) { out.class[c.id] = c.name; });
        d.instructors.forEach(function (u) { out.instructor[u.id] = u.name; });
        return out;
    }

    function setBusy(on) { var m = $('anMain'); if (m) m.classList.toggle('is-busy', on); }

    function recompute() {
        var st = ctl.state, today = todayKey();
        var range = resolveRange(st, today, ctl.events);
        var note = $('anNotice');
        if (!range.from || !range.to || range.from > range.to) {
            note.hidden = false;
            note.textContent = 'Tanggal "dari" tidak boleh setelah tanggal "sampai".';
            ctl.view = null;
            return;
        }
        if (diffDays(range.from, range.to) > 365 * 5) {
            note.hidden = false;
            note.textContent = 'Rentang maksimal 5 tahun.';
            ctl.view = null;
            return;
        }
        note.hidden = true;
        var f = { from: range.from, to: range.to, gran: st.gran, branchId: st.branchId, courseId: st.courseId, classId: st.classId, instructorId: st.instructorId };
        var cur = compute(ctl.events, f);
        var prev = null;
        if (st.preset !== 'all') {
            var pr = previousRange(range);
            prev = compute(ctl.events, Object.assign({}, f, { from: pr.from, to: pr.to, gran: cur.gran })).totals;
        }
        ctl.view = { f: f, cur: cur, prev: prev, rows: breakdown(ctl.events, f, st.by, names()) };
    }

    // ---------- KPI ----------
    var KPI = [
        { key: 'baru', label: 'Siswa baru', color: COLORS.baru, good: 'up', pct: false },
        { key: 'lulus', label: 'Siswa lulus', color: COLORS.lulus, good: 'up', pct: false },
        { key: 'ratio', label: 'Tepat waktu', color: COLORS.ontime, good: 'up', pct: true },
        { key: 'resched', label: 'Reschedule', color: COLORS.resched, good: 'down', pct: false },
        { key: 'cancel', label: 'Batal', color: COLORS.cancel, good: 'down', pct: false }
    ];
    function deltaInfo(k, cur, prev) {
        if (!prev) return { cls: 'is-flat', icon: 'dash', text: 'Seluruh periode' };
        var c = k.pct ? cur.totals.ratio : cur.totals[k.key];
        var p = k.pct ? prev.ratio : prev[k.key];
        if (c === null || p === null) return { cls: 'is-flat', icon: 'dash', text: p === null && k.pct ? 'Belum ada pembanding' : '–' };
        var diff = c - p;
        if (Math.abs(diff) < 1e-9) return { cls: 'is-flat', icon: 'dash', text: 'Sama dengan periode sebelumnya' };
        var up = diff > 0, good = (k.good === 'up') === up;
        var text;
        if (k.pct) text = (up ? '+' : '−') + (Math.round(Math.abs(diff) * 10) / 10).toLocaleString('id-ID') + ' poin';
        else if (p === 0) text = '+' + fmtInt(diff) + ' dari 0';
        else text = (up ? '+' : '−') + Math.round(Math.abs(diff) / p * 100) + '% (' + fmtInt(p) + ' → ' + fmtInt(c) + ')';
        return { cls: good ? 'is-good' : 'is-bad', icon: up ? 'arrow-up-right' : 'arrow-down-right', text: text };
    }
    function renderKpis() {
        var box = $('anKpis'), v = ctl.view;
        box.innerHTML = '';
        if (!v) return;
        KPI.forEach(function (k) {
            var value = k.pct ? fmtPct(v.cur.totals.ratio) : fmtInt(v.cur.totals[k.key]);
            var series = k.pct ? v.cur.series.ratio : v.cur.series[k.key];
            var d = deltaInfo(k, v.cur, v.prev);
            var card = el('article', 'an-kpi');
            var head = el('div', 'an-kpi-head');
            var dot = el('span', 'an-dot'); dot.style.background = k.color; dot.setAttribute('aria-hidden', 'true');
            head.appendChild(dot); head.appendChild(el('span', 'an-kpi-label', k.label));
            card.appendChild(head);
            var row = el('div', 'an-kpi-row');
            row.appendChild(el('div', 'an-kpi-value', value));
            row.appendChild(sparkline(series, k.color));
            card.appendChild(row);
            var dl = el('div', 'an-kpi-delta ' + d.cls);
            var ic = document.createElement('i'); ic.className = 'bi bi-' + d.icon; ic.setAttribute('aria-hidden', 'true');
            dl.appendChild(ic); dl.appendChild(el('span', '', d.text));
            card.appendChild(dl);
            if (k.pct) card.appendChild(el('div', 'an-kpi-sub', fmtInt(v.cur.totals.ontime) + ' dari ' + fmtInt(v.cur.totals.den) + ' sesi'));
            box.appendChild(card);
        });
    }

    // ---------- Kartu grafik ----------
    function legend(host, items) {
        host.innerHTML = '';
        items.forEach(function (it) {
            var li = el('span', 'an-legend-item');
            var key = el('span', 'an-legend-key'); key.style.background = it.color; key.setAttribute('aria-hidden', 'true');
            li.appendChild(key); li.appendChild(el('span', '', it.name));
            host.appendChild(li);
        });
    }
    function summaryLine() {
        var v = ctl.view, st = ctl.state;
        if (!v) return '';
        var gran = { day: 'per hari', week: 'per minggu', month: 'per bulan' }[v.cur.gran];
        var parts = [fmtDayYear(v.f.from) + ' – ' + fmtDayYear(v.f.to), gran];
        function pick(id, list, key, label) { if (st[id] === null) return; var it = list.filter(function (x) { return x.id === st[id]; })[0]; if (it) parts.push(it[key] || it.name || it.title || label); }
        pick('branchId', ctl.data.branches, 'name'); pick('courseId', ctl.data.courses, 'title');
        pick('classId', ctl.data.classes, 'name'); pick('instructorId', ctl.data.instructors, 'name');
        if (parts.length === 2) parts.push('Semua cabang, kursus, kelas, dan tentor');
        return parts.join(' · ');
    }

    function renderCharts() {
        var v = ctl.view;
        $('anSummary').textContent = summaryLine();
        if (!v) {
            ['anChartPeople', 'anChartRatio', 'anChartMove', 'anRank'].forEach(function (id) { emptyNote($(id), 'Periksa pengaturan tanggal pada filter.'); });
            return;
        }
        var labels = v.cur.buckets.map(function (b) { return b.label; });
        var longs = v.cur.buckets.map(function (b) { return b.long; });
        var s = v.cur.series, t = v.cur.totals;

        // 1. Siswa baru dan lulus
        legend($('anLegendPeople'), [{ name: 'Siswa baru', color: COLORS.baru }, { name: 'Siswa lulus', color: COLORS.lulus }]);
        lineChart($('anChartPeople'), {
            labels: labels, longLabels: longs, aria: 'Grafik garis siswa baru dan siswa lulus per periode. Data lengkap ada pada tampilan tabel.',
            series: [{ name: 'Siswa baru', color: COLORS.baru, values: s.baru }, { name: 'Siswa lulus', color: COLORS.lulus, values: s.lulus }],
            empty: 'Belum ada siswa baru atau lulus pada filter ini.'
        });
        fillTable($('anTablePeople'), ['Periode', 'Siswa baru', 'Siswa lulus'],
            v.cur.buckets.map(function (b, i) { return [b.long, fmtInt(s.baru[i]), fmtInt(s.lulus[i])]; }), 'Siswa baru dan siswa lulus per periode');

        // 2. Ketepatan waktu: angka utama, komposisi, dan tren
        $('anRatioValue').textContent = fmtPct(t.ratio);
        $('anRatioSub').textContent = t.den ? fmtInt(t.ontime) + ' dari ' + fmtInt(t.den) + ' sesi tepat waktu' : 'Belum ada sesi yang selesai atau berubah pada filter ini';
        var fill = $('anMeterFill'); fill.style.width = (t.ratio === null ? 0 : t.ratio) + '%';
        $('anMeter').setAttribute('aria-valuenow', t.ratio === null ? '0' : String(Math.round(t.ratio)));
        var comp = [
            { name: 'Tepat waktu', color: COLORS.ontime, v: t.ontime },
            { name: 'Reschedule', color: COLORS.resched, v: t.resched },
            { name: 'Batal', color: COLORS.cancel, v: t.cancel },
            { name: 'Tidak hadir', color: COLORS.noshow, v: t.noshow }
        ];
        var bar = $('anCompBar'); bar.innerHTML = '';
        comp.forEach(function (c) {
            if (!c.v) return;
            var seg = el('span', 'an-seg'); seg.style.background = c.color; seg.style.flexGrow = String(c.v);
            seg.title = c.name + ': ' + fmtInt(c.v);
            bar.appendChild(seg);
        });
        var list = $('anCompList'); list.innerHTML = '';
        comp.forEach(function (c) {
            var li = el('li', 'an-comp-item');
            var key = el('span', 'an-legend-key'); key.style.background = c.color; key.setAttribute('aria-hidden', 'true');
            li.appendChild(key);
            li.appendChild(el('span', 'an-comp-name', c.name));
            li.appendChild(el('strong', '', fmtInt(c.v)));
            li.appendChild(el('span', 'an-comp-pct', t.den ? Math.round(c.v / t.den * 100) + '%' : '–'));
            list.appendChild(li);
        });
        lineChart($('anChartRatio'), {
            labels: labels, longLabels: longs, percent: true, height: 220,
            aria: 'Grafik garis persentase kelas tepat waktu per periode. Data lengkap ada pada tampilan tabel.',
            series: [{ name: 'Tepat waktu', color: COLORS.ontime, values: s.ratio }],
            empty: 'Belum ada sesi yang selesai atau berubah pada filter ini.'
        });
        fillTable($('anTableRatio'), ['Periode', 'Tepat waktu', 'Reschedule', 'Batal', 'Tidak hadir', 'Rasio'],
            v.cur.buckets.map(function (b, i) { return [b.long, fmtInt(s.ontime[i]), fmtInt(s.resched[i]), fmtInt(s.cancel[i]), fmtInt(s.noshow[i]), fmtPct(s.ratio[i])]; }),
            'Ketepatan waktu kelas per periode');

        // 3. Reschedule dan batal
        legend($('anLegendMove'), [{ name: 'Reschedule', color: COLORS.resched }, { name: 'Batal', color: COLORS.cancel }]);
        barChart($('anChartMove'), {
            labels: labels, longLabels: longs, aria: 'Grafik batang reschedule dan batal per periode. Data lengkap ada pada tampilan tabel.',
            series: [{ name: 'Reschedule', color: COLORS.resched, values: s.resched }, { name: 'Batal', color: COLORS.cancel, values: s.cancel }],
            empty: 'Tidak ada reschedule atau pembatalan pada filter ini.'
        });
        fillTable($('anTableMove'), ['Periode', 'Reschedule', 'Batal'],
            v.cur.buckets.map(function (b, i) { return [b.long, fmtInt(s.resched[i]), fmtInt(s.cancel[i])]; }), 'Reschedule dan batal per periode');

        renderRank();
    }

    function renderRank() {
        var v = ctl.view, host = $('anRank');
        var label = { course: 'kursus', branch: 'cabang', class: 'kelas', instructor: 'tentor' }[ctl.state.by];
        document.querySelectorAll('[data-by]').forEach(function (b) {
            var on = b.getAttribute('data-by') === ctl.state.by;
            b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        $('anRankTitle').textContent = 'Ketepatan waktu per ' + label;
        host.innerHTML = '';
        if (!v || !v.rows.length) {
            emptyNote(host, 'Belum ada sesi selesai atau berubah pada filter ini.');
            fillTable($('anTableRank'), ['Nama', 'Sesi', 'Tepat waktu', 'Rasio'], [], 'Ketepatan waktu per ' + label);
            $('anRankMore').hidden = true;
            return;
        }
        var pages = pageState();
        var rSig = ctl.state.by + '|' + v.rows.length + '|' + (v.rows[0] ? v.rows[0].name : '') + '|' + (v.rows[v.rows.length - 1] ? v.rows[v.rows.length - 1].name : '');
        var rPage = 1;
        if (pages) {
            if (pages.anRank_sig !== rSig) { pages.anRank_sig = rSig; pages.anRank = 1; }
            rPage = pages.anRank || 1;
        }
        var pg = (root.ELIPS && root.ELIPS.pagination)
            ? root.ELIPS.pagination.normalize({ page: rPage, pageSize: 20, total: v.rows.length })
            : null;
        if (pg) rPage = pg.page;
        var ul = el('ul', 'an-rank-list');
        v.rows.slice((rPage - 1) * 20, rPage * 20).forEach(function (r) {
            var li = el('li', 'an-rank-row');
            li.appendChild(el('span', 'an-rank-name', r.name));
            var track = el('span', 'an-rank-track');
            track.setAttribute('role', 'img');
            track.setAttribute('aria-label', r.name + ': ' + fmtPct(r.ratio) + ' tepat waktu dari ' + r.den + ' sesi');
            var fill = el('span', 'an-rank-fill'); fill.style.width = Math.max(1, r.ratio) + '%';
            track.appendChild(fill);
            li.appendChild(track);
            li.appendChild(el('strong', 'an-rank-val', fmtPct(r.ratio)));
            li.appendChild(el('span', 'an-rank-n', fmtInt(r.den) + ' sesi'));
            ul.appendChild(li);
        });
        host.appendChild(ul);
        if (pg && root.ELIPS.pagination) {
            if (pages) pages.anRank = rPage;
            root.ELIPS.pagination.render(pagerFor(host), pg, function (next) {
                if (pages) pages.anRank = next;
                renderRank();
            });
        }
        var more = $('anRankMore');
        if (more) more.hidden = true;
        fillTable($('anTableRank'), ['Nama', 'Sesi', 'Tepat waktu', 'Rasio'],
            v.rows.map(function (r) { return [r.name, fmtInt(r.den), fmtInt(r.ontime), fmtPct(r.ratio)]; }), 'Ketepatan waktu per ' + label);
    }

    function renderAll() {
        setBusy(true);
        recompute();
        fillFilters();
        renderKpis();
        renderCharts();
        writeState(ctl.state);
        setBusy(false);
    }

    function onResize() {
        if (!ctl || !ctl.view) return;
        cancelAnimationFrame(ctl.raf);
        ctl.raf = requestAnimationFrame(renderCharts);
    }

    function bind() {
        var st = ctl.state;
        document.querySelectorAll('[data-preset]').forEach(function (b) {
            b.addEventListener('click', function () {
                st.preset = b.getAttribute('data-preset');
                if (st.preset === 'custom' && (!st.from || !st.to)) {
                    var today = todayKey();
                    st.to = today; st.from = addDays(today, -29);
                }
                renderAll();
            });
        });
        function onSelect(id, key) {
            $(id).addEventListener('change', function () {
                var raw = this.value;
                st[key] = raw === '' ? null : Number(raw);
                renderAll();
            });
        }
        onSelect('anBranch', 'branchId'); onSelect('anCourse', 'courseId'); onSelect('anClass', 'classId'); onSelect('anInstructor', 'instructorId');
        $('anGran').addEventListener('change', function () { st.gran = this.value; renderAll(); });
        $('anFrom').addEventListener('change', function () { st.from = this.value; renderAll(); });
        $('anTo').addEventListener('change', function () { st.to = this.value; renderAll(); });
        $('anReset').addEventListener('click', function () {
            ctl.state = Object.assign({}, readStateDefaults());
            st = ctl.state;
            renderAll();
        });
        document.querySelectorAll('[data-by]').forEach(function (b) {
            b.addEventListener('click', function () {
                ctl.state.by = b.getAttribute('data-by'); ctl.state.showAll = false;
                ctl.view.rows = breakdown(ctl.events, ctl.view.f, ctl.state.by, names());
                renderRank(); writeState(ctl.state);
            });
        });
        $('anRankMore').addEventListener('click', function () { ctl.state.showAll = !ctl.state.showAll; renderRank(); });
        document.querySelectorAll('[data-toggle-table]').forEach(function (b) {
            b.addEventListener('click', function () {
                var card = b.closest('.an-card');
                var on = card.classList.toggle('is-table');
                b.setAttribute('aria-pressed', on ? 'true' : 'false');
                b.querySelector('span').textContent = on ? 'Grafik' : 'Tabel';
                b.querySelector('i').className = 'bi bi-' + (on ? 'bar-chart-line' : 'table');
                if (!on) renderCharts();
            });
        });
        window.addEventListener('resize', onResize);
    }
    function readStateDefaults() {
        return { preset: '30', from: '', to: '', gran: 'auto', branchId: null, courseId: null, classId: null, instructorId: null, by: 'course', showAll: false };
    }

    var api = {
        // Dipanggil dari dashboard.js saat halaman siap.
        init: function (data) {
            if (!$('anMain')) return;
            ctl = { state: readState(), data: data || loadData(), events: null, view: null, raf: 0 };
            ctl.events = buildEvents({ classes: ctl.data.classes, enrollments: ctl.data.enrollments, certificates: ctl.data.certificates, sessions: ctl.data.sessions });
            bind();
            renderAll();
        },
        // Dipakai pengujian: ganti data lalu gambar ulang.
        setData: function (data) {
            ctl.data = data;
            ctl.events = buildEvents({ classes: data.classes, enrollments: data.enrollments, certificates: data.certificates, sessions: data.sessions });
            renderAll();
        },
        // Fungsi murni untuk pengujian.
        _t: { buildEvents: buildEvents, compute: compute, breakdown: breakdown, buildBuckets: buildBuckets, autoGran: autoGran, resolveRange: resolveRange, previousRange: previousRange, isoToKey: isoToKey, niceTicks: niceTicks }
    };
    root.DashAnalytics = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);