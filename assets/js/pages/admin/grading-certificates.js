// Direktori: assets/js/pages/admin/grading-certificates.js
// ELIPS LMS - skrip halaman admin/grading-certificates.php (Nilai & Sertifikat)
// Langkah 1 predikat nilai (predicate.save), langkah 2-3 pengaturan sertifikat (settings.certificate.get/save),
// pratinjau template asli depan/belakang (settings.certificate.preview, async agar halaman tidak macet).
document.addEventListener('DOMContentLoaded', function () {
    var __u=ELIPS.getSessionUser?ELIPS.getSessionUser():ELIPS.getCurrentUser(); if(!__u || (__u.role!=='admin' && !(__u.role==='karyawan' && __u.division==='operasional'))) { ELIPS.requireRole('admin'); return; }
    var user = ELIPS.getSessionUser();
    if (!user || (user.role !== 'admin' && !(user.role === 'karyawan' && user.division === 'operasional'))) return;

    var $ = function (id) { return document.getElementById(id); };
    var esc = function (v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); };

    function call(action, payload) {
        var res = ELIPS.api.call(action, payload || {});
        return res || { ok: false, message: 'Gagal memproses permintaan.' };
    }
    function fmtDateTime(iso) {
        if (!iso) return '';
        var d = new Date(String(iso).replace(' ', 'T'));
        return isNaN(d.getTime()) ? '' : d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    // =============== 1. PREDIKAT NILAI ===============
    var body = $('gcPredBody');

    function rowHtml(r) {
        r = r || {};
        var num = function (v) { return v === undefined || v === null || v === '' ? '' : Number(v); };
        return '<tr data-row>' +
            '<td><input type="text" class="form-input gc-in gc-in-s" data-f="letter" maxlength="4" aria-label="Huruf" value="' + esc(r.letter || '') + '"></td>' +
            '<td><input type="text" class="form-input gc-in" data-f="label" aria-label="Label" placeholder="Label predikat" value="' + esc(r.label || '') + '"></td>' +
            '<td><input type="number" class="form-input gc-in gc-in-n" data-f="minScore" aria-label="Skor minimum" min="0" max="100" step="0.01" value="' + num(r.minScore) + '"></td>' +
            '<td><input type="number" class="form-input gc-in gc-in-n" data-f="maxScore" aria-label="Skor maksimum" min="0" max="100" step="0.01" value="' + num(r.maxScore) + '"></td>' +
            '<td class="gc-c"><input type="checkbox" data-f="isActive" aria-label="Aktif"' + (r.isActive === false ? '' : ' checked') + '></td>' +
            '<td><button type="button" class="btn btn-ghost lm-danger" data-del title="Hapus rentang" aria-label="Hapus rentang"><i class="bi bi-trash"></i></button></td>' +
            '</tr>';
    }
    function renderPred() {
        var ranges = ELIPS.getPredicateRanges().slice().sort(function (a, b) { return Number(b.minScore) - Number(a.minScore); });
        body.innerHTML = ranges.map(rowHtml).join('') || '<tr data-empty><td colspan="6" class="st-empty">Belum ada rentang predikat.</td></tr>';
        refreshPred();
    }
    function readRows() {
        var out = [];
        body.querySelectorAll('[data-row]').forEach(function (tr, i) {
            var g = function (f) { return tr.querySelector('[data-f="' + f + '"]'); };
            out.push({
                letter: g('letter').value.trim(), label: g('label').value.trim(),
                minScore: g('minScore').value === '' ? null : Number(g('minScore').value),
                maxScore: g('maxScore').value === '' ? null : Number(g('maxScore').value),
                sortOrder: i + 1, isActive: g('isActive').checked
            });
        });
        return out;
    }
    var RAMP = ['#c43d3d', '#e0603a', '#ee8a2a', '#f0a830', '#e0c23a', '#b9c94a', '#8cc152', '#58b878', '#2f9e5b'];
    function rampColor(i, n) { return RAMP[n <= 1 ? RAMP.length - 1 : Math.round((i / (n - 1)) * (RAMP.length - 1))]; }
    function textOn(hex) {
        var r = parseInt(hex.substr(1, 2), 16), g = parseInt(hex.substr(3, 2), 16), b = parseInt(hex.substr(5, 2), 16);
        return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#2a1708' : '#fff';
    }
    function paintScale(active) {
        var sorted = active.filter(function (r) { return r.minScore !== null && r.maxScore !== null && !isNaN(r.minScore) && !isNaN(r.maxScore); })
            .sort(function (a, b) { return a.minScore - b.minScore; });
        var html = '', cursor = 0;
        sorted.forEach(function (r, i) {
            if (r.minScore > cursor + 0.011) html += '<i class="gc-seg is-gap" style="flex:' + (r.minScore - cursor) + '" title="Celah"></i>';
            var w = Math.max(0.6, (r.maxScore >= 100 ? 100 : r.maxScore + 0.01) - r.minScore);
            var col = rampColor(i, sorted.length);
            html += '<i class="gc-seg" style="flex:' + w + ';background:' + col + ';color:' + textOn(col) + '" title="' + esc(r.letter) + ' ' + r.minScore + '-' + r.maxScore + '">' + (w > 3.4 ? esc(r.letter) : '') + '</i>';
            cursor = Math.max(cursor, r.maxScore + 0.01);
        });
        if (cursor < 99.99) html += '<i class="gc-seg is-gap" style="flex:' + (100 - cursor) + '" title="Celah"></i>';
        $('gcScale').innerHTML = html || '<i class="gc-seg is-gap" style="flex:1"></i>';
    }
    function coverage(active) {
        if (!active.length) return { ok: false, text: 'Tidak ada rentang aktif.' };
        var rows = active.slice().sort(function (a, b) { return Number(a.minScore) - Number(b.minScore); });
        var gap = false, overlap = false, covered = 0;
        rows.forEach(function (r, i) {
            if (r.minScore === null || r.maxScore === null || isNaN(r.minScore) || isNaN(r.maxScore)) { gap = true; return; }
            if (i === 0) { covered = r.maxScore; if (r.minScore > 0) gap = true; return; }
            if (r.minScore <= rows[i - 1].maxScore) overlap = true;
            else if (Math.round((r.minScore - rows[i - 1].maxScore) * 100) / 100 > 0.01) gap = true;
            covered = Math.max(covered, r.maxScore);
        });
        var ok = !gap && !overlap && covered >= 100;
        return { ok: ok, text: ok ? 'Rentang menutup skala 0–100 tanpa celah dan tanpa tumpang tindih.' : (overlap ? 'Rentang tumpang tindih.' : (gap ? 'Masih ada celah atau nilai kosong pada rentang.' : 'Rentang belum mencapai skor 100.')) };
    }
    function testScore() {
        var v = $('gcTestIn').value, out = $('gcTestOut');
        if (v === '' || isNaN(Number(v))) { out.textContent = '-'; return; }
        var x = Math.max(0, Math.min(100, Number(v)));
        var rows = readRows().filter(function (r) { return r.isActive && r.minScore !== null && r.maxScore !== null; }).sort(function (a, b) { return a.minScore - b.minScore; });
        var hit = null;
        rows.forEach(function (r) { if (x >= r.minScore) hit = r; });
        out.innerHTML = hit ? '<b>' + esc(hit.letter) + '</b> <span>' + esc(hit.label) + '</span>' : '<span>Di luar rentang aktif</span>';
    }
    function refreshPred() {
        var active = readRows().filter(function (r) { return r.isActive; });
        paintScale(active);
        var c = coverage(active);
        var el = $('gcCover');
        el.textContent = (c.ok ? '✓ ' : '! ') + c.text;
        el.className = 'gc-cover ' + (c.ok ? 'is-ok' : 'is-bad');
        testScore();
    }
    body.addEventListener('input', refreshPred);
    body.addEventListener('change', refreshPred);
    body.addEventListener('click', function (e) {
        var b = e.target.closest('[data-del]');
        if (!b) return;
        var tr = b.closest('[data-row]');
        if (tr) tr.parentNode.removeChild(tr);
        refreshPred();
    });
    $('gcTestIn').addEventListener('input', testScore);
    $('gcPredAdd').addEventListener('click', function () {
        var empty = body.querySelector('[data-empty]');
        if (empty) body.innerHTML = '';
        var t = document.createElement('tbody');
        t.innerHTML = rowHtml({ isActive: true });
        body.appendChild(t.firstElementChild);
        refreshPred();
        var last = body.querySelector('[data-row]:last-child [data-f="letter"]');
        if (last) last.focus();
    });
    $('gcPredSave').addEventListener('click', function () {
        var res = ELIPS.savePredicateRanges({ ranges: readRows(), actorId: user.id });
        ELIPS.toast(res.message, res.ok ? undefined : 'error');
        if (res.ok) { renderPred(); loadPreview(); }
    });
    $('gcPredReset').addEventListener('click', function () {
        if (!window.confirm('Kembalikan rentang predikat ke default A–E?')) return;
        var res = ELIPS.savePredicateRanges({ ranges: ELIPS.defaultPredicateRanges(), actorId: user.id });
        ELIPS.toast(res.message, res.ok ? undefined : 'error');
        if (res.ok) { renderPred(); loadPreview(); }
    });

    // =============== 2 & 3. PENGATURAN SERTIFIKAT ===============
    var saved = null;
    var ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    (function () {
        var s = '';
        for (var i = 1; i <= 10; i++) s += '<option value="' + i + '">' + i + ' tahun</option>';
        $('gcYears').innerHTML = s;
    })();

    function fillCert(s) {
        saved = s;
        $('gcAuto').checked = !!s.autoIssue;
        $('gcSelf').checked = !!s.selfRegistration;
        $('gcPrefix').value = s.numberPrefix;
        $('gcDigits').value = String(s.numberDigits);
        $('gcYears').value = String(s.validityYears);
        $('gcWarn').value = s.warnDays;
        $('gcRuleAt').textContent = s.updatedAt ? 'Disimpan ' + fmtDateTime(s.updatedAt) + (s.updatedBy ? ' oleh ' + s.updatedBy : '') : '';
        showCertError('');
        example();
    }
    function showCertError(m) { $('gcCertError').textContent = m || ''; $('gcCertError').hidden = !m; }
    function currentCert() {
        return {
            numberPrefix: $('gcPrefix').value.trim().toUpperCase(),
            numberDigits: Number($('gcDigits').value),
            validityYears: Number($('gcYears').value),
            warnDays: $('gcWarn').value === '' ? NaN : Number($('gcWarn').value)
        };
    }
    function certValid(c) {
        if (!/^[A-Z0-9]{1,6}$/.test(c.numberPrefix)) return 'Awalan nomor hanya huruf dan angka, 1 sampai 6 karakter.';
        if (isNaN(c.warnDays) || c.warnDays < 0 || c.warnDays > 1095 || Math.floor(c.warnDays) !== c.warnDays) return 'Peringatan kedaluwarsa harus 0 sampai 1095 hari.';
        return '';
    }
    function example() {
        var c = currentCert(), d = new Date();
        var seq = '123';
        while (seq.length < c.numberDigits) seq = '0' + seq;
        $('gcExample').textContent = (c.numberPrefix || '…') + ' / ' + seq + ' / EA / ' + ROMAN[d.getMonth() + 1] + ' / ' + d.getFullYear();
    }

    $('gcRuleSave').addEventListener('click', function () {
        var res = call('settings.certificate.save', { autoIssue: $('gcAuto').checked, selfRegistration: $('gcSelf').checked });
        if (!res.ok) { ELIPS.toast(res.message, 'error'); return; }
        fillCert(res.data);
        ELIPS.toast('Aturan penerbitan disimpan.');
    });
    $('gcCertSave').addEventListener('click', function () {
        var c = currentCert(), err = certValid(c);
        if (err) { showCertError(err); return; }
        var res = call('settings.certificate.save', c);
        if (!res.ok) { showCertError(res.message); return; }
        fillCert(res.data);
        ELIPS.toast('Nomor dan masa berlaku disimpan.');
    });
    $('gcCertCancel').addEventListener('click', function () { if (saved) { fillCert(saved); loadPreview(); } });
    ['gcPrefix', 'gcDigits', 'gcYears', 'gcWarn'].forEach(function (id) {
        $(id).addEventListener('input', function () { example(); schedulePreview(); });
        $(id).addEventListener('change', function () { example(); schedulePreview(); });
    });

    // =============== PRATINJAU TEMPLATE ASLI ===============
    var side = 'front', seq = 0, timer = null;
    function schedulePreview() { clearTimeout(timer); timer = setTimeout(loadPreview, 700); }
    function loadPreview() {
        var c = currentCert();
        var img = $('gcPrevImg'), load = $('gcPrevLoad');
        if (certValid(c) !== '' && !/^[A-Z0-9]{1,6}$/.test(c.numberPrefix)) return;
        var mine = ++seq;
        load.hidden = false;
        load.textContent = 'Membuat pratinjau…';
        img.classList.add('is-stale');
        var payload = { side: side, numberPrefix: c.numberPrefix, numberDigits: c.numberDigits, validityYears: c.validityYears };
        fetch(ELIPS.api.base || 'api/index.php', {
            method: 'POST', credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'settings.certificate.preview', payload: payload })
        }).then(function (r) { return r.json(); }).then(function (res) {
            if (mine !== seq) return;
            if (!res || !res.ok) { load.textContent = (res && res.message) || 'Pratinjau tidak dapat dibuat.'; return; }
            img.src = res.data.image;
            img.alt = 'Pratinjau sertifikat sisi ' + (side === 'back' ? 'belakang' : 'depan');
            img.hidden = false;
            img.classList.remove('is-stale');
            load.hidden = true;
        }).catch(function () {
            if (mine !== seq) return;
            load.textContent = 'Pratinjau tidak dapat dimuat. Coba muat ulang halaman.';
        });
    }
    document.querySelectorAll('.gc-sides .us-tab').forEach(function (b) {
        b.addEventListener('click', function () {
            side = b.getAttribute('data-side');
            document.querySelectorAll('.gc-sides .us-tab').forEach(function (x) {
                var on = x === b;
                x.classList.toggle('is-active', on);
                x.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            loadPreview();
        });
    });

    renderPred();
    var g = call('settings.certificate.get', {});
    if (g.ok) fillCert(g.data); else showCertError(g.message);
    loadPreview();
});