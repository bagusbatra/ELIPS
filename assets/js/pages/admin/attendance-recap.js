// Direktori: assets/js/pages/admin/attendance-recap.js
// ELIPS LMS - skrip halaman admin/attendance-recap.php (Rekap Absensi)
// Satu panggilan attendance.board memuat ringkasan per karyawan, status harian, dan jam masuk vs jadwal.
// Tampilan: tabel ringkasan (A), kalender kehadiran karyawan x tanggal (B), grafik jam masuk (E).
document.addEventListener('DOMContentLoaded', function () {
    var user = ELIPS.getSessionUser();
    if (!user || !(user.role === 'admin' || window.ELIPS_PAGE_GRANTED)) return;

    var $ = function (id) { return document.getElementById(id); };
    var esc = function (v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); };

    var DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    var DAY1 = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
    var DAY3 = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    var MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var MAX_DAYS = 62;
    // Kode sel kalender per status harian
    var CODE = {
        ok: { c: 'H', label: 'Hadir tepat waktu' }, late: { c: 'T', label: 'Terlambat' }, early: { c: 'P', label: 'Pulang cepat' },
        missing_out: { c: 'L', label: 'Lupa absen pulang' }, absent: { c: 'A', label: 'Alpa' }, leave: { c: 'I', label: 'Izin (cuti disetujui)' },
        scheduled: { c: '·', label: 'Terjadwal' }
    };
    var ISSUES = { late: 'Terlambat', early: 'Pulang cepat', missingOut: 'Lupa pulang', absent: 'Alpa' };

    var state = { range: 'month', anchor: '', from: '', to: '', branch: 0, role: '', q: '', issue: '', view: 'table', sort: 'name', sel: 0, selDate: '' };
    var data = null;
    var byId = {};
    var branchName = {};
    var branchKey = '';
    var page = 1;
    var pageSize = 20;
    var pagination = { page: 1, pageSize: 20, total: 0, totalPages: 1 };

    // ---------- tanggal ----------
    function parseDate(s) { var p = String(s).split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
    function fmtDate(d) {
        var m = d.getMonth() + 1, day = d.getDate();
        return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
    }
    function addDays(s, n) { var d = parseDate(s); d.setDate(d.getDate() + n); return fmtDate(d); }
    function mondayOf(s) { var d = parseDate(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fmtDate(d); }
    function monthStart(s) { var d = parseDate(s); return fmtDate(new Date(d.getFullYear(), d.getMonth(), 1)); }
    function monthEnd(s) { var d = parseDate(s); return fmtDate(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
    function diffDays(a, b) { return Math.round((parseDate(b) - parseDate(a)) / 86400000); }
    function shortDate(s) { var d = parseDate(s); return d.getDate() + ' ' + MON3[d.getMonth()]; }
    function longDate(s) { var d = parseDate(s); return DAY3[d.getDay()] + ', ' + d.getDate() + ' ' + MON3[d.getMonth()] + ' ' + d.getFullYear(); }
    function isWeekend(s) { var g = parseDate(s).getDay(); return g === 0 || g === 6; }
    function todayStr() { return (data && data.today) || fmtDate(new Date()); }

    function currentRange() {
        if (state.range === 'month') return { from: monthStart(state.anchor), to: monthEnd(state.anchor) };
        if (state.range === 'custom') return { from: state.from, to: state.to };
        var from = mondayOf(state.anchor);
        return { from: from, to: addDays(from, 6) };
    }

    // ---------- format ----------
    function fmtDur(min) {
        min = Math.round(min || 0);
        if (min <= 0) return '0';
        var h = Math.floor(min / 60), m = min % 60;
        if (!h) return m + ' m';
        return h + ' j' + (m ? ' ' + m + ' m' : '');
    }
    function fmtHours(min) { return Math.round((min || 0) / 60).toLocaleString('id-ID') + ' jam'; }
    function pctText(p) { return p === null || p === undefined ? '–' : p + '%'; }
    function roleLabel(s) { return (s.role === 'admin' ? 'Admin' : 'Karyawan') + (s.division ? ' · ' + s.division : ''); }
    function initials(name) { return esc(String(name || 'U').trim().substring(0, 2).toUpperCase()); }
    function branchLabel(id) { return id > 0 ? (branchName[id] || 'Cabang #' + id) : 'Tanpa cabang'; }
    function staffBranchText(s) {
        if (!s.branchIds.length) return '<span class="ar-dim">Tanpa shift</span>';
        var t = esc(branchLabel(s.mainBranchId));
        if (s.branchIds.length > 1) t += ' <span class="ar-plus">+' + (s.branchIds.length - 1) + '</span>';
        return t;
    }

    // ---------- API ----------
    function boardPayload(extra) {
        var r = currentRange();
        var p = {
            from: r.from, to: r.to, branchId: state.branch, role: state.role,
            q: state.q.trim(), issue: state.issue, sort: state.sort,
            page: page, pageSize: pageSize
        };
        if (extra) Object.keys(extra).forEach(function (k) { p[k] = extra[k]; });
        return p;
    }
    function load(keepSel) {
        var res = ELIPS.api.call('attendance.board', boardPayload());
        if (!res || !res.ok) {
            ELIPS.toast((res && res.message) || 'Gagal memuat rekap absensi.', 'error');
            return;
        }
        data = res.data;
        pagination = data.pagination || { page: page, pageSize: pageSize, total: data.staff.length, totalPages: 1 };
        page = pagination.page || page;
        byId = {};
        data.staff.forEach(function (s) { byId[s.id] = s; if (Array.isArray(s.days)) s.days = {}; });
        branchName = {};
        data.branches.forEach(function (b) { branchName[b.id] = b.name; });
        if (!keepSel || !byId[state.sel]) { state.sel = 0; state.selDate = ''; }
        renderBranchOptions();
        renderAll();
    }
    function allFilteredStaff() {
        var res = ELIPS.api.call('attendance.board', boardPayload({ all: 1 }));
        return (res && res.ok && res.data && Array.isArray(res.data.staff)) ? res.data.staff : data.staff;
    }

    function renderBranchOptions() {
        var key = data.branches.map(function (b) { return b.id + ':' + b.name + ':' + b.status; }).join('|');
        if (key === branchKey) return;
        branchKey = key;
        var sel = $('arBranch');
        var html = '<option value="0">Semua cabang</option>';
        data.branches.forEach(function (b) {
            html += '<option value="' + b.id + '">' + esc(b.name) + (b.status === 'active' ? '' : ' (nonaktif)') + '</option>';
        });
        html += '<option value="-1">Tanpa cabang (tanpa shift)</option>';
        sel.innerHTML = html;
        sel.value = String(state.branch);
    }

    // ---------- turunan ----------
    function visibleStaff() { return data.staff; }

    // ---------- render ----------
    function renderAll() {
        renderBar();
        renderStats();
        renderMain();
        renderDetail();
    }

    function renderBar() {
        var r = currentRange();
        var d = parseDate(r.from);
        if (state.range === 'month') {
            $('arTitle').textContent = MONTHS[d.getMonth()] + ' ' + d.getFullYear();
            $('arSub').textContent = shortDate(r.from) + ' – ' + shortDate(r.to);
        } else {
            $('arTitle').textContent = shortDate(r.from) + ' – ' + shortDate(r.to) + ' ' + parseDate(r.to).getFullYear();
            $('arSub').textContent = state.range === 'week' ? 'Senin – Minggu' : (diffDays(r.from, r.to) + 1) + ' hari';
        }
        Array.prototype.forEach.call($('arRange').querySelectorAll('.us-tab'), function (b) {
            var on = b.getAttribute('data-range') === state.range;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        $('arCustom').hidden = state.range !== 'custom';
        $('arFrom').value = r.from;
        $('arTo').value = r.to;
        Array.prototype.forEach.call($('arView').querySelectorAll('.us-tab'), function (b) {
            var on = b.getAttribute('data-view') === state.view;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
    }

    function stat(tone, icon, label, value, sub, issue) {
        var tag = issue ? 'button type="button"' : 'div';
        var close = issue ? 'button' : 'div';
        var on = issue && state.issue === issue;
        return '<' + tag + ' class="us-stat ar-stat' + (on ? ' is-active' : '') + '"' + (issue ? ' data-issue="' + issue + '" aria-pressed="' + (on ? 'true' : 'false') + '"' : '') + '>' +
            '<span class="us-stat-icon" data-tone="ar-' + tone + '"><i class="bi ' + icon + '"></i></span>' +
            '<span class="us-stat-body"><span class="us-stat-label">' + esc(label) + '</span>' +
            '<span class="us-stat-value">' + esc(value) + '</span><span class="us-stat-sub">' + esc(sub) + '</span></span></' + close + '>';
    }

    function renderStats() {
        var t = data.totals;
        var avg = t.present ? fmtDur(Math.round(t.workMinutes / t.present)) + ' / hari hadir' : 'belum ada data';
        $('arStats').innerHTML =
            stat('ok', 'bi-person-check', 'Hadir', t.present, 'Kehadiran ' + pctText(t.pct) + (t.leave ? ' · ' + t.leave + ' izin' : '')) +
            stat('warn', 'bi-alarm', 'Terlambat', t.late, 'lewat toleransi ' + data.rule.lateGrace + ' menit', 'late') +
            stat('warn', 'bi-box-arrow-left', 'Pulang cepat', t.early, 'sebelum jam selesai', 'early') +
            stat('purple', 'bi-question-circle', 'Lupa pulang', t.missingOut, 'tanpa absen pulang', 'missingOut') +
            stat('bad', 'bi-person-x', 'Alpa', t.absent, 'ada shift, tidak hadir', 'absent') +
            stat('info', 'bi-clock-history', 'Jam kerja', fmtHours(t.workMinutes), avg);
    }

    function renderPager() {
        var pager = $('arPager');
        if (!pager) return;
        var total = Number((pagination && pagination.total) || 0);
        var pages = Math.max(1, Number((pagination && pagination.totalPages) || 1));
        var p = Number((pagination && pagination.page) || page || 1);
        if (!total) { pager.innerHTML = ''; return; }
        if (pages <= 1) { pager.innerHTML = '<span class="us-count">Menampilkan semua ' + total + '</span>'; return; }
        var from = (p - 1) * pageSize + 1;
        var to = Math.min(total, p * pageSize);
        pager.innerHTML = '<span class="us-count">Menampilkan ' + from + '-' + to + ' dari ' + total + ' karyawan</span><span class="lm-pages">' +
            '<button type="button" class="btn btn-outline" data-page="' + (p - 1) + '"' + (p <= 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya"><i class="bi bi-chevron-left"></i></button>' +
            '<b>' + p + ' / ' + pages + '</b>' +
            '<button type="button" class="btn btn-outline" data-page="' + (p + 1) + '"' + (p >= pages ? ' disabled' : '') + ' aria-label="Halaman berikutnya"><i class="bi bi-chevron-right"></i></button></span>';
    }

    function renderMain() {
        var list = visibleStaff();
        var total = Number((pagination && pagination.total) || list.length);
        var staffTotal = Number(data.staffTotal || total);
        $('arCount').textContent = list.length + ' dari ' + total + ' karyawan' + (total !== staffTotal ? ' (total ' + staffTotal + ')' : '');
        var note = $('arFilterNote');
        if (state.issue) {
            note.hidden = false;
            note.innerHTML = 'Menampilkan karyawan dengan <b>' + esc(ISSUES[state.issue]) + '</b>. <button type="button" class="ar-link" id="arClearIssue">Hapus filter</button>';
        } else {
            note.hidden = true;
        }
        $('arTable').hidden = state.view !== 'table';
        $('arCal').hidden = state.view !== 'cal';
        $('arHint').textContent = state.view === 'table'
            ? 'Klik baris karyawan untuk melihat grafik jam masuk dan rincian harian.'
            : 'Klik sel untuk melihat rincian karyawan pada tanggal itu. Kode: H hadir · T terlambat · P pulang cepat · L lupa pulang · A alpa · I izin.';
        if (state.view === 'table') renderTable(list); else renderCal(list);
        renderPager();
    }

    function renderTable(list) {
        if (!list.length) { $('arTable').innerHTML = emptyHtml(); return; }
        var html = '<table class="rp-table ar-table"><thead><tr>' +
            '<th>Karyawan</th><th>Cabang</th><th class="ar-n">Hadir</th><th class="ar-n">Terlambat</th><th class="ar-n">Pulang cepat</th>' +
            '<th class="ar-n">Lupa pulang</th><th class="ar-n">Alpa</th><th class="ar-n">Izin</th><th class="ar-n">Jam kerja</th><th>Kehadiran</th></tr></thead><tbody>';
        list.forEach(function (s) {
            html += '<tr class="ar-row' + (s.id === state.sel ? ' is-sel' : '') + '" data-uid="' + s.id + '" tabindex="0" role="button" aria-label="Rincian ' + esc(s.name) + '">' +
                '<td><div class="ar-who"><div class="dashboard-avatar us-avatar">' + initials(s.name) + '</div><div><b>' + esc(s.name) + '</b><small>' + esc(roleLabel(s)) + '</small></div></div></td>' +
                '<td>' + staffBranchText(s) + '</td>' +
                numCell(s.present, '') + numCell(s.late, 'is-warn', s.lateMinutes ? s.lateMinutes + ' m' : '') + numCell(s.early, 'is-warn') +
                numCell(s.missingOut, 'is-purple') + numCell(s.absent, 'is-bad') + numCell(s.leave, 'is-info') +
                '<td class="ar-n">' + (s.workMinutes ? esc(fmtDur(s.workMinutes)) : '<span class="ar-dim">0</span>') + '</td>' +
                '<td>' + pctBar(s.pct) + '</td></tr>';
        });
        $('arTable').innerHTML = html + '</tbody></table>';
    }
    function numCell(n, cls, sub) {
        if (!n) return '<td class="ar-n"><span class="ar-dim">0</span></td>';
        return '<td class="ar-n"><span class="ar-num ' + cls + '">' + n + '</span>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</td>';
    }
    function pctBar(p) {
        if (p === null || p === undefined) return '<span class="ar-dim">–</span>';
        var tone = p >= 95 ? 'ok' : (p >= 85 ? 'warn' : 'bad');
        return '<div class="ar-pct"><span class="ar-bar"><i class="is-' + tone + '" style="width:' + Math.max(3, p) + '%"></i></span><b>' + p + '%</b></div>';
    }
    function emptyHtml() {
        var msg = Number(data.staffTotal || 0) > 0 ? 'Tidak ada karyawan yang cocok dengan filter.' : 'Belum ada karyawan pada filter ini.';
        return '<div class="ar-empty"><i class="bi bi-inbox"></i><p>' + msg + '</p></div>';
    }

    // ---------- kalender kehadiran ----------
    function dayTitle(s, date, d) {
        var t = s.name + ' · ' + longDate(date);
        if (!d) return t + ' · tidak ada jadwal';
        t += ' · ' + (CODE[d.s] ? CODE[d.s].label : '');
        if (d.in) t += ' · masuk ' + d.in + (d.late ? ' (terlambat ' + d.late + ' m)' : '') + ' · pulang ' + (d.out || '–');
        if (d.early) t += ' · pulang cepat';
        if (d.missOut) t += ' · lupa absen pulang';
        if (d.st) t += ' · jadwal ' + d.st + '–' + d.en;
        return t;
    }
    function renderCal(list) {
        if (!list.length) { $('arCal').innerHTML = emptyHtml(); return; }
        var week = data.dates.length <= 7;
        var today = todayStr();
        var html = '<div class="ar-calscroll"><table class="ar-cal' + (week ? ' is-week' : '') + '"><thead><tr><th class="ar-cal-who">Karyawan</th>';
        data.dates.forEach(function (d) {
            var g = parseDate(d).getDay();
            html += '<th class="ar-cal-d' + (isWeekend(d) ? ' is-we' : '') + (d === today ? ' is-today' : '') + '" title="' + esc(longDate(d)) + '">' +
                '<span>' + (week ? DAY3[g] : DAY1[g]) + '</span><b>' + parseDate(d).getDate() + '</b></th>';
        });
        html += '<th class="ar-cal-sum">H</th><th class="ar-cal-sum">T</th><th class="ar-cal-sum">A</th><th class="ar-cal-sum">%</th></tr></thead><tbody>';
        list.forEach(function (s) {
            html += '<tr class="' + (s.id === state.sel ? 'is-sel' : '') + '"><th class="ar-cal-who"><button type="button" class="ar-who-btn" data-uid="' + s.id + '">' +
                '<span class="ar-mini-av">' + initials(s.name) + '</span><span class="ar-who-t"><b>' + esc(s.name) + '</b><small>' + esc(branchLabel(s.mainBranchId)) + '</small></span></button></th>';
            data.dates.forEach(function (date) {
                var d = s.days[date];
                var cls = 'ar-c';
                var txt = '';
                if (d) {
                    cls += ' is-' + d.s;
                    txt = (CODE[d.s] || { c: '' }).c;
                    if (d.open) cls += ' is-open';
                } else {
                    cls += ' is-none';
                }
                if (date === today) cls += ' is-today';
                if (isWeekend(date)) cls += ' is-we';
                if (s.id === state.sel && date === state.selDate) cls += ' is-pick';
                var sub = week && d && d.in ? '<small>' + esc(d.in) + '</small>' : '';
                html += '<td><button type="button" class="' + cls + '" data-uid="' + s.id + '" data-date="' + date + '" title="' + esc(dayTitle(s, date, d)) + '">' + txt + sub + '</button></td>';
            });
            html += '<td class="ar-cal-n">' + s.present + '</td><td class="ar-cal-n' + (s.late ? ' is-warn' : '') + '">' + s.late + '</td>' +
                '<td class="ar-cal-n' + (s.absent ? ' is-bad' : '') + '">' + s.absent + '</td><td class="ar-cal-n"><b>' + pctText(s.pct) + '</b></td></tr>';
        });
        html += '</tbody></table></div><div class="ar-legend" aria-label="Keterangan kode">';
        [['ok', 'H Hadir'], ['late', 'T Terlambat'], ['early', 'P Pulang cepat'], ['missing_out', 'L Lupa pulang'], ['absent', 'A Alpa'], ['leave', 'I Izin'], ['scheduled', '· Terjadwal']].forEach(function (x) {
            html += '<span class="ar-key"><i class="ar-c is-' + x[0] + '"></i>' + esc(x[1]) + '</span>';
        });
        $('arCal').innerHTML = html + '</div>';
    }

    // ---------- rincian karyawan: grafik jam masuk + tabel harian ----------
    function dayChips(d) {
        var out = [];
        if (d.s === 'absent') out.push(['bad', 'Alpa']);
        else if (d.s === 'leave') out.push(['info', 'Izin']);
        else if (d.s === 'scheduled') out.push(['mute', 'Terjadwal']);
        else {
            if (d.late) out.push(['warn', 'Terlambat ' + d.late + ' m']);
            else out.push(['ok', 'Tepat waktu']);
            if (d.early) out.push(['warn', 'Pulang cepat']);
            if (d.missOut) out.push(['purple', 'Lupa pulang']);
            if (d.open) out.push(['mute', 'Belum pulang']);
        }
        return out.map(function (c) { return '<span class="ar-chip is-' + c[0] + '">' + esc(c[1]) + '</span>'; }).join(' ');
    }
    function toMin(hm) { var p = String(hm).split(':'); return Number(p[0]) * 60 + Number(p[1] || 0); }
    function fmtDev(v) { return (v > 0 ? '+' : (v < 0 ? '−' : '')) + Math.abs(v); }

    function chartSvg(s) {
        var grace = data.rule.lateGrace;
        var pts = [];
        data.dates.forEach(function (date, i) {
            var d = s.days[date];
            if (d && d.in) pts.push({ i: i, date: date, dev: d.inMin - toMin(d.st), d: d });
        });
        if (!pts.length) return '<div class="ar-empty ar-empty-sm"><i class="bi bi-graph-up"></i><p>Belum ada absen masuk pada periode ini.</p></div>';
        var lo = Math.min(-30, Math.min.apply(null, pts.map(function (p) { return p.dev; })));
        var hi = Math.max(grace + 20, Math.max.apply(null, pts.map(function (p) { return p.dev; })));
        lo = Math.max(-180, Math.floor(lo / 30) * 30);
        hi = Math.min(360, Math.ceil(hi / 30) * 30);
        var n = data.dates.length, step = n <= 7 ? 64 : (n <= 16 ? 40 : 26);
        var L = 46, T = 14, H = 188, B = 34, W = L + n * step + 12;
        var y = function (v) { return T + (hi - v) * H / (hi - lo); };
        var svg = '<svg class="ar-chart" viewBox="0 0 ' + W + ' ' + (T + H + B) + '" width="' + W + '" height="' + (T + H + B) + '" role="img" aria-label="Selisih jam masuk terhadap jadwal">';
        svg += '<rect x="' + L + '" y="' + y(grace) + '" width="' + (n * step) + '" height="' + (y(0) - y(grace)) + '" class="ar-tol"/>';
        var ticks = [lo, 0, grace, hi].filter(function (v, i, a) { return a.indexOf(v) === i; });
        for (var t = Math.ceil(lo / 60) * 60; t <= hi; t += 60) if (ticks.indexOf(t) < 0) ticks.push(t);
        ticks.forEach(function (v) {
            svg += '<line x1="' + L + '" x2="' + (L + n * step) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="' + (v === 0 ? 'ar-zero' : (v === grace ? 'ar-grace' : 'ar-grid')) + '"/>' +
                '<text x="' + (L - 8) + '" y="' + (y(v) + 3.5) + '" text-anchor="end" class="ar-tick">' + (v === 0 ? 'Jadwal' : fmtDev(v)) + '</text>';
        });
        data.dates.forEach(function (date, i) {
            var cx = L + i * step + step / 2;
            var dn = parseDate(date).getDate();
            svg += '<text x="' + cx + '" y="' + (T + H + 15) + '" text-anchor="middle" class="ar-tick' + (isWeekend(date) ? ' is-we' : '') + '">' + dn + '</text>';
            if (step >= 40) svg += '<text x="' + cx + '" y="' + (T + H + 28) + '" text-anchor="middle" class="ar-tick is-sub">' + DAY3[parseDate(date).getDay()] + '</text>';
        });
        var bw = Math.min(18, step - 8);
        pts.forEach(function (p) {
            var cx = L + p.i * step + step / 2;
            var late = p.dev > grace;
            var top = Math.min(y(0), y(p.dev)), h = Math.max(3, Math.abs(y(p.dev) - y(0)));
            var tip = longDate(p.date) + ' · jadwal ' + p.d.st + ' · masuk ' + p.d.in + ' (' + (p.dev === 0 ? 'tepat jadwal' : (p.dev > 0 ? p.dev + ' m setelah jadwal' : (-p.dev) + ' m sebelum jadwal')) + ')';
            svg += '<rect x="' + (cx - bw / 2) + '" y="' + top + '" width="' + bw + '" height="' + h + '" rx="4" class="ar-barc ' + (late ? 'is-late' : 'is-ok') + (p.date === state.selDate ? ' is-pick' : '') + '" data-date="' + p.date + '"><title>' + esc(tip) + '</title></rect>';
        });
        return svg + '</svg>';
    }

    var detailPage = 1;
    var detailSig = '';

    function renderDetail() {
        var box = $('arDetail');
        var s = byId[state.sel];
        if (!s) { box.hidden = true; box.innerHTML = ''; if (ELIPS.pagination) ELIPS.pagination.render('arDetailPager', { page: 1, pageSize: 20, total: 0, totalPages: 1 }); return; }
        var dates = Object.keys(s.days).sort();
        var sig = String(state.sel) + '|' + dates.length + '|' + (dates[0] || '') + '|' + (dates[dates.length - 1] || '');
        if (sig !== detailSig) { detailSig = sig; detailPage = 1; }
        var dp = ELIPS.pagination ? ELIPS.pagination.normalize({ page: detailPage, pageSize: 20, total: dates.length }) : null;
        if (dp) detailPage = dp.page;
        var visibleDates = dp ? dates.slice((dp.page - 1) * 20, dp.page * 20) : dates;
        var rows = visibleDates.map(function (date) {
            var d = s.days[date];
            var dev = d.in ? d.inMin - toMin(d.st) : null;
            return '<tr class="' + (date === state.selDate ? 'is-hl' : '') + '" data-date="' + date + '">' +
                '<td><b>' + esc(longDate(date)) + '</b></td><td>' + esc(branchLabel(d.b)) + '</td>' +
                '<td>' + esc(d.st + '–' + d.en) + (d.shift ? '<small>Shift ' + esc(d.shift) + '</small>' : '<small>Jam default</small>') + '</td>' +
                '<td>' + (d.in ? esc(d.in) : '<span class="ar-dim">–</span>') + (dev !== null ? '<small>' + (dev === 0 ? 'tepat jadwal' : fmtDev(dev) + ' m') + '</small>' : '') + '</td>' +
                '<td>' + (d.out ? esc(d.out) : '<span class="ar-dim">–</span>') + '</td>' +
                '<td>' + (d.work ? esc(fmtDur(d.work)) : '<span class="ar-dim">–</span>') + '</td>' +
                '<td>' + dayChips(d) + '</td></tr>';
        }).join('');
        box.hidden = false;
        box.innerHTML =
            '<div class="ar-dhead"><div class="ar-who"><div class="dashboard-avatar us-avatar">' + initials(s.name) + '</div>' +
            '<div><h2 class="dashboard-section-title">' + esc(s.name) + '</h2><small>' + esc(roleLabel(s)) + ' · ' + esc(s.email) + '</small></div></div>' +
            '<div class="ar-head-actions"><button type="button" class="btn btn-outline" id="arDetailCsv"><i class="bi bi-download"></i> CSV karyawan</button>' +
            '<button type="button" class="btn btn-ghost" id="arDetailClose" aria-label="Tutup rincian"><i class="bi bi-x-lg"></i></button></div></div>' +
            '<div class="ar-mini">' +
            mini('Hadir', s.present) + mini('Terlambat', s.late, s.lateMinutes ? s.lateMinutes + ' m total' : '', 'warn') + mini('Pulang cepat', s.early, '', 'warn') +
            mini('Lupa pulang', s.missingOut, '', 'purple') + mini('Alpa', s.absent, '', 'bad') + mini('Izin', s.leave, '', 'info') +
            mini('Jam kerja', fmtDur(s.workMinutes)) + mini('Kehadiran', pctText(s.pct)) + '</div>' +
            '<div class="ar-chartcard"><div class="sh-board-head"><h3 class="ar-h3">Jam masuk terhadap jadwal</h3>' +
            '<div class="ar-legend"><span class="ar-key"><i class="ar-sw is-ok"></i>Dalam toleransi</span><span class="ar-key"><i class="ar-sw is-late"></i>Terlambat (&gt; +' + data.rule.lateGrace + ' m)</span><span class="ar-key"><i class="ar-sw is-tol"></i>Zona toleransi</span></div></div>' +
            '<div class="ar-chartscroll">' + chartSvg(s) + '</div>' +
            '<p class="sh-hint">Tinggi batang = selisih menit antara jam masuk dan jam mulai jadwal. Di atas garis jadwal berarti masuk setelah jadwal.</p></div>' +
            '<h3 class="ar-h3">Rincian harian</h3>' +
            (rows ? '<div class="rp-tablewrap"><table class="rp-table ar-dtable"><thead><tr><th>Tanggal</th><th>Cabang</th><th>Jadwal</th><th>Masuk</th><th>Pulang</th><th>Jam kerja</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
                : '<div class="ar-empty ar-empty-sm"><i class="bi bi-calendar-x"></i><p>Tidak ada jadwal atau absensi pada periode ini.</p></div>') +
            '<div id="arDetailPager" class="lm-pager"></div>';
        if (dp && ELIPS.pagination) ELIPS.pagination.render('arDetailPager', dp, function (next) {
            detailPage = next;
            renderDetail();
        });
    }
    function mini(label, value, sub, tone) {
        return '<div class="ar-mini-i' + (tone && value ? ' is-' + tone : '') + '"><span>' + esc(label) + '</span><b>' + esc(value) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
    }

    function select(uid, date, scroll) {
        state.sel = uid;
        state.selDate = date || '';
        renderMain();
        renderDetail();
        if (scroll) {
            var el = $('arDetail');
            if (el && !el.hidden && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    // ---------- CSV ----------
    var STATUS_TXT = { ok: 'Tepat waktu', late: 'Terlambat', early: 'Pulang cepat', missing_out: 'Lupa pulang', absent: 'Alpa', leave: 'Izin', scheduled: 'Terjadwal' };
    function csvName(kind) { var r = data; return 'absensi-' + kind + '-' + r.from + '_' + r.to + '.csv'; }
    function dayRows(list) {
        var rows = [];
        list.forEach(function (s) {
            Object.keys(s.days).sort().forEach(function (date) {
                var d = s.days[date];
                rows.push([date, s.name, s.role, branchLabel(d.b), d.st + '-' + d.en, d.in || '', d.out || '', d.in ? d.inMin - toMin(d.st) : '', d.work || 0,
                    STATUS_TXT[d.s] || d.s, d.late || 0, d.early ? 'Ya' : '', d.missOut ? 'Ya' : '', d.loc || '']);
            });
        });
        return rows;
    }
    var DAY_HEAD = ['Tanggal', 'Karyawan', 'Role', 'Cabang', 'Jadwal', 'Masuk', 'Pulang', 'Selisih masuk (menit)', 'Jam kerja (menit)', 'Status', 'Terlambat (menit)', 'Pulang cepat', 'Lupa pulang', 'Lokasi'];
    function exportSummary() {
        if (!data) return;
        var rows = allFilteredStaff().map(function (s) {
            return [s.name, s.role, s.division, s.branchIds.map(branchLabel).join(', '), s.present, s.late, s.lateMinutes, s.early, s.missingOut, s.absent, s.leave, s.workMinutes, s.pct === null ? '' : s.pct];
        });
        if (!rows.length) { ELIPS.toast('Tidak ada data untuk diekspor.'); return; }
        ElipsCsv.download(csvName('ringkasan'), ['Karyawan', 'Role', 'Divisi', 'Cabang', 'Hadir', 'Terlambat', 'Menit terlambat', 'Pulang cepat', 'Lupa pulang', 'Alpa', 'Izin', 'Jam kerja (menit)', 'Kehadiran (%)'], rows);
    }
    function exportDaily(list, kind) {
        var rows = dayRows(list);
        if (!rows.length) { ELIPS.toast('Tidak ada data untuk diekspor.'); return; }
        ElipsCsv.download(csvName(kind), DAY_HEAD, rows);
    }

    // ---------- peristiwa ----------
    function setRange(range) {
        if (range === state.range) return;
        var cur = currentRange();
        if (range === 'custom') { state.from = cur.from; state.to = cur.to; }
        else state.anchor = cur.from;
        state.range = range;
        page = 1;
        load(true);
    }
    function shift(dir) {
        if (state.range === 'month') {
            var d = parseDate(monthStart(state.anchor));
            state.anchor = fmtDate(new Date(d.getFullYear(), d.getMonth() + dir, 1));
        } else if (state.range === 'week') {
            state.anchor = addDays(mondayOf(state.anchor), 7 * dir);
        } else {
            var len = diffDays(state.from, state.to) + 1;
            state.from = addDays(state.from, len * dir);
            state.to = addDays(state.to, len * dir);
        }
        page = 1;
        load(false);
    }

    $('arPrev').addEventListener('click', function () { shift(-1); });
    $('arNext').addEventListener('click', function () { shift(1); });
    $('arToday').addEventListener('click', function () {
        var t = fmtDate(new Date());
        state.anchor = t;
        if (state.range === 'custom') { var len = diffDays(state.from, state.to); state.to = t; state.from = addDays(t, -len); }
        page = 1;
        load(false);
    });
    $('arRange').addEventListener('click', function (e) {
        var b = e.target.closest('[data-range]');
        if (b) setRange(b.getAttribute('data-range'));
    });
    $('arApply').addEventListener('click', function () {
        var f = $('arFrom').value, t = $('arTo').value;
        if (!f || !t) { ELIPS.toast('Isi tanggal awal dan akhir.', 'error'); return; }
        if (f > t) { ELIPS.toast('Tanggal awal tidak boleh setelah tanggal akhir.', 'error'); return; }
        if (diffDays(f, t) + 1 > MAX_DAYS) { ELIPS.toast('Rentang maksimal ' + MAX_DAYS + ' hari.', 'error'); return; }
        state.from = f; state.to = t;
        page = 1;
        load(false);
    });
    $('arBranch').addEventListener('change', function () { state.branch = Number(this.value) || 0; page = 1; load(true); });
    $('arRole').addEventListener('change', function () { state.role = this.value; page = 1; load(true); });
    var sortTimer = null;
    $('arSort').addEventListener('change', function () { state.sort = this.value; page = 1; load(true); });
    $('arQ').addEventListener('input', function () {
        state.q = this.value;
        clearTimeout(sortTimer);
        sortTimer = setTimeout(function () { page = 1; load(true); }, 250);
    });
    $('arReload').addEventListener('click', function () { load(true); });
    $('arView').addEventListener('click', function (e) {
        var b = e.target.closest('[data-view]');
        if (!b) return;
        state.view = b.getAttribute('data-view');
        renderBar();
        renderMain();
    });
    $('arStats').addEventListener('click', function (e) {
        var b = e.target.closest('[data-issue]');
        if (!b) return;
        var k = b.getAttribute('data-issue');
        state.issue = state.issue === k ? '' : k;
        page = 1;
        load(true);
    });
    document.addEventListener('click', function (e) {
        if (e.target.closest('#arClearIssue')) { state.issue = ''; page = 1; load(true); return; }
        var cell = e.target.closest('.ar-c[data-uid]');
        if (cell) { select(Number(cell.getAttribute('data-uid')), cell.getAttribute('data-date'), true); return; }
        var who = e.target.closest('.ar-who-btn');
        if (who) { select(Number(who.getAttribute('data-uid')), '', true); return; }
        var row = e.target.closest('.ar-row');
        if (row) { select(Number(row.getAttribute('data-uid')), '', true); return; }
        var bar = e.target.closest('.ar-barc[data-date]');
        if (bar) { state.selDate = bar.getAttribute('data-date'); renderDetail(); return; }
        if (e.target.closest('#arDetailClose')) { state.sel = 0; state.selDate = ''; renderMain(); renderDetail(); return; }
        if (e.target.closest('#arDetailCsv') && byId[state.sel]) exportDaily([byId[state.sel]], 'karyawan-' + state.sel);
    });
    document.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('ar-row')) {
            e.preventDefault();
            select(Number(e.target.getAttribute('data-uid')), '', true);
        }
    });
    $('arCsv').addEventListener('click', exportSummary);
    $('arCsvDay').addEventListener('click', function () { if (data) exportDaily(allFilteredStaff(), 'harian'); });
    var pagerEl = $('arPager');
    if (pagerEl) pagerEl.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-page]');
        if (!btn || btn.disabled) return;
        page = Number(btn.getAttribute('data-page')) || 1;
        load(true);
    });

    state.anchor = fmtDate(new Date());
    state.from = monthStart(state.anchor);
    state.to = state.anchor;
    load(false);
});