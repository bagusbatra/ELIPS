// Direktori: assets/js/pages/admin/audit.js
// ELIPS LMS - skrip halaman admin/audit.php (Audit Trail)
// Statistik ringkas, filter (cari, domain, aksi, aktor, rentang waktu, hanya aksi sensitif),
// tabel dengan detail per baris, paginasi, dan ekspor CSV. Data dari ELIPS.getAuditLogs (assets/js/audit.js).
document.addEventListener('DOMContentLoaded', function () {
    var __u = ELIPS.getCurrentUser();
    var __isKaryawan = !!(__u && __u.role === 'karyawan');
    var __isOps = __isKaryawan && __u.division === 'operasional';
    if (!__u || (__u.role !== 'admin' && !__isKaryawan)) return;

    var $ = function (id) { return document.getElementById(id); };
    var esc = function (v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); };

    var PAGE_SIZE = 25;
    var AUDIT_LIMIT = 1000; // sama dengan audit_limit di api/config.php
    var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    // Pengelompokan entitas ke domain (untuk filter). Entitas yang tidak terdaftar masuk "Lainnya".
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

    // Aksi yang dianggap perlu ditinjau admin. Ubah daftar ini bila kebijakannya berbeda.
    var SENSITIVE_ACTIONS = ['delete', 'correct', 'revoke', 'finalize', 'exempt', 'reset'];

    // Warna badge aksi (kelas ar-chip dari dashboard-glass.css).
    var TONE = {
        create: 'ok', publish: 'ok', approve: 'ok', confirm: 'ok',
        update: 'info', grade: 'info', submit: 'info', assign: 'info', predicate: 'info',
        status: 'warn', unpublish: 'warn', unconfirm: 'warn', revision: 'warn',
        delete: 'bad', correct: 'bad', revoke: 'bad', finalize: 'bad', exempt: 'bad', reset: 'bad',
        attendance: 'purple'
    };
    var ROLE_LABEL = { admin: 'Admin', instruktur: 'Tentor', peserta: 'Peserta', karyawan: 'Karyawan', sistem: 'Sistem' };

    var state = { page: 1, riskOnly: false, open: {} };

    // ---------- util ----------
    function roleLabel(role) { return ROLE_LABEL[role] || 'Sistem'; }
    function entityLabel(entity) { return ELIPS.AUDIT_ENTITY_LABELS[entity] || EXTRA_ENTITY_LABELS[entity] || entity || '-'; }
    function actionLabel(action) { return EXTRA_ACTION_LABELS[action] || ELIPS.auditActionLabel(action); }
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

    // ---------- filter ----------
    function readRange() {
        var r = $('auRange').value;
        if (r === 'today') return { from: daysAgoKey(0), to: daysAgoKey(0) };
        if (r === '7') return { from: daysAgoKey(6), to: '' };
        if (r === '30') return { from: daysAgoKey(29), to: '' };
        if (r === 'custom') return { from: $('auFrom').value, to: $('auTo').value };
        return { from: '', to: '' };
    }
    function filtered() {
        var range = readRange();
        // Aturan: role karyawan hanya melihat aktivitas akunnya sendiri.
        var actorFilter = __isKaryawan ? ((__u && (__u.name || __u.email)) || '') : $('auActor').value;
        var logs = ELIPS.getAuditLogs({
            search: $('auQ').value.trim(),
            action: $('auAction').value,
            actor: actorFilter,
            from: range.from,
            to: range.to
        });
        if (__isKaryawan && __u) {
            var myId = String(__u.id || '');
            var myName = String(__u.name || '').toLowerCase();
            logs = logs.filter(function (l) {
                var aid = String(l.actorId || l.actor_id || l.actor || '');
                if (myId && aid) return aid === myId;
                var an = String(l.actorName || l.actor || '').toLowerCase();
                return myName && an === myName;
            });
        }
        var domain = $('auDomain').value;
        if (domain) logs = logs.filter(function (l) { return domainOf(l.entity) === domain; });
        if (state.riskOnly) logs = logs.filter(function (l) { return SENSITIVE_ACTIONS.indexOf(l.action) !== -1; });
        return logs;
    }

    function fillSelects() {
        var h = '<option value="">Semua domain</option>';
        Object.keys(DOMAINS).forEach(function (k) { h += option(k, DOMAINS[k].label); });
        h += option('lainnya', 'Lainnya');
        $('auDomain').innerHTML = h;

        h = '<option value="">Semua aksi</option>';
        Object.keys(ELIPS.AUDIT_ACTION_LABELS).forEach(function (k) { h += option(k, ELIPS.AUDIT_ACTION_LABELS[k]); });
        Object.keys(EXTRA_ACTION_LABELS).forEach(function (k) { h += option(k, EXTRA_ACTION_LABELS[k]); });
        $('auAction').innerHTML = h;

        var current = $('auActor').value;
        h = '<option value="">Semua aktor</option>';
        ELIPS.getAuditActors().forEach(function (a) {
            h += option(a.id === null ? 'system' : String(a.id), a.name + ' (' + roleLabel(a.role) + ')');
        });
        $('auActor').innerHTML = h;
        $('auActor').value = current;
        if ($('auActor').value !== current) $('auActor').value = '';
        if (__isKaryawan) {
            var actorWrap = $('auActor') ? ($('auActor').closest ? $('auActor').closest('label, .form-group, .rp-filter, .us-field, .au-filter') : $('auActor').parentNode) : null;
            if (actorWrap) actorWrap.style.display = 'none';
        }
    }

    // ---------- statistik ----------
    function renderStats() {
        var all = ELIPS.getAuditLogs();
        if (__isKaryawan && __u) {
            var myId = String(__u.id || '');
            var myName = String(__u.name || '').toLowerCase();
            all = all.filter(function (l) {
                var aid = String(l.actorId || l.actor_id || l.actor || '');
                if (myId && aid) return aid === myId;
                var an = String(l.actorName || l.actor || '').toLowerCase();
                return myName && an === myName;
            });
        }
        var today = dateKey(new Date()), weekStart = daysAgoKey(6);
        var nToday = 0, nRisk = 0, actors = {};
        all.forEach(function (l) {
            var k = l.createdAt ? dateKey(new Date(l.createdAt)) : '';
            if (k === today) nToday++;
            if (k >= weekStart && SENSITIVE_ACTIONS.indexOf(l.action) !== -1) nRisk++;
            actors[l.actorId === null || l.actorId === undefined ? 'system' : l.actorId] = true;
        });
        $('auStatTotal').textContent = all.length;
        $('auStatCap').textContent = __isKaryawan ? 'aktivitas akun Anda' : 'dari batas ' + AUDIT_LIMIT.toLocaleString('id-ID');
        $('auStatToday').textContent = nToday;
        $('auStatActors').textContent = Object.keys(actors).length;
        $('auStatRiskN').textContent = nRisk;
    }

    // ---------- tabel ----------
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

    function render() {
        var logs = filtered();
        var total = logs.length;
        var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        if (state.page > pages) state.page = pages;
        var slice = logs.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);

        renderStats();
        $('auCount').textContent = total + ' dari ' + ELIPS.getAuditLogs().length + ' aktivitas';
        $('auStatRisk').setAttribute('aria-pressed', String(state.riskOnly));
        $('auStatRisk').classList.toggle('is-active', state.riskOnly);
        $('auRiskChip').hidden = !state.riskOnly;

        if (!total) {
            $('auTable').innerHTML = '<p class="au-empty">Belum ada aktivitas yang cocok dengan filter.</p>';
        } else {
            $('auTable').innerHTML = '<table class="rp-table au-table"><thead><tr><th>Waktu</th><th>Aktor</th><th>Aksi</th><th>Objek</th><th>Detail</th><th><span class="us-sr">Buka detail</span></th></tr></thead><tbody>' +
                slice.map(rowHtml).join('') + '</tbody></table>';
        }
        renderPager(pages, total);
    }

    function renderPager(pages, total) {
        if (pages <= 1) { $('auPager').innerHTML = total ? '<span class="us-count">Menampilkan semua ' + total + '</span>' : ''; return; }
        var from = (state.page - 1) * PAGE_SIZE + 1, to = Math.min(total, state.page * PAGE_SIZE);
        $('auPager').innerHTML = '<span class="us-count">Menampilkan ' + from + '–' + to + ' dari ' + total + '</span><span class="lm-pages">' +
            '<button type="button" class="btn btn-outline" data-page="' + (state.page - 1) + '"' + (state.page <= 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya"><i class="bi bi-chevron-left"></i></button>' +
            '<b>' + state.page + ' / ' + pages + '</b>' +
            '<button type="button" class="btn btn-outline" data-page="' + (state.page + 1) + '"' + (state.page >= pages ? ' disabled' : '') + ' aria-label="Halaman berikutnya"><i class="bi bi-chevron-right"></i></button></span>';
    }

    function refresh() { state.page = 1; render(); }

    // ---------- ekspor ----------
    function csvCell(v) { return '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"'; }
    function exportCsv() {
        var logs = filtered();
        if (!logs.length) { ELIPS.toast('Tidak ada data audit untuk diekspor.'); return; }
        var rows = [['Waktu', 'Aktor', 'Role', 'Aksi', 'Domain', 'Entitas', 'Objek', 'Detail']];
        logs.forEach(function (l) {
            var d = domainOf(l.entity);
            rows.push([l.createdAt, l.actorName, roleLabel(l.actorRole), actionLabel(l.action),
                d === 'lainnya' ? 'Lainnya' : DOMAINS[d].label, entityLabel(l.entity), l.entityLabel, l.detail]);
        });
        var csv = '﻿' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n');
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

    // ---------- peristiwa ----------
    fillSelects();
    render();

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
        render();
    });
    $('auPager').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-page]');
        if (!btn || btn.disabled) return;
        state.page = Number(btn.getAttribute('data-page')) || 1;
        render();
        $('auListTitle').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});