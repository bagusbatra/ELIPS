// Direktori: assets/js/pages/admin/certificates.js
// ELIPS LMS - halaman Sertifikat admin (gabungan Kelola Sertifikat + Terbit Sertifikat).
// Registri semua sertifikat, pratinjau, terbit massal, persetujuan draft, arsip akan kedaluwarsa.
document.addEventListener('DOMContentLoaded', function () {
    var user = ELIPS.getSessionUser();
    if (!user || (user.role !== 'admin' && !(user.role === 'karyawan' && user.division === 'operasional'))) return;

    var $ = function (id) { return document.getElementById(id); };
    var base = (typeof window.ELIPS_BASE === 'string' ? window.ELIPS_BASE : '');
    var rows = [];
    var expiringKeys = [];
    var counts = {};
    var tab = 'all';
    var pickupFilter = '';
    var selected = {};      // key -> true (baris siap yang dicentang)
    var current = null;     // key baris yang dibuka di pratinjau

    function esc(v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); }
    function fm(a) { return a === null || a === undefined ? '-' : String(Math.round(a * 10) / 10).replace('.', ','); }
    function initials(name) {
        return String(name || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
    }
    function fileUrl(id, format, side) {
        return base + '/api/index.php?action=certificate.file&id=' + id + '&format=' + format + (side ? '&side=' + side : '');
    }
    function setError(message) {
        var el = $('certError');
        el.textContent = message || '';
        el.hidden = !message;
    }

    var STATE = {
        ready: ['Siap diterbitkan', 'ct-pill-ready'],
        nilai: ['Nilai belum lengkap', 'ct-pill-wait'],
        bayar: ['Belum lunas', 'ct-pill-block'],
        draft: ['Draft menunggu persetujuan', 'ct-pill-wait'],
        done: ['Terbit', 'ct-pill-done'],
        exp: ['Kedaluwarsa', 'ct-pill-exp']
    };
    function stateKey(r) { return r.state === 'done' && r.expired ? 'exp' : r.state; }
    function pill(r) {
        var m = STATE[stateKey(r)];
        return '<span class="ct-pill ' + m[1] + '">' + esc(m[0]) + '</span>';
    }
    function group(r) { return r.state === 'nilai' || r.state === 'bayar' ? 'hold' : r.state; }

    function left(days) {
        if (days === null || days === undefined) return '';
        var d = Math.abs(days);
        var txt = d < 60 ? d + ' hari' : (d < 730 ? Math.round(d / 30) + ' bulan' : (Math.round(d / 36.5) / 10).toString().replace('.', ',') + ' tahun');
        return days < 0 ? 'Lewat ' + txt : 'Sisa ' + txt;
    }
    function leftClass(days) { return days < 0 ? 'ct-left-exp' : (days <= 90 ? 'ct-left-soon' : 'ct-left-ok'); }

    // ---------- Data ----------

    function load() {
        var result = ELIPS.api.call('cert.registry', {});
        if (!result.ok) {
            setError(result.message || 'Gagal memuat sertifikat.');
            rows = []; expiringKeys = [];
        } else {
            setError('');
            rows = result.data.rows || [];
            expiringKeys = result.data.expiring || [];
        }
        Object.keys(selected).forEach(function (k) {
            var r = byKey(k);
            if (!r || r.state !== 'ready') delete selected[k];
        });
        if (current && !byKey(current)) current = null;
        fillClasses();
        render();
    }

    function byKey(k) { return rows.filter(function (r) { return r.key === k; })[0] || null; }

    function fillClasses() {
        var sel = $('certClass'), keep = sel.value, seen = {}, opts = '<option value="">Semua angkatan</option>';
        rows.forEach(function (r) {
            if (r.classId && !seen[r.classId]) { seen[r.classId] = true; opts += '<option value="' + r.classId + '">' + esc(r.className || r.course) + '</option>'; }
        });
        sel.innerHTML = opts;
        sel.value = seen[keep] ? keep : '';
    }

    function scoped() {
        var cls = $('certClass').value, q = $('certSearch').value.trim().toLowerCase();
        var pf = pickupFilter;
        return rows.filter(function (r) {
            if (cls && String(r.classId) !== cls) return false;
            if (pf === 'picked' && !(r.state === 'done' && r.pickedUp)) return false;
            if (pf === 'not_picked' && !(r.state === 'done' && !r.pickedUp)) return false;
            if (!q) return true;
            return (r.name + ' ' + r.email + ' ' + r.course + ' ' + r.className + ' ' + r.number).toLowerCase().indexOf(q) !== -1;
        });
    }

    // ---------- Registri ----------

    function render() {
        var base_ = scoped();
        var c = { all: base_.length, ready: 0, hold: 0, draft: 0, done: 0 };
        base_.forEach(function (r) { c[group(r)] += 1; });
        $('certTabAll').textContent = c.all; $('certTabReady').textContent = c.ready; $('certTabHold').textContent = c.hold;
        $('certTabDraft').textContent = c.draft; $('certTabDone').textContent = c.done;
        var all = { ready: 0, hold: 0, draft: 0, done: 0, picked: 0 };
        rows.forEach(function (r) { all[group(r)] += 1; if (r.state === 'done' && r.pickedUp) all.picked++; });
        $('certStatReady').textContent = all.ready; $('certStatHold').textContent = all.hold;
        $('certStatDraft').textContent = all.draft; $('certStatDone').textContent = all.done;
        var doneSub = $('certStatDone') && $('certStatDone').parentNode ? $('certStatDone').parentNode.querySelector('.us-stat-sub') : null;
        if (doneSub) doneSub.textContent = all.picked + ' sudah diambil';
        var pfWrap = $('certPickupFilterWrap');
        if (pfWrap) pfWrap.style.display = (tab === 'done') ? '' : 'none';
        if (tab !== 'done' && pickupFilter) { pickupFilter = ''; var pf = $('certPickupFilter'); if (pf) pf.value = ''; }
        Array.prototype.forEach.call($('certStats').querySelectorAll('.us-stat'), function (b) {
            b.classList.toggle('is-active', b.getAttribute('data-filter') === tab);
        });
        counts = c;

        var list = base_.filter(function (r) { return tab === 'all' || group(r) === tab; });
        setText('certCount', list.length + ' sertifikat');
        var head = '<div class="ct-row ct-head" role="row"><span class="ct-c-check"><input type="checkbox" id="certAll" aria-label="Pilih semua yang siap"' + (allReadyChecked(list) ? ' checked' : '') + '></span>'
            + '<span class="ct-c-name">Peserta</span><span class="ct-c-course">Kursus</span><span class="ct-c-avg">Nilai</span><span class="ct-c-state">Status</span></div>';
        $('certTable').innerHTML = head + (list.length ? list.map(rowHtml).join('') : '<div class="crs-empty-note">Tidak ada sertifikat yang cocok.</div>');
        updateIssueButton();
        renderPreview();
        renderExpiring();
    }

    function setText(id, v) { $(id).textContent = v; }
    function allReadyChecked(list) {
        var ready = list.filter(function (r) { return r.state === 'ready'; });
        return ready.length > 0 && ready.every(function (r) { return selected[r.key]; });
    }

    function rowHtml(r) {
        var box = r.state === 'ready'
            ? '<input type="checkbox" class="ct-pick" data-key="' + esc(r.key) + '" aria-label="Pilih ' + esc(r.name) + '"' + (selected[r.key] ? ' checked' : '') + '>'
            : '<input type="checkbox" disabled aria-label="Tidak bisa dipilih">';
        var pickupBadge = '';
        if (r.state === 'done') {
            pickupBadge = r.pickedUp
                ? ' <span class="ct-pill ct-pill-done" style="margin-left:.35rem">Sudah diambil</span>'
                : ' <span class="ct-pill ct-pill-wait" style="margin-left:.35rem">Belum diambil</span>';
        }
        var sub = r.note ? '<span class="ct-sub ct-sub-warn">' + esc(r.note) + '</span>' : (r.number ? '<span class="ct-sub">' + esc(r.number) + '</span>' : '');
        return '<div class="ct-row' + (current === r.key ? ' is-active' : '') + '" role="row" data-key="' + esc(r.key) + '" tabindex="0">'
            + '<span class="ct-c-check">' + box + '</span>'
            + '<span class="ct-c-name"><span class="ct-av" aria-hidden="true">' + esc(initials(r.name)) + '</span><span class="ct-who"><b>' + esc(r.name) + '</b>' + sub + '</span></span>'
            + '<span class="ct-c-course">' + esc(r.course) + (r.className && r.className.indexOf(r.course) === -1 ? '<span class="ct-sub">' + esc(r.className) + '</span>' : '') + '</span>'
            + '<span class="ct-c-avg">' + fm(r.average) + '</span>'
            + '<span class="ct-c-state">' + pill(r) + pickupBadge + '</span></div>';
    }

    function updateIssueButton() {
        var n = Object.keys(selected).length;
        $('certIssueBtn').disabled = n === 0;
        setText('certIssueLabel', n ? 'Terbitkan ' + n + ' terpilih' : 'Terbitkan');
    }

    // ---------- Pratinjau ----------

    function kv(label, value) {
        return '<div class="crs-kv"><div class="crs-kv-label">' + esc(label) + '</div><div class="crs-kv-value">' + esc(value) + '</div></div>';
    }

    function renderPreview() {
        var box = $('certPreview');
        var r = current ? byKey(current) : null;
        if (!r) {
            box.innerHTML = '<div class="crs-empty-note">Pilih peserta di daftar untuk melihat pratinjau, nomor, dan unduhan sertifikat.</div>';
            return;
        }
        var html = '<div class="ct-p-head"><span class="ct-av ct-av-lg" aria-hidden="true">' + esc(initials(r.name)) + '</span><div class="ct-p-titles"><h3 class="crs-d-title">' + esc(r.name) + '</h3>'
            + '<p class="crs-d-sub">' + esc(r.className && r.className.indexOf(r.course) !== -1 ? r.className : r.course + (r.className ? ' · ' + r.className : '')) + '</p></div>' + pill(r) + '</div>';
        var pic = '';
        if (r.state === 'done' && r.hasFiles && r.certificateId) {
            pic = '<a class="ct-pic" target="_blank" rel="noopener noreferrer" href="' + fileUrl(r.certificateId, 'pdf') + '"><img src="' + fileUrl(r.certificateId, 'jpg', 'front') + '" alt="Pratinjau sertifikat ' + esc(r.name) + '" onerror="this.parentNode.classList.add(\'is-empty\');this.remove();"><span class="ct-pic-empty">Pratinjau tidak tersedia</span></a>';
        } else {
            pic = '<div class="ct-pic ct-pic-mock"><div class="ct-mock"><small>SERTIFIKAT</small><b>' + esc(r.name) + '</b><span>' + esc(r.course) + '</span>' + (r.number ? '<em>' + esc(r.number) + '</em>' : '') + '</div></div>';
        }
        html += pic;
        var kvs = kv('Nilai rata-rata', fm(r.average) + (r.predicate ? ' (' + r.predicate + ')' : ''));
        if (r.totalJp) kvs += kv('Durasi', fm(r.totalJp) + ' JP');
        if (r.state === 'done') {
            kvs = kv('Nomor', r.number || '-') + kv('Terbit', r.issuedAt ? ELIPS.formatDate(r.issuedAt) : '-')
                + kv('Berlaku s.d.', r.validUntil ? ELIPS.formatDate(r.validUntil) : '-') + kv('Nilai', fm(r.average) + (r.predicate ? ' (' + r.predicate + ')' : ''));
        }
        html += '<div class="crs-kvs ct-kvs">' + kvs + '</div>';
        if (r.state === 'done' && r.validUntil && r.daysLeft !== null) {
            html += '<div class="ct-left ' + leftClass(r.daysLeft) + '">' + esc(left(r.daysLeft)) + ' masa berlaku</div>';
        }
        if (r.state === 'done') {
            if (r.hasFiles && r.certificateId) {
                html += '<div class="ct-actions"><b>Unduh</b><a class="btn btn-outline" href="' + fileUrl(r.certificateId, 'pdf') + '">PDF</a><a class="btn btn-outline" href="' + fileUrl(r.certificateId, 'jpg', 'front') + '">JPG</a><a class="btn btn-outline" href="' + fileUrl(r.certificateId, 'png', 'front') + '">PNG</a></div>';
                if (r.token) {
                    html += '<div class="ct-actions"><button type="button" class="btn btn-outline" data-copy="' + esc(r.token) + '">Salin tautan verifikasi</button><a class="btn btn-outline" target="_blank" rel="noopener noreferrer" href="' + base + '/verify-certificate.php?c=' + esc(r.token) + '">Buka halaman verifikasi</a></div>';
                }
            } else {
                html += '<div class="ct-actions"><a class="btn btn-outline" target="_blank" rel="noopener noreferrer" href="' + base + '/certificate-view.php?no=' + encodeURIComponent(r.number) + '">Lihat sertifikat</a></div><p class="ct-note">Sertifikat lama: berkas unduhan belum tersedia.</p>';
            }
            html += '<div class="crs-kvs ct-kvs" style="margin-top:.75rem"><div class="crs-kv"><div class="crs-kv-label">Pengambilan</div><div class="crs-kv-value">' + (r.pickedUp ? 'Sudah diambil' : 'Belum diambil') + '</div></div>'
                + (r.pickedUpAt ? '<div class="crs-kv"><div class="crs-kv-label">Waktu ambil</div><div class="crs-kv-value">' + esc(ELIPS.formatDateTime ? ELIPS.formatDateTime(r.pickedUpAt) : (r.pickedUpAt || '-')) + '</div></div>' : '')
                + (r.pickedUpBy ? '<div class="crs-kv"><div class="crs-kv-label">Petugas</div><div class="crs-kv-value">' + esc(r.pickedUpBy) + '</div></div>' : '')
                + (r.pickupNote ? '<div class="crs-kv"><div class="crs-kv-label">Catatan</div><div class="crs-kv-value">' + esc(r.pickupNote) + '</div></div>' : '')
                + '</div>';
            if (r.pickupPhotoUrl) {
                var purl = base + '/' + r.pickupPhotoUrl.replace(/^\//,'');
                html += '<div style="margin-top:.75rem"><div class="crs-kv-label" style="margin-bottom:.35rem">Foto bukti pengambilan</div><a href="' + esc(purl) + '" target="_blank" rel="noopener noreferrer"><img src="' + esc(purl) + '" alt="Foto bukti pengambilan" style="width:100%;max-width:260px;border-radius:10px;border:1px solid #e5e7eb"></a></div>';
            }
            if (!r.pickedUp) {
                html += '<p class="ct-note">Sertifikat ini belum dicatat diambil. Gunakan tombol "Scan Ambil Sertifikat" untuk mencatat penyerahan.</p>';
            }
        } else if (r.state === 'ready') {
            html += '<div class="ct-actions"><button type="button" class="btn btn-primary" data-issue-one="' + esc(r.key) + '"><i class="bi bi-patch-check"></i> Terbitkan sertifikat ini</button></div>'
                + '<p class="ct-note">Nomor dibuat otomatis saat diterbitkan dan tidak dapat diubah. Berlaku 3 tahun.</p>';
        } else if (r.state === 'bayar') {
            html += '<p class="ct-note ct-note-warn">' + esc(r.note) + '. Sertifikat bisa diterbitkan setelah tagihan lunas.</p><div class="ct-actions"><a class="btn btn-outline" href="' + base + '/admin/payments.php">Buka Pembayaran</a></div>';
        } else if (r.state === 'nilai') {
            html += '<p class="ct-note ct-note-warn">' + esc(r.note) + '. Menunggu tentor melengkapi nilai akhir.</p>';
        } else if (r.state === 'draft') {
            html += '<div class="ct-actions"><button type="button" class="btn btn-primary" data-approve="' + r.certificateId + '"><i class="bi bi-check-lg"></i> Setujui &amp; terbitkan</button></div>'
                + '<p class="ct-note">Draft dari alur lama yang diajukan tentor' + (r.issuedAt ? ' pada ' + esc(ELIPS.formatDate(r.issuedAt)) : '') + '.</p>';
        }
        box.innerHTML = html;
    }

    // ---------- Arsip akan kedaluwarsa ----------

    function renderExpiring() {
        var list = expiringKeys.map(byKey).filter(Boolean);
        var nExp = list.filter(function (r) { return r.expired; }).length;
        setText('certExpCount', list.length ? list.length + ' sertifikat' + (nExp ? ' · ' + nExp + ' sudah kedaluwarsa' : '') : 'Tidak ada');
        var head = '<div class="ct-row ct-head" role="row"><span class="ct-c-name">Peserta</span><span class="ct-c-course">Kursus</span><span class="ct-c-num">Nomor</span><span class="ct-c-date">Terbit</span><span class="ct-c-date">Kedaluwarsa</span><span class="ct-c-left">Sisa waktu</span><span class="ct-c-dl">Unduh</span></div>';
        if (!list.length) {
            $('certExpiring').innerHTML = '<div class="crs-empty-note">Belum ada sertifikat yang terbit lebih dari 2 tahun lalu.</div>';
            return;
        }
        $('certExpiring').innerHTML = head + list.map(function (r) {
            var dl = r.hasFiles && r.certificateId
                ? '<a class="ct-dl" href="' + fileUrl(r.certificateId, 'pdf') + '">PDF</a><a class="ct-dl" href="' + fileUrl(r.certificateId, 'jpg', 'front') + '">JPG</a><a class="ct-dl" href="' + fileUrl(r.certificateId, 'png', 'front') + '">PNG</a>' : '-';
            return '<div class="ct-row" role="row" data-key="' + esc(r.key) + '" data-exp="1" tabindex="0">'
                + '<span class="ct-c-name"><span class="ct-av" aria-hidden="true">' + esc(initials(r.name)) + '</span><span class="ct-who"><b>' + esc(r.name) + '</b></span></span>'
                + '<span class="ct-c-course">' + esc(r.course) + (r.className ? '<span class="ct-sub">' + esc(r.className) + '</span>' : '') + '</span>'
                + '<span class="ct-c-num">' + esc(r.number) + '</span>'
                + '<span class="ct-c-date">' + (r.issuedAt ? esc(ELIPS.formatDate(r.issuedAt)) : '-') + '</span>'
                + '<span class="ct-c-date"><b>' + esc(ELIPS.formatDate(r.validUntil)) + '</b></span>'
                + '<span class="ct-c-left"><span class="ct-left ' + leftClass(r.daysLeft) + '">' + esc(left(r.daysLeft)) + '</span></span>'
                + '<span class="ct-c-dl">' + dl + '</span></div>';
        }).join('');
    }

    // ---------- Aksi ----------

    function issue(keys) {
        var byClass = {};
        keys.forEach(function (k) {
            var r = byKey(k);
            if (r && r.state === 'ready') { (byClass[r.classId] = byClass[r.classId] || []).push(r.enrollmentId); }
        });
        var classIds = Object.keys(byClass);
        if (!classIds.length) return;
        var total = keys.length;
        if (!window.confirm('Terbitkan ' + total + ' sertifikat? Nomor sertifikat akan dibuat dan tidak dapat diubah.')) return;
        var done = 0, skipped = 0, lastError = '';
        classIds.forEach(function (cid) {
            var res = ELIPS.api.call('cert.issue', { classId: Number(cid), enrollmentIds: byClass[cid] });
            if (res.ok) { done += (res.data && res.data.issued) || 0; skipped += (res.data && res.data.skipped) || 0; }
            else { skipped += byClass[cid].length; lastError = res.message || lastError; }
        });
        ELIPS.toast(done ? done + ' sertifikat berhasil diterbitkan.' + (skipped ? ' ' + skipped + ' dilewati.' : '') : (lastError || 'Tidak ada sertifikat yang diterbitkan.'));
        selected = {};
        load();
    }

    on('certIssueBtn', 'click', function () { issue(Object.keys(selected)); });
    function on(id, evt, fn) { var el = $(id); if (el) el.addEventListener(evt, fn); }

    on('certPreview', 'click', function (event) {
        var one = event.target.closest('[data-issue-one]');
        if (one) { issue([one.getAttribute('data-issue-one')]); return; }
        var ap = event.target.closest('[data-approve]');
        if (ap) {
            if (!window.confirm('Setujui dan terbitkan e-sertifikat ini? Sertifikat akan berstatus Publish dan muncul di halaman siswa.')) return;
            var res = ELIPS.api.call('certificate.approve', { id: Number(ap.getAttribute('data-approve')) });
            ELIPS.toast(res.message || (res.ok ? 'Sertifikat disetujui.' : 'Gagal menyetujui.'));
            load();
            return;
        }
        var cp = event.target.closest('[data-copy]');
        if (cp) {
            var url = window.location.origin + base + '/verify-certificate.php?c=' + cp.getAttribute('data-copy');
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(url).then(function () { ELIPS.toast('Tautan verifikasi disalin.'); }, function () { ELIPS.toast(url); });
            } else { ELIPS.toast(url); }
        }
    });

    function openRow(row) {
        if (!row) return;
        current = row.getAttribute('data-key');
        render();
        if (row.getAttribute('data-exp')) {
            var p = $('certPreview');
            if (p && p.scrollIntoView) p.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
    function tableClick(event) {
        if (event.target.closest('a')) return;
        if (event.target.id === 'certAll') {
            var list = scoped().filter(function (r) { return tab === 'all' || group(r) === tab; }).filter(function (r) { return r.state === 'ready'; });
            var on_ = event.target.checked;
            list.forEach(function (r) { if (on_) selected[r.key] = true; else delete selected[r.key]; });
            render();
            return;
        }
        var pick = event.target.closest('.ct-pick');
        if (pick) {
            var k = pick.getAttribute('data-key');
            if (pick.checked) selected[k] = true; else delete selected[k];
            updateIssueButton();
            var head = $('certAll'); if (head) head.checked = allReadyChecked(scoped().filter(function (r) { return tab === 'all' || group(r) === tab; }));
            return;
        }
        openRow(event.target.closest('.ct-row[data-key]'));
    }
    function tableKey(event) {
        if ((event.key === 'Enter' || event.key === ' ') && event.target.classList && event.target.classList.contains('ct-row') && event.target.getAttribute('data-key')) {
            event.preventDefault();
            openRow(event.target);
        }
    }
    on('certTable', 'click', tableClick);
    on('certExpiring', 'click', tableClick);
    on('certTable', 'keydown', tableKey);
    on('certExpiring', 'keydown', tableKey);

    on('certTabs', 'click', function (event) {
        var btn = event.target.closest('[data-tab]');
        if (!btn) return;
        setTab(btn.getAttribute('data-tab'));
    });
    function setTab(t) {
        tab = t;
        Array.prototype.forEach.call($('certTabs').querySelectorAll('.us-tab'), function (b) {
            var is = b.getAttribute('data-tab') === t;
            b.classList.toggle('is-active', is);
            b.setAttribute('aria-selected', is ? 'true' : 'false');
        });
        render();
    }
    on('certStats', 'click', function (event) {
        var btn = event.target.closest('[data-filter]');
        if (btn) setTab(btn.getAttribute('data-filter'));
    });
    on('certClass', 'change', render);
    on('certPickupFilter', 'change', function () { pickupFilter = $('certPickupFilter').value || ''; render(); });
    var timer = null;
    on('certSearch', 'input', function () { clearTimeout(timer); timer = setTimeout(render, 250); });
    on('certRefresh', 'click', load);
    document.addEventListener('elips:cert-pickup-done', function () { load(); });

    load();
});