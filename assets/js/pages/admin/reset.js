// Direktori: assets/js/pages/admin/reset.js
// ELIPS LMS - skrip halaman admin/reset.php (reset data per kelompok)
// Aksi: system.resetPreview (daftar kelompok, jumlah data, dan kelompok yang ikut terhapus),
// system.resetData (hapus). Ketergantungan antar kelompok dihitung server; halaman hanya menampilkannya.
document.addEventListener('DOMContentLoaded', function () {
    ELIPS.requireRole('admin');

    var $ = function (id) { return document.getElementById(id); };
    var esc = function (v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); };
    var fmt = function (n) { return Number(n).toLocaleString('id-ID'); };

    var meta = null;        // data dari system.resetPreview
    var byKey = {};         // key -> kelompok
    var picked = {};        // pilihan eksplisit admin: key -> true
    var busy = false;
    var page = 1;
    var pagination = { page: 1, pageSize: 20, total: 0, totalPages: 1 };

    // Buang sisa data demo lama di browser (localStorage "elips_*") agar tidak tampil kembali.
    function clearStaleLocalData() {
        try {
            Object.keys(localStorage).forEach(function (key) {
                if (key.indexOf('elips_') === 0 && key !== 'elips_session') localStorage.removeItem(key);
            });
        } catch (err) { /* abaikan */ }
    }

    function showError(id, message) {
        var el = $(id);
        el.textContent = message || '';
        el.hidden = !message;
    }

    // Kelompok yang benar-benar terhapus: pilihan + semua yang bergantung padanya.
    function effective() {
        var out = {};
        Object.keys(picked).forEach(function (key) {
            if (!picked[key] || !byKey[key]) return;
            out[key] = true;
            byKey[key].requires.forEach(function (dep) { out[dep] = true; });
        });
        return out;
    }
    // Kelompok yang terkunci karena diperlukan kelompok lain: key -> [label pemilih].
    function lockedBy() {
        var map = {};
        Object.keys(picked).forEach(function (key) {
            if (!picked[key] || !byKey[key]) return;
            byKey[key].requires.forEach(function (dep) {
                (map[dep] = map[dep] || []).push(byKey[key].label);
            });
        });
        return map;
    }

    function load() {
        var res = ELIPS.api.call('system.resetPreview', { page: page, pageSize: 20 });
        if (!res || !res.ok) {
            showError('rsLoadError', (res && res.message) || 'Gagal memuat daftar data.');
            $('rsCount').textContent = '';
            return;
        }
        meta = res.data;
        byKey = meta.groupIndex || {};
        (meta.groups || []).forEach(function (g) { byKey[g.key] = g; });
        pagination = meta.pagination || { page: page, pageSize: 20, total: meta.groups.length, totalPages: 1 };
        page = pagination.page || page;
        if (!Object.keys(picked).length) { /* pertahankan pilihan lintas halaman */ }
        renderChips();
        render();
    }

    function renderChips() {
        var h = meta.enabled ? '<span class="rs-chip is-ok">Reset aktif di server ini</span>' : '<span class="rs-chip is-bad">Reset dinonaktifkan di server ini</span>';
        h += '<span class="rs-chip">Akun admin: ' + fmt(meta.admins) + ' (tetap ada)</span>';
        if (meta.last) {
            var d = new Date(meta.last.at);
            h += '<span class="rs-chip">Reset terakhir: ' + esc(isNaN(d.getTime()) ? '-' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })) + ' oleh ' + esc(meta.last.actor) + '</span>';
        }
        $('rsChips').innerHTML = h;
    }

    function render() {
        if (!meta) return;
        var eff = effective(), locks = lockedBy();
        var focusId = document.activeElement && document.activeElement.id;
        var sections = [];
        meta.groups.forEach(function (g) { if (sections.indexOf(g.section) === -1) sections.push(g.section); });

        var html = '<table class="rp-table rs-table"><thead><tr><th><span class="us-sr">Pilih</span></th><th>Kelompok data</th><th class="rs-r">Jumlah</th></tr></thead><tbody>';
        sections.forEach(function (sec) {
            html += '<tr class="rs-sec"><th colspan="3">' + esc(sec) + '</th></tr>';
            meta.groups.filter(function (g) { return g.section === sec; }).forEach(function (g) {
                var on = !!eff[g.key], locked = !!locks[g.key];
                var note = '';
                if (locked) note = '<span class="rs-why">Ikut terhapus bersama ' + esc(locks[g.key].join(', ')) + '</span>';
                else if (picked[g.key] && g.requires.length) note = '<span class="rs-why">Ikut menghapus: ' + esc(g.requires.map(function (k) { return byKey[k].label; }).join(', ')) + '</span>';
                html += '<tr class="rs-row' + (on ? ' is-on' : '') + '"><td class="rs-ck"><input type="checkbox" id="rsg-' + esc(g.key) + '" data-key="' + esc(g.key) + '"' + (on ? ' checked' : '') + (locked || busy ? ' disabled' : '') + '></td>' +
                    '<td><label for="rsg-' + esc(g.key) + '"><b>' + esc(g.label) + '</b><small>' + esc(g.hint) + '</small>' + note + '</label></td>' +
                    '<td class="rs-r rs-nw"><b>' + fmt(g.count) + '</b><small>' + esc(g.unit) + (g.files ? ' · ' + fmt(g.files) + ' berkas' : '') + '</small></td></tr>';
            });
        });
        html += '</tbody></table>';
        $('rsTable').innerHTML = html;
        if (ELIPS.pagination && $('rsPager')) {
            ELIPS.pagination.render('rsPager', {
                page: pagination.page,
                pageSize: pagination.pageSize,
                total: pagination.total
            }, function (next) {
                page = next;
                load();
            });
        }
        if (focusId && $(focusId)) $(focusId).focus();

        var effKeys = Object.keys(eff);
        var rows = 0, files = 0;
        effKeys.forEach(function (k) { rows += byKey[k].count; files += byKey[k].files; });
        var totalGroups = Number((pagination && pagination.total) || meta.groups.length);
        $('rsCount').textContent = totalGroups + ' kelompok data';
        $('rsSumGroups').textContent = effKeys.length + ' dari ' + totalGroups;
        $('rsSumRows').textContent = fmt(rows);
        $('rsSumFiles').textContent = fmt(files);

        var auto = effKeys.filter(function (k) { return !picked[k]; });
        $('rsAuto').hidden = !auto.length;
        $('rsAuto').innerHTML = auto.length ? 'Ikut terpilih karena bergantung pada pilihanmu: <b>' + esc(auto.map(function (k) { return byKey[k].label; }).join(', ')) + '</b>.' : '';

        var settingsOn = !!eff.pengaturan;
        $('rsKeep').textContent = 'Tetap ada: akun admin' + (settingsOn ? '.' : ' dan pengaturan aplikasi.') + (eff.akun_tentor ? ' Kelas yang tersisa kehilangan tentornya.' : '');

        var all = effKeys.length === Number((pagination && pagination.total) || meta.groups.length);
        var phrase = all ? meta.phraseAll : meta.phrasePartial;
        $('rsPhraseText').textContent = phrase;
        refreshConfirm();
    }

    function refreshConfirm() {
        if (!meta) return;
        var eff = Object.keys(effective());
        var phrase = eff.length === Object.keys(byKey).length ? meta.phraseAll : meta.phrasePartial;
        $('rsConfirm').disabled = busy || !meta.enabled || !eff.length ||
            $('rsPhrase').value.trim() !== phrase || $('rsPassword').value === '';
    }

    function preset(name) {
        picked = {};
        if (name === 'log') { picked.audit = true; picked.notif = true; }
        // byKey memuat SEMUA kelompok (semua halaman); meta.groups hanya halaman aktif.
        else if (name === 'test') Object.keys(byKey).forEach(function (key) { if (key !== 'pengaturan') picked[key] = true; });
        else if (name === 'all') Object.keys(byKey).forEach(function (key) { picked[key] = true; });
        showError('rsError', '');
        render();
    }

    function confirmReset() {
        var eff = Object.keys(effective());
        showError('rsError', '');
        busy = true;
        render();
        var res = ELIPS.api.call('system.resetData', {
            password: $('rsPassword').value,
            confirm: $('rsPhrase').value.trim(),
            groups: eff
        });
        busy = false;
        if (!res || !res.ok) {
            showError('rsError', (res && res.message) || 'Reset gagal.');
            render();
            return;
        }
        ELIPS.toast(res.message);
        clearStaleLocalData();
        setTimeout(function () { window.location.reload(); }, 1200);
    }

    $('rsTable').addEventListener('change', function (e) {
        var box = e.target.closest('input[data-key]');
        if (!box) return;
        picked[box.getAttribute('data-key')] = box.checked;
        if (!box.checked) delete picked[box.getAttribute('data-key')];
        showError('rsError', '');
        render();
    });
    document.querySelector('.rs-presets').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-preset]');
        if (btn) preset(btn.getAttribute('data-preset'));
    });
    $('rsPhrase').addEventListener('input', refreshConfirm);
    $('rsPassword').addEventListener('input', refreshConfirm);
    $('rsConfirm').addEventListener('click', confirmReset);

    load();
});