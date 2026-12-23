// Direktori: assets/js/pages/admin/audit.js
// ELIPS LMS - skrip halaman admin/audit.php (Audit Trail)
// Server-side pagination (20/halaman) + filter + statistik + ekspor CSV.
document.addEventListener('DOMContentLoaded', function () {
    var __u = ELIPS.getCurrentUser();
    if (!__u || !(__u.role === 'admin' || window.ELIPS_PAGE_GRANTED)) return;

    var $ = function (id) { return document.getElementById(id); };
    var esc = function (v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); };

    var PAGE_SIZE = 20;
    var AUDIT_LIMIT = 1000; // sama dengan audit_limit di api/config.php
    var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    var DOMAINS = {
        akademik: { label: 'Akademik', entities: ['course', 'branch', 'enrollment', 'module', 'lesson', 'session', 'attendance', 'material_settings', 'class_material', 'class_lesson_progress', 'class_material_progress', 'assignment', 'submission', 'exam', 'exam_participant', 'exam_result'] },
        penilaian: { label: 'Penilaian', entities: ['grade', 'grade_scheme', 'grade_component', 'predicate', 'certificate'] },
        pengguna: { label: 'Pengguna', entities: ['user', 'user_device', 'password_reset_link'] },
        karyawan: { label: 'Karyawan', entities: ['staff_attendance', 'staff_shift', 'letter'] },
        sistem: { label: 'Sistem', entities: ['system'] },
        marketing: { label: 'Marketing', entities: ['marketing_campaign', 'marketing_task', 'marketing_lead', 'marketing_followup', 'marketing_target'] }
    };
    var EXTRA_ENTITY_LABELS = { password_reset_link: 'Link Reset Sandi', system: 'Sistem' };
    var EXTRA_ACTION_LABELS = { reset: 'Reset Data' };
    var SENSITIVE_ACTIONS = ['delete', 'correct', 'revoke', 'finalize', 'exempt', 'reset'];
    var TONE = {
        create: 'ok', publish: 'ok', approve: 'ok', confirm: 'ok',
        update: 'info', grade: 'info', submit: 'info', assign: 'info', predicate: 'info',
        status: 'warn', unpublish: 'warn', unconfirm: 'warn', revision: 'warn',
        delete: 'bad', correct: 'bad', revoke: 'bad', finalize: 'bad', exempt: 'bad', reset: 'bad',
        attendance: 'purple'
    };
    var ROLE_LABEL = { admin: 'Admin', instruktur: 'Tentor', peserta: 'Peserta', karyawan: 'Karyawan', sistem: 'Sistem' };

    var state = { page: 1, riskOnly: false, open: {}, loading: false, last: null };

    function roleLabel(role) { return ROLE_LABEL[role] || 'Sistem'; }
    function entityLabel(entity) { return (ELIPS.AUDIT_ENTITY_LABELS && ELIPS.AUDIT_ENTITY_LABELS[entity]) || EXTRA_ENTITY_LABELS[entity] || entity || '-'; }
    function actionLabel(action) { return EXTRA_ACTION_LABELS[action] || (ELIPS.auditActionLabel ? ELIPS.auditActionLabel(action) : action); }
    function domainOf(entity) {
        for (var key in DOMAINS) {
            if (DOMAINS[key].entities.indexOf(entity) !== -1) return key;
        }
        return 'lainnya';
    }
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function dateKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    function daysAgoKey(n) { var d = new Date(); d.setDate(d.getDate() - n); return dateKey(d); }
    function parts(value) {
        var d = new Date(value);
        if (isNaN(d.getTime())) return { time: '-', date: '-', full: '-' };
        return {
            time: pad(d.getHours()) + ':' + pad(d.getMinutes()),
            date: d.getDate() + ' ' + MON3[d.getMonth()] + ' ' + d.getFullYear(),
            full: d.toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'medium' })
        };
    }
    function chip(action) {
        return '<span class="ar-chip is-' + (TONE[action] || 'mute') + '">' + esc(actionLabel(action)) + '</span>';
    }
    function option(value, label) { return '<option value="' + esc(value) + '">' + esc(label) + '</option>'; }

    function readRange() {
        var r = $('auRange').value;
        if (r === 'today') return { from: daysAgoKey(0), to: daysAgoKey(0) };
        if (r === '7') return { from: daysAgoKey(6), to: '' };
        if (r === '30') return { from: daysAgoKey(29), to: '' };
        if (r === 'custom') return { from: $('auFrom').value, to: $('auTo').value };
        return { from: '', to: '' };
    }

    function buildPayload(extra) {
        var range = readRange();
        var payload = {
            page: state.page,
            pageSize: PAGE_SIZE,
            q: $('auQ').value.trim(),
            action: $('auAction').value,
            actor: $('auActor').value,
            domain: $('auDomain').value,
            from: range.from,
            to: range.to,
            riskOnly: state.riskOnly ? 1 : 0
        };
        if (extra) Object.keys(extra).forEach(function (k) { payload[k] = extra[k]; });
        return payload;
    }

    function fillSelects(actors, keepSelections) {
        var prevDomain = $('auDomain').value;
        var prevAction = $('auAction').value;
        var h = '<option value="">Semua domain</option>';
        Object.keys(DOMAINS).forEach(function (k) { h += option(k, DOMAINS[k].label); });
        h += option('lainnya', 'Lainnya');
        $('auDomain').innerHTML = h;

        h = '<option value="">Semua aksi</option>';
        Object.keys(ELIPS.AUDIT_ACTION_LABELS || {}).forEach(function (k) { h += option(k, ELIPS.AUDIT_ACTION_LABELS[k]); });
        Object.keys(EXTRA_ACTION_LABELS).forEach(function (k) { h += option(k, EXTRA_ACTION_LABELS[k]); });
        $('auAction').innerHTML = h;

        var current = $('auActor').value;
        h = '<option value="">Semua aktor</option>';
        (actors || []).forEach(function (a) {
            h += option(a.id === null ? 'system' : String(a.id), (a.name || 'Sistem') + ' (' + roleLabel(a.role) + ')');
        });
        $('auActor').innerHTML = h;
        $('auActor').value = current;
        if ($('auActor').value !== current) $('auActor').value = '';
        if (keepSelections) {
            $('auDomain').value = prevDomain; if ($('auDomain').value !== prevDomain) $('auDomain').value = '';
            $('auAction').value = prevAction; if ($('auAction').value !== prevAction) $('auAction').value = '';
        }
    }

    function renderStats(stats) {
        stats = stats || {};
        $('auStatTotal').textContent = Number(stats.totalAll || 0);
        $('auStatCap').textContent = 'dari batas ' + AUDIT_LIMIT.toLocaleString('id-ID');
        $('auStatToday').textContent = Number(stats.todayCount || 0);
        $('auStatActors').textContent = Number(stats.actorCount || 0);
        $('auStatRiskN').textContent = Number(stats.riskCount || 0);
    }

    function rowHtml(l) {
        var w = parts(l.createdAt);
        var open = !!state.open[l.id];
        var obj = l.entityLabel || ('#' + (l.entityId || '-'));
        var html = '<tr class="au-row' + (open ? ' is-open' : '') + '" data-id="' + esc(l.id) + '">' +
            '<td class="au-nw"><b>' + esc(w.time) + '</b><small>' + esc(w.date) + '</small></td>' +
            '<td><b>' + esc(l.actorName || 'Sistem') + '</b><small>' + esc(roleLabel(l.actorRole)) + '</small></td>' +
            '<td>' + chip(l.action) + '</td>' +
            '<td><b>' + esc(entityLabel(l.entity)) + '</b><small>' + esc(obj) + '</small></td>' +
            '<td class="au-detail-text">' + esc(l.detail || '-') + '</td>' +
            '<td class="au-r"><button type="button" class="au-toggle" data-toggle="' + esc(l.id) + '" aria-expanded="' + open + '" aria-label="' + (open ? 'Tutup' : 'Buka') + ' detail"><i class="bi bi-chevron-right"></i></button></td></tr>';
        if (open) {
            html += '<tr class="au-more"><td colspan="6"><dl class="au-more-grid">' +
                '<div><dt>Waktu</dt><dd>' + esc(w.full) + '</dd></div>' +
                '<div><dt>Aktor</dt><dd>' + esc(l.actorName || 'Sistem') + ' (' + esc(roleLabel(l.actorRole)) + ')</dd></div>' +
                '<div><dt>Aksi</dt><dd>' + esc(actionLabel(l.action)) + '</dd></div>' +
                '<div><dt>Entitas</dt><dd>' + esc(entityLabel(l.entity)) + (l.entityId ? ' #' + esc(l.entityId) : '') + '</dd></div>' +
                '<div class="au-more-wide"><dt>Detail</dt><dd>' + esc(l.detail || '-') + '</dd></div></dl></td></tr>';
        }
        return html;
    }

    function renderRows(items, pagination) {
        var total = Number((pagination && pagination.total) || 0);
        if (!items || !items.length) {
            $('auTable').innerHTML = '<p class="au-empty">Belum ada aktivitas yang cocok dengan filter.</p>';
        } else {
            $('auTable').innerHTML = '<table class="rp-table au-table"><thead><tr><th>Waktu</th><th>Aktor</th><th>Aksi</th><th>Objek</th><th>Detail</th><th><span class="us-sr">Buka detail</span></th></tr></thead><tbody>' +
                items.map(rowHtml).join('') + '</tbody></table>';
        }
        $('auCount').textContent = total + ' aktivitas';
        $('auStatRisk').setAttribute('aria-pressed', String(state.riskOnly));
        $('auStatRisk').classList.toggle('is-active', state.riskOnly);
        $('auRiskChip').hidden = !state.riskOnly;
        renderPager(pagination);
    }

    function renderPager(pagination) {
        var el = $('auPager');
        var p = (window.ELIPS && ELIPS.pagination) ? ELIPS.pagination.normalize(pagination || { page: 1, pageSize: PAGE_SIZE, total: 0 }) : null;
        if (!p || p.total <= 0) { el.innerHTML = ''; return; }
        if (p.totalPages <= 1) {
            el.innerHTML = '<span class="us-count">Menampilkan semua ' + p.total + '</span>';
            return;
        }
        el.innerHTML = '<span class="us-count">Menampilkan ' + p.from + '-' + p.to + ' dari ' + p.total + '</span><span class="lm-pages">' +
            '<button type="button" class="btn btn-outline" data-page="' + (p.page - 1) + '"' + (p.page <= 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya"><i class="bi bi-chevron-left"></i></button>' +
            '<b>' + p.page + ' / ' + p.totalPages + '</b>' +
            '<button type="button" class="btn btn-outline" data-page="' + (p.page + 1) + '"' + (p.page >= p.totalPages ? ' disabled' : '') + ' aria-label="Halaman berikutnya"><i class="bi bi-chevron-right"></i></button></span>';
    }

    function load() {
        state.loading = true;
        $('auTable').innerHTML = '<p class="au-empty">Memuat log aktivitas...</p>';
        var res = ELIPS.api.call('audit.list', buildPayload());
        state.loading = false;
        if (!res || !res.ok) {
            $('auTable').innerHTML = '<p class="au-empty">Gagal memuat log aktivitas.</p>';
            $('auPager').innerHTML = '';
            ELIPS.toast((res && res.message) || 'Gagal memuat log aktivitas.');
            return;
        }
        var data = res.data || {};
        state.last = data;
        if (data.actors) fillSelects(data.actors, true);
        renderStats(data.stats || {});
        renderRows(data.items || [], data.pagination || { page: state.page, pageSize: PAGE_SIZE, total: 0, totalPages: 1 });
    }

    function refresh() { state.page = 1; load(); }

    function csvCell(v) { return '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"'; }
    function exportCsv() {
        var res = ELIPS.api.call('audit.list', buildPayload({ all: 1, page: 1 }));
        if (!res || !res.ok) { ELIPS.toast((res && res.message) || 'Gagal menyiapkan ekspor.'); return; }
        var logs = (res.data && res.data.items) || [];
        if (!logs.length) { ELIPS.toast('Tidak ada data audit untuk diekspor.'); return; }
        var rows = [['Waktu', 'Aktor', 'Role', 'Aksi', 'Domain', 'Entitas', 'Objek', 'Detail']];
        logs.forEach(function (l) {
            var d = domainOf(l.entity);
            rows.push([l.createdAt, l.actorName, roleLabel(l.actorRole), actionLabel(l.action),
                d === 'lainnya' ? 'Lainnya' : DOMAINS[d].label, entityLabel(l.entity), l.entityLabel, l.detail]);
        });
        var csv = '\uFEFF' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n');
        var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
        var a = document.createElement('a');
        a.href = url;
        a.download = 'elips-audit-trail-' + dateKey(new Date()) + '.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        ELIPS.toast(logs.length + ' entri audit diekspor.');
    }

    function resetFilters() {
        $('auFilters').reset();
        $('auRange').value = '7';
        $('auCustom').hidden = true;
        state.riskOnly = false;
        refresh();
    }

    fillSelects([]);
    // initial load (also fills actors/stats from server)
    state.page = 1;
    load();

    $('auFilters').addEventListener('submit', function (e) { e.preventDefault(); });
    ['auQ'].forEach(function (id) { $(id).addEventListener('input', refresh); });
    ['auDomain', 'auAction', 'auActor', 'auFrom', 'auTo'].forEach(function (id) { $(id).addEventListener('change', refresh); });
    $('auRange').addEventListener('change', function () {
        $('auCustom').hidden = $('auRange').value !== 'custom';
        refresh();
    });
    $('auReset').addEventListener('click', resetFilters);
    $('auCsv').addEventListener('click', exportCsv);
    $('auStatRisk').addEventListener('click', function () { state.riskOnly = !state.riskOnly; refresh(); });
    $('auRiskOff').addEventListener('click', function () { state.riskOnly = false; refresh(); });

    $('auTable').addEventListener('click', function (e) {
        var row = e.target.closest('.au-row');
        if (!row) return;
        var id = row.getAttribute('data-id');
        state.open[id] = !state.open[id];
        renderRows((state.last && state.last.items) || [], (state.last && state.last.pagination) || { page: state.page, pageSize: PAGE_SIZE, total: 0 });
    });
    $('auPager').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-page]');
        if (!btn || btn.disabled) return;
        state.page = Number(btn.getAttribute('data-page')) || 1;
        load();
        $('auListTitle').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});
