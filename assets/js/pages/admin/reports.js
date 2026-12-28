// Direktori: assets/js/pages/admin/reports.js
// ELIPS LMS - skrip halaman admin/reports.php (Laporan Operasional)
// Rekap harian (utama), pekan, bulan. Satu panggilan report.daily untuk ringkasan + rincian domain,
// report.log untuk log aktivitas (audit_logs) pada rentang dan cabang yang sama.
document.addEventListener('DOMContentLoaded', function () {
    if (!ELIPS.requireRole('admin')) return;
    var user = ELIPS.getSessionUser();
    if (!user) return;

    var $ = function (id) { return document.getElementById(id); };
    var esc = function (v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); };

    var DOMAINS = {
        peserta: { title: 'Peserta', hint: 'Pendaftaran, masuk sistem, belajar, dan capaian' },
        kursus: { title: 'Kursus', hint: 'Jadwal, pembelajaran, dan ujian' },
        karyawan: { title: 'Karyawan', hint: 'Kehadiran, izin, dan lembur' },
        keuangan: { title: 'Keuangan', hint: 'Pembayaran, tagihan, dan pelunasan' },
        marketing: { title: 'Marketing', hint: 'Follow-up, lead, dan kerja sama' },
        ops: { title: 'Operasional', hint: 'Program mulai dan selesai, aktivitas admin' }
    };
    var ORDER = ['peserta', 'kursus', 'karyawan', 'keuangan', 'marketing', 'ops'];
    var DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    var MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var KIND_CLASS = { Buat: 'k-buat', Ubah: 'k-ubah', Hapus: 'k-hapus', Verifikasi: 'k-verif' };

    var state = { date: '', range: 'day', branch: 0, domain: 'all', tablePage: 1, tableCache: {}, log: { page: 1, domain: '', kind: '', actor: 0, q: '' } };
    var data = null;
    var logData = null;
    var openLogId = null;
    var qTimer = null;

    function parseDate(s) {
        var p = String(s).split('-');
        return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    }
    function fmtDate(d) {
        var m = d.getMonth() + 1, day = d.getDate();
        return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
    }
    function shortDate(s) { var d = parseDate(s); return d.getDate() + ' ' + MON3[d.getMonth()]; }

    function call(action, payload) {
        var res = ELIPS.api.call(action, payload);
        if (!res || !res.ok) {
            ELIPS.toast((res && res.message) || 'Gagal memuat laporan.', 'error');
            return null;
        }
        return res.data;
    }

    function basePayload() {
        return { date: state.date, range: state.range, branch: state.branch };
    }

    // ---------- muat data ----------
    function loadSummary() {
        var d = call('report.daily', basePayload());
        if (!d) return;
        data = d;
        state.tablePage = 1;
        state.tableCache = {};
        state.date = d.range.date;
        renderBar();
        renderBranches();
        renderRail();
        renderContent();
    }

    function logPayload(extra) {
        var p = basePayload();
        p.page = state.log.page;
        p.perPage = 20;
        p.domain = state.log.domain;
        p.kind = state.log.kind;
        p.actor = state.log.actor;
        p.q = state.log.q;
        if (extra) Object.keys(extra).forEach(function (k) { p[k] = extra[k]; });
        return p;
    }
    function loadLog() {
        var d = call('report.log', logPayload());
        if (!d) return;
        logData = d;
        state.log.page = d.page;
        renderLogActors();
        renderLog();
    }
    function reloadAll() {
        state.tablePage = 1;
        state.tableCache = {};
        state.log.page = 1;
        loadSummary();
        loadLog();
    }

    // ---------- bilah tanggal ----------
    function renderBar() {
        var r = data.range, d = parseDate(r.date), title, sub;
        if (r.mode === 'day') {
            title = DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MON3[d.getMonth()] + ' ' + d.getFullYear();
            sub = 'Pekan ' + r.week + (r.includesToday ? ' · data sampai ' + data.dataUntil : ' · rekap hari lampau');
        } else if (r.mode === 'week') {
            title = 'Pekan ' + r.week + ' · ' + shortDate(r.from) + ' – ' + shortDate(r.to) + ' ' + parseDate(r.to).getFullYear();
            sub = 'Senin sampai Minggu' + (r.includesToday ? ' · berjalan' : '');
        } else {
            title = MONTHS[d.getMonth()] + ' ' + d.getFullYear();
            sub = shortDate(r.from) + ' – ' + shortDate(r.to) + (r.includesToday ? ' · berjalan' : '');
        }
        $('rpTitle').textContent = title;
        $('rpSub').textContent = sub;
        $('rpNext').disabled = r.includesToday || r.to >= r.today;
        $('rpToday').disabled = r.includesToday;
        document.querySelectorAll('#rpRange .us-tab').forEach(function (b) {
            var on = b.getAttribute('data-range') === state.range;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
    }

    function renderBranches() {
        var sel = $('rpBranch');
        var html = '<option value="0">Semua cabang</option>' + data.branches.map(function (b) {
            return '<option value="' + b.id + '">' + esc(b.name) + '</option>';
        }).join('');
        if (sel.getAttribute('data-sig') !== html) {
            sel.innerHTML = html;
            sel.setAttribute('data-sig', html);
        }
        sel.value = String(state.branch || 0);
    }

    function shift(dir) {
        var d = parseDate(state.date || data.range.today);
        if (state.range === 'day') d.setDate(d.getDate() + dir);
        else if (state.range === 'week') d.setDate(d.getDate() + dir * 7);
        else d = new Date(d.getFullYear(), d.getMonth() + dir, 1);
        var next = fmtDate(d);
        if (next > data.range.today) next = data.range.today;
        state.date = next;
        reloadAll();
    }

    // ---------- rel navigasi ----------
    function section(key) {
        for (var i = 0; i < data.sections.length; i++) if (data.sections[i].key === key) return data.sections[i];
        return null;
    }
    function attentionCount(key) {
        return data.attention.filter(function (a) { return key === 'all' || a.domain === key; }).length;
    }

    function renderRail() {
        var html = '';
        var n = data.attention.length;
        html += '<button type="button" class="rp-rail-item' + (state.domain === 'all' ? ' is-active' : '') + '" data-dom="all">' +
            '<span class="rp-dot" data-tone="all"></span><span class="rp-rail-name">Ringkasan</span>' +
            (n ? '<span class="rp-n">' + n + '</span>' : '') + '</button>';
        html += '<p class="rp-rail-label">Domain</p>';
        ORDER.forEach(function (k) {
            var c = attentionCount(k);
            html += '<button type="button" class="rp-rail-item' + (state.domain === k ? ' is-active' : '') + '" data-dom="' + k + '">' +
                '<span class="rp-dot" data-tone="' + k + '"></span>' +
                '<span class="rp-rail-name">' + DOMAINS[k].title + '<small>Aktif</small></span>' +
                (c ? '<span class="rp-n">' + c + '</span>' : '') + '</button>';
        });
        var soon = [];
        data.sections.forEach(function (s) { (s.soon || []).forEach(function (x) { soon.push(x.title); }); });
        if (soon.length) {
            html += '<p class="rp-rail-label">Menyusul</p>';
            soon.forEach(function (t) {
                html += '<div class="rp-rail-soon"><span>' + esc(t) + '</span><em class="rp-soon">Segera hadir</em></div>';
            });
        }
        html += '<p class="rp-rail-label">Rekap</p>' +
            '<button type="button" class="rp-rail-link" data-range="week">Rekap pekan ini</button>' +
            '<button type="button" class="rp-rail-link" data-range="month">Rekap bulan ini</button>';
        $('rpRail').innerHTML = html;
    }

    // ---------- isi utama ----------
    function chip(k) { return '<span class="rp-chip" data-tone="' + k + '">' + DOMAINS[k].title + '</span>'; }
    function soonBox(x) {
        return '<div class="rp-soon-box"><span>' + esc(x.title) + '</span><em class="rp-soon">Segera hadir</em></div>';
    }

    function errorCard(s) {
        return '<div class="rp-dcard rp-dcard-error" data-dom="' + s.key + '"><span class="rp-dcard-top">' + chip(s.key) + '</span>' +
            '<span class="rp-big">-</span><span class="rp-label">Data domain ini belum dapat dimuat</span>' +
            '<span class="rp-err-text">' + esc(s.error || 'Terjadi kesalahan pada server.') + '</span></div>';
    }

    function domainCard(s) {
        if (s.status === 'error') return errorCard(s);
        var delta = '';
        if (s.delta) {
            var up = s.deltaUp !== false;
            delta = '<span class="rp-delta ' + (up ? 'up' : 'down') + '">' + esc(s.delta) + ' dibandingkan ' + prevLabel() + '</span>';
        }
        var lines = s.lines.map(function (l) {
            return '<span class="rp-line"><span>' + esc(l[0]) + '</span><b>' + esc(l[1]) + '</b></span>';
        }).join('');
        var soon = (s.soon || []).map(soonBox).join('');
        return '<button type="button" class="rp-dcard" data-dom="' + s.key + '" aria-label="Buka rincian ' + esc(s.title) + '">' +
            '<span class="rp-dcard-top">' + chip(s.key) + delta + '</span>' +
            '<span class="rp-big">' + esc(s.big) + '</span>' +
            '<span class="rp-label">' + esc(s.label) + '</span>' +
            '<span class="rp-lines">' + lines + '</span>' + soon + '</button>';
    }
    function prevLabel() { return state.range === 'day' ? 'kemarin' : (state.range === 'week' ? 'pekan lalu' : 'bulan lalu'); }

    function attentionCard() {
        var items = data.attention;
        var body;
        if (!items.length) {
            body = '<p class="rp-empty">Tidak ada butir yang perlu perhatian pada rentang ini.</p>';
        } else {
            body = '<div class="rp-attn-grid">' + items.map(function (a) {
                return '<div class="rp-attn">' + chip(a.domain) + '<b>' + esc(a.title) + '</b><span>' + esc(a.sub) + '</span>' +
                    '<a class="btn btn-outline" href="' + esc(a.link) + '">Lihat</a></div>';
            }).join('') + '</div>';
        }
        return '<section class="dashboard-section us-card rp-card"><div class="rp-card-head"><h2 class="dashboard-section-title">Perlu perhatian</h2>' +
            (items.length ? '<span class="rp-n">' + items.length + '</span>' : '') + '</div>' + body + '</section>';
    }

    function renderOverview() {
        return attentionCard() + '<div class="rp-dgrid">' + data.sections.map(domainCard).join('') + '</div>';
    }

    function tableHtml(t) {
        if (!t.columns.length) return '';
        if (!t.rows.length) return '<div class="rp-empty">Belum ada data pada rentang ini.</div>';
        var head = '<tr>' + t.columns.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
        var body = t.rows.map(function (r) {
            return '<tr>' + r.map(function (c, i) {
                return '<td' + (i === 0 ? ' class="rp-time"' : '') + '>' + esc(c) + '</td>';
            }).join('') + '</tr>';
        }).join('');
        var html = '<div class="rp-tablewrap"><table class="rp-table"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
        var pg = t.pagination;
        if (pg && pg.totalPages > 1) {
            var p = Number(pg.page || 1), pages = Number(pg.totalPages || 1);
            var from = (p - 1) * Number(pg.pageSize || 20) + 1;
            var to = Math.min(Number(pg.total || 0), p * Number(pg.pageSize || 20));
            html += '<div class="lm-pager"><span class="us-count">Menampilkan ' + from + '-' + to + ' dari ' + pg.total + '</span><span class="lm-pages">' +
                '<button type="button" class="btn btn-outline" data-table-page="' + (p - 1) + '"' + (p <= 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya"><i class="bi bi-chevron-left"></i></button>' +
                '<b>' + p + ' / ' + pages + '</b>' +
                '<button type="button" class="btn btn-outline" data-table-page="' + (p + 1) + '"' + (p >= pages ? ' disabled' : '') + ' aria-label="Halaman berikutnya"><i class="bi bi-chevron-right"></i></button></span></div>';
        }
        return html;
    }

    function renderDetail(key) {
        var s = section(key);
        var r = data.range;
        if (s.status === 'error') {
            return '<section class="dashboard-section us-card rp-card rp-detail-head"><div><h2 class="dashboard-section-title">' + esc(s.title) + ' · ' + esc(r.label) + '</h2>' +
                '<p class="us-count">' + esc(DOMAINS[key].hint) + '</p></div>' + chip(key) + '</section>' +
                '<section class="dashboard-section us-card rp-card"><p class="rp-empty">Data domain ini belum dapat dimuat.</p><p class="rp-err-text">' + esc(s.error || '') + '</p></section>';
        }
        var kpis = '<div class="rp-kpi"><span>' + esc(s.label) + '</span><b>' + esc(s.big) + '</b></div>' +
            s.lines.map(function (l) { return '<div class="rp-kpi"><span>' + esc(l[0]) + '</span><b>' + esc(l[1]) + '</b></div>'; }).join('');
        var html = '<section class="dashboard-section us-card rp-card rp-detail-head"><div>' +
            '<h2 class="dashboard-section-title">' + esc(s.title) + ' · ' + esc(r.label) + '</h2>' +
            '<p class="us-count">' + esc(DOMAINS[key].hint) + '</p></div>' + chip(key) + '</section>';
        html += '<div class="rp-kpis">' + kpis + '</div>';
        var att = s.attention || [];
        if (att.length) {
            html += '<section class="dashboard-section us-card rp-card"><div class="rp-card-head"><h2 class="dashboard-section-title">Perlu perhatian</h2><span class="rp-n">' + att.length + '</span></div>' +
                '<div class="rp-attn-grid">' + att.map(function (a) {
                    return '<div class="rp-attn"><b>' + esc(a.title) + '</b><span>' + esc(a.sub) + '</span><a class="btn btn-outline" href="' + esc(a.link) + '">Lihat</a></div>';
                }).join('') + '</div></section>';
        }
        var detailTable = state.tableCache[key] || s.table;
        if (s.branches && s.branches.length) {
            html += '<section class="dashboard-section us-card rp-card"><div class="rp-card-head"><h2 class="dashboard-section-title">Per cabang</h2></div><div class="rp-bars">' +
                s.branches.map(function (b) {
                    return '<div class="rp-bar-row"><b>' + esc(b.name) + '</b><span class="rp-track"><i style="width:' + Math.max(2, b.share) + '%"></i></span>' +
                        '<strong>' + esc(b.amountLabel) + '</strong><small>' + esc(b.sub) + '</small></div>';
                }).join('') + '</div></section>';
        }
        (s.soon || []).forEach(function (x) { html += '<div class="rp-soon-wide">' + soonBox(x) + '</div>'; });
        html += '<section class="dashboard-section us-card rp-card"><div class="rp-card-head"><h2 class="dashboard-section-title">Rincian</h2></div>' + tableHtml(detailTable) + '</section>';
        if (s.note) html += '<p class="rp-note">' + esc(s.note) + '</p>';
        if (s.branchBound === false && state.branch) {
            html += '<p class="rp-note">Domain ini belum terikat cabang, sehingga filter cabang tidak berlaku.</p>';
        }
        return html;
    }

    function renderContent() {
        $('rpContent').innerHTML = state.domain === 'all' ? renderOverview() : renderDetail(state.domain);
    }

    // ---------- log aktivitas ----------
    function renderLogActors() {
        var sel = $('rpLogActor');
        if (!sel) return;
        var selfOnly = !!(logData && logData.selfOnly);
        var html = '';
        if (selfOnly) {
            var me = (logData.actors && logData.actors[0]) ? logData.actors[0] : null;
            html = '<option value="' + (me ? me.id : 0) + '">' + esc(me ? me.name : 'Akun saya') + '</option>';
            state.log.actor = me ? me.id : 0;
        } else {
            html = '<option value="0">Semua pengguna</option>' + (logData.actors || []).map(function (a) {
                return '<option value="' + a.id + '">' + esc(a.name) + '</option>';
            }).join('');
        }
        if (sel.getAttribute('data-sig') !== html) {
            sel.innerHTML = html;
            sel.setAttribute('data-sig', html);
        }
        sel.value = String(state.log.actor || 0);
        sel.disabled = selfOnly;
        var wrap = sel.closest ? sel.closest('.rp-filter, label') : sel.parentNode;
        if (wrap) wrap.style.display = selfOnly ? 'none' : '';
    }

    function renderLog() {
        var rows = logData.rows;
        var body = $('rpLogBody');
        if (!rows.length) {
            body.innerHTML = '<tr><td colspan="7" class="us-empty-cell">Tidak ada aktivitas tercatat pada rentang dan filter ini.</td></tr>';
        } else {
            body.innerHTML = rows.map(function (r) {
                var open = openLogId === r.id;
                var row = '<tr>' +
                    '<td class="rp-time">' + esc(r.time) + '</td>' +
                    '<td><b>' + esc(r.actor) + '</b><small>' + esc(r.role) + '</small></td>' +
                    '<td><span class="rp-kind ' + (KIND_CLASS[r.kind] || '') + '">' + esc(r.kind) + '</span></td>' +
                    '<td><b>' + esc(r.label || r.entity) + '</b><small>' + esc(r.entity) + '</small></td>' +
                    '<td>' + chip(r.domain) + '</td>' +
                    '<td>' + esc(r.branch) + '</td>' +
                    '<td><button type="button" class="btn btn-ghost rp-detail-btn" data-log="' + r.id + '" aria-expanded="' + (open ? 'true' : 'false') + '">' + (open ? 'Tutup' : 'Detail') + '</button></td></tr>';
                if (open) {
                    row += '<tr class="rp-log-open"><td></td><td colspan="6"><div class="rp-log-detail"><div><b>Keterangan</b><span>' + esc(r.detail || '-') + '</span></div>' +
                        '<div><b>Aksi sistem</b><span>' + esc(r.action) + ' · ' + esc(r.entity) + '</span></div></div></td></tr>';
                }
                return row;
            }).join('');
        }
        var d = logData;
        var from = d.total ? (d.page - 1) * d.perPage + 1 : 0;
        var to = Math.min(d.total, d.page * d.perPage);
        var pager = '<span class="rp-pager-info">Menampilkan ' + from + '–' + to + ' dari ' + d.total + ' aktivitas</span>';
        if (d.pages > 1) {
            pager += '<span class="rp-pager-nav"><button type="button" class="btn btn-outline" data-page="' + (d.page - 1) + '"' + (d.page <= 1 ? ' disabled' : '') + '>‹ Sebelumnya</button>' +
                '<b>' + d.page + ' / ' + d.pages + '</b>' +
                '<button type="button" class="btn btn-outline" data-page="' + (d.page + 1) + '"' + (d.page >= d.pages ? ' disabled' : '') + '>Berikutnya ›</button></span>';
        }
        $('rpLogPager').innerHTML = pager;
    }

    function csvCell(v) { return '"' + String(v === null || v === undefined ? '' : v).replace(/"/g, '""') + '"'; }
    function exportCsv() {
        var d = call('report.log', logPayload({ page: 1, perPage: 50 }));
        if (!d) return;
        var all = d.rows.slice();
        var pages = d.pages;
        for (var p = 2; p <= pages && p <= 40; p++) {
            var more = call('report.log', logPayload({ page: p, perPage: 50 }));
            if (!more) break;
            all = all.concat(more.rows);
        }
        var lines = [['Waktu', 'Pengguna', 'Peran', 'Aksi', 'Objek', 'Keterangan', 'Domain', 'Cabang'].map(csvCell).join(',')];
        all.forEach(function (r) {
            lines.push([r.iso, r.actor, r.role, r.kind, r.label || r.entity, r.detail, DOMAINS[r.domain].title, r.branch].map(csvCell).join(','));
        });
        var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'log-aktivitas-' + data.range.from + (data.range.from !== data.range.to ? '_' + data.range.to : '') + '.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        ELIPS.toast('Log diekspor (' + all.length + ' baris).', 'success');
    }

    // ---------- peristiwa ----------
    $('rpPrev').addEventListener('click', function () { shift(-1); });
    $('rpNext').addEventListener('click', function () { shift(1); });
    $('rpToday').addEventListener('click', function () { state.date = ''; reloadAll(); });
    $('rpRange').addEventListener('click', function (e) {
        var b = e.target.closest('[data-range]');
        if (!b) return;
        state.range = b.getAttribute('data-range');
        reloadAll();
    });
    $('rpBranch').addEventListener('change', function () { state.branch = Number(this.value) || 0; reloadAll(); });
    $('rpPrint').addEventListener('click', function () { window.print(); });

    $('rpRail').addEventListener('click', function (e) {
        var r = e.target.closest('[data-range]');
        if (r) {
            state.range = r.getAttribute('data-range');
            state.date = '';
            reloadAll();
            return;
        }
        var b = e.target.closest('[data-dom]');
        if (b) selectDomain(b.getAttribute('data-dom'));
    });
    $('rpContent').addEventListener('click', function (e) {
        var pg = e.target.closest('[data-table-page]');
        if (pg) {
            if (pg.disabled || state.domain === 'all') return;
            state.tablePage = Number(pg.getAttribute('data-table-page')) || 1;
            var payload = basePayload();
            payload.domain = state.domain;
            payload.page = state.tablePage;
            var d = call('report.table', payload);
            if (d && d.table) {
                state.tableCache[state.domain] = d.table;
                if (d.table.pagination) state.tablePage = d.table.pagination.page;
                renderContent();
            }
            return;
        }
        var b = e.target.closest('.rp-dcard');
        if (b) selectDomain(b.getAttribute('data-dom'));
    });
    function selectDomain(key) {
        state.domain = key;
        state.tablePage = 1;
        state.log.domain = key === 'all' ? '' : key;
        state.log.page = 1;
        $('rpLogDomain').value = state.log.domain;
        renderRail();
        renderContent();
        loadLog();
    }

    $('rpLogDomain').addEventListener('change', function () { state.log.domain = this.value; state.log.page = 1; loadLog(); });
    $('rpLogActor').addEventListener('change', function () { state.log.actor = Number(this.value) || 0; state.log.page = 1; loadLog(); });
    $('rpLogKind').addEventListener('change', function () { state.log.kind = this.value; state.log.page = 1; loadLog(); });
    $('rpLogQ').addEventListener('input', function () {
        var v = this.value;
        clearTimeout(qTimer);
        qTimer = setTimeout(function () { state.log.q = v.trim(); state.log.page = 1; loadLog(); }, 300);
    });
    $('rpLogCsv').addEventListener('click', exportCsv);
    $('rpLogPager').addEventListener('click', function (e) {
        var b = e.target.closest('[data-page]');
        if (!b || b.disabled) return;
        state.log.page = Number(b.getAttribute('data-page'));
        loadLog();
    });
    $('rpLogBody').addEventListener('click', function (e) {
        var b = e.target.closest('[data-log]');
        if (!b) return;
        var id = Number(b.getAttribute('data-log'));
        openLogId = openLogId === id ? null : id;
        renderLog();
    });

    reloadAll();
});