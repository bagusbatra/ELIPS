// Direktori: assets/js/pages/admin/letters.js
// ELIPS LMS - skrip halaman admin/letters.php (Surat Menyurat)
// Tiga tab: Surat Masuk, Surat Keluar, Nomor Sertifikat (hanya baca) + grafik bar masuk vs keluar per bulan.
// Aksi: letter.stats, letter.list, letter.save, letter.delete, letter.certificates.
document.addEventListener('DOMContentLoaded', function () {
    if (!ELIPS.requireRole('admin')) return;
    var user = ELIPS.getSessionUser();
    if (!user) return;

    var $ = function (id) { return document.getElementById(id); };
    var esc = function (v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); };
    var base = (typeof window.ELIPS_BASE === 'string' ? window.ELIPS_BASE : '');

    var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var PAGE_SIZE = 20;
    var CLS = { biasa: ['Biasa', 'mute'], penting: ['Penting', 'warn'], segera: ['Segera', 'bad'], rahasia: ['Rahasia', 'purple'] };
    var STS = { baru: ['Baru', 'info'], diproses: ['Diproses', 'warn'], selesai: ['Selesai', 'ok'], arsip: ['Arsip', 'mute'] };
    var CST = { ok: ['Berlaku', 'ok'], soon: ['Segera kedaluwarsa', 'warn'], exp: ['Kedaluwarsa', 'bad'] };
    var NEXT = { baru: ['diproses', 'Mulai proses', 'bi-play-fill'], diproses: ['selesai', 'Tandai selesai', 'bi-check2-circle'], selesai: ['arsip', 'Arsipkan', 'bi-archive'], arsip: null };
    var DEFAULT_CATS = ['Umum', 'Undangan', 'Permohonan', 'Pemberitahuan', 'Laporan', 'Keuangan', 'Kepegawaian'];

    var state = { tab: 'masuk', year: 0, month: 0, q: '', cat: '', cls: '', status: '', certState: '', page: 1 };
    var stats = null;
    var rows = [];      // surat pada tab aktif (halaman aktif, server-side)
    var certs = null;   // hasil letter.certificates (halaman aktif)
    var pagination = { page: 1, pageSize: PAGE_SIZE, total: 0, totalPages: 1 };
    var catSet = {};
    var detailId = 0;

    // ---------- util ----------
    function call(action, payload, quiet) {
        var res = ELIPS.api.call(action, payload || {});
        if (!res || !res.ok) {
            if (!quiet) ELIPS.toast((res && res.message) || 'Gagal memproses permintaan.', 'error');
            return null;
        }
        return res;
    }
    function parseDate(s) { var p = String(s).slice(0, 10).split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
    function fmtDate(s) {
        if (!s) return '–';
        var d = parseDate(s);
        return (d.getDate() < 10 ? '0' : '') + d.getDate() + ' ' + MON3[d.getMonth()] + ' ' + d.getFullYear();
    }
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function lastDay(y, m) { return new Date(y, m, 0).getDate(); }
    function chip(map, key) {
        var m = map[key] || [key || '–', 'mute'];
        return '<span class="ar-chip is-' + m[1] + '">' + esc(m[0]) + '</span>';
    }
    function isCert() { return state.tab === 'cert'; }

    // ---------- muat data ----------
    function loadStats() {
        var res = call('letter.stats', { year: state.year || undefined });
        if (!res) return;
        stats = res.data;
        state.year = stats.year;
        var sel = $('lmYear');
        sel.innerHTML = stats.years.map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join('');
        sel.value = String(state.year);
        $('lmCntMasuk').textContent = stats.totals.masuk;
        $('lmCntKeluar').textContent = stats.totals.keluar;
        $('lmCntCert').textContent = stats.totals.certificates;
    }
    function range() {
        if (state.month) return { from: state.year + '-' + pad(state.month) + '-01', to: state.year + '-' + pad(state.month) + '-' + pad(lastDay(state.year, state.month)) };
        return { from: state.year + '-01-01', to: state.year + '-12-31' };
    }
    function loadLetters() {
        var r = range();
        var res = call('letter.list', {
            direction: state.tab,
            from: r.from,
            to: r.to,
            status: state.status,
            search: state.q,
            category: state.cat,
            classification: state.cls,
            page: state.page,
            pageSize: PAGE_SIZE
        });
        var data = res ? (res.data || {}) : {};
        rows = data.rows || [];
        pagination = data.pagination || { page: state.page, pageSize: PAGE_SIZE, total: rows.length, totalPages: 1 };
        state.page = pagination.page || state.page;
        buildCategories();
    }
    function loadCerts() {
        var res = call('letter.certificates', { search: state.q, state: state.certState, page: state.page, pageSize: PAGE_SIZE });
        certs = res ? res.data : { rows: [], counts: { all: 0, ok: 0, soon: 0, exp: 0 }, soonDays: 60, pagination: { page: 1, pageSize: PAGE_SIZE, total: 0, totalPages: 1 } };
        pagination = certs.pagination || { page: state.page, pageSize: PAGE_SIZE, total: (certs.rows || []).length, totalPages: 1 };
        state.page = pagination.page || state.page;
        $('lmCntCert').textContent = (certs.counts && certs.counts.all) || 0;
    }
    function reload(keepPage) {
        if (!keepPage) state.page = 1;
        if (isCert()) loadCerts(); else loadLetters();
        renderAll();
    }
    function buildCategories() {
        DEFAULT_CATS.forEach(function (c) { catSet[c] = 1; });
        rows.forEach(function (r) { if (r.category) catSet[r.category] = 1; });
        if (state.cat) catSet[state.cat] = 1;
        var names = Object.keys(catSet).sort();
        var cur = state.cat;
        $('lmCat').innerHTML = '<option value="">Semua kategori</option>' + names.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
        $('lmCat').value = cur;
        if ($('lmCat').value !== cur) { $('lmCat').value = ''; state.cat = ''; }
        $('lmCatList').innerHTML = names.map(function (c) { return '<option value="' + esc(c) + '"></option>'; }).join('');
    }
    function visibleRows() {
        return rows;
    }

    // ---------- render ----------
    function renderAll() {
        renderTabs();
        renderChart();
        renderStats();
        renderList();
    }
    function renderTabs() {
        Array.prototype.forEach.call($('lmTabs').querySelectorAll('.us-tab'), function (b) {
            var on = b.getAttribute('data-tab') === state.tab;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        var cert = isCert();
        $('lmChartCard').hidden = cert;
        $('lmAdd').hidden = cert;
        Array.prototype.forEach.call(document.querySelectorAll('.lm-f-letter'), function (e) { e.hidden = cert; });
        Array.prototype.forEach.call(document.querySelectorAll('.lm-f-cert'), function (e) { e.hidden = !cert; });
        $('lmListTitle').textContent = cert ? 'Register nomor sertifikat' : (state.tab === 'masuk' ? 'Daftar surat masuk' : 'Daftar surat keluar');
        $('lmQ').placeholder = cert ? 'Cari nomor, peserta, kursus' : 'Cari nomor, perihal, pihak';
    }

    // grafik bar: surat masuk vs keluar per bulan
    function renderChart() {
        if (isCert() || !stats) return;
        var W = 960, H = 236, L = 36, R = 8, T = 18, B = 30;
        var months = stats.months;
        var max = 0;
        months.forEach(function (m) { max = Math.max(max, m.masuk, m.keluar); });
        var top = Math.max(5, Math.ceil(max / 5) * 5);
        var innerW = W - L - R, innerH = H - T - B;
        var gw = innerW / 12, bw = Math.min(26, gw / 2 - 6);
        var y = function (v) { return T + innerH - (v * innerH / top); };
        var svg = '<svg class="lm-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Surat masuk dan keluar per bulan tahun ' + state.year + '">';
        for (var g = 0; g <= 4; g++) {
            var v = top * g / 4;
            svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="' + (g === 0 ? 'lm-axis' : 'lm-grid-l') + '"/>' +
                '<text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="lm-tick">' + (Math.round(v * 10) / 10) + '</text>';
        }
        months.forEach(function (m, i) {
            var cx = L + i * gw + gw / 2;
            var sel = state.month === m.month;
            svg += '<g class="lm-month' + (sel ? ' is-sel' : '') + '" data-month="' + m.month + '" tabindex="0" role="button" aria-label="' + MONTHS[i] + ': ' + m.masuk + ' masuk, ' + m.keluar + ' keluar">' +
                '<rect class="lm-hit" x="' + (L + i * gw + 2) + '" y="' + T + '" width="' + (gw - 4) + '" height="' + (innerH + B - 4) + '" rx="10"/>' +
                '<title>' + MONTHS[i] + ' ' + state.year + ' · masuk ' + m.masuk + ' · keluar ' + m.keluar + '</title>';
            [['masuk', cx - bw - 1.5, 'is-in'], ['keluar', cx + 1.5, 'is-out']].forEach(function (b) {
                var val = m[b[0]], h = val ? Math.max(3, val * innerH / top) : 0;
                if (val) svg += '<rect class="lm-bar ' + b[2] + '" x="' + b[1] + '" y="' + (T + innerH - h) + '" width="' + bw + '" height="' + h + '" rx="5"/>' +
                    '<text x="' + (b[1] + bw / 2) + '" y="' + (T + innerH - h - 4) + '" text-anchor="middle" class="lm-val">' + val + '</text>';
            });
            svg += '<text x="' + cx + '" y="' + (H - 10) + '" text-anchor="middle" class="lm-mlabel' + (sel ? ' is-sel' : '') + '">' + MON3[i] + '</text></g>';
        });
        $('lmChart').innerHTML = svg + '</svg>';
        $('lmTotIn').textContent = stats.totals.masuk;
        $('lmTotOut').textContent = stats.totals.keluar;
        $('lmChartSub').textContent = state.month ? 'Menampilkan ' + MONTHS[state.month - 1] + ' ' + state.year + '. Klik bulan yang sama untuk kembali ke setahun penuh.' : 'Klik sebuah bulan untuk menyaring daftar di bawah.';
    }

    function stat(tone, icon, label, value, sub, key) {
        var on = key !== undefined && ((isCert() && state.certState === key) || (!isCert() && state.status === key));
        var attrs = key !== undefined ? ' data-key="' + key + '" aria-pressed="' + (on ? 'true' : 'false') + '"' : '';
        var tag = key !== undefined ? 'button type="button"' : 'div';
        var close = key !== undefined ? 'button' : 'div';
        return '<' + tag + ' class="us-stat lm-stat' + (on ? ' is-active' : '') + '"' + attrs + '><span class="us-stat-icon" data-tone="lm-' + tone + '"><i class="bi ' + icon + '"></i></span>' +
            '<span class="us-stat-body"><span class="us-stat-label">' + esc(label) + '</span><span class="us-stat-value">' + esc(value) + '</span><span class="us-stat-sub">' + esc(sub) + '</span></span></' + close + '>';
    }
    function renderStats() {
        var html = '';
        if (isCert()) {
            var c = certs ? certs.counts : { all: 0, ok: 0, soon: 0, exp: 0 };
            html = stat('info', 'bi-patch-check', 'Total nomor', c.all, 'sertifikat terbit', '') +
                stat('ok', 'bi-shield-check', 'Berlaku', c.ok, 'masa berlaku aktif', 'ok') +
                stat('warn', 'bi-hourglass-split', 'Segera kedaluwarsa', c.soon, 'dalam ' + (certs ? certs.soonDays : 60) + ' hari', 'soon') +
                stat('bad', 'bi-shield-x', 'Kedaluwarsa', c.exp, 'lewat masa berlaku', 'exp');
        } else if (stats) {
            var s = stats.status[state.tab];
            var tot = s.baru + s.diproses + s.selesai + s.arsip;
            html = stat('info', state.tab === 'masuk' ? 'bi-box-arrow-in-down' : 'bi-box-arrow-up', 'Surat ' + state.tab + ' ' + stats.year, tot, 'semua status', '') +
                stat('blue', 'bi-envelope', 'Baru', s.baru, 'belum ditindaklanjuti', 'baru') +
                stat('warn', 'bi-hourglass-split', 'Diproses', s.diproses, 'menunggu tindak lanjut', 'diproses') +
                stat('ok', 'bi-check2-circle', 'Selesai & arsip', s.selesai + s.arsip, 'sudah ditangani', 'selesai');
        }
        $('lmStats').innerHTML = html;
    }

    function emptyHtml(msg) { return '<div class="ar-empty"><i class="bi bi-inbox"></i><p>' + esc(msg) + '</p></div>'; }

    function renderList() {
        var chipEl = $('lmMonthChip');
        if (!isCert() && state.month) {
            chipEl.hidden = false;
            chipEl.innerHTML = esc(MONTHS[state.month - 1] + ' ' + state.year) + ' <button type="button" id="lmMonthClear" aria-label="Hapus filter bulan"><i class="bi bi-x"></i></button>';
        } else chipEl.hidden = true;

        var list = isCert() ? (certs ? certs.rows : []) : visibleRows();
        var total = Number((pagination && pagination.total) || list.length || 0);
        var pages = Math.max(1, Number((pagination && pagination.totalPages) || 1));
        $('lmCount').textContent = total + (isCert() ? ' nomor' : ' surat');
        $('lmTable').innerHTML = !total ? emptyHtml(isCert() ? 'Belum ada nomor sertifikat yang cocok.' : 'Belum ada surat yang cocok dengan filter.') : (isCert() ? certTable(list) : letterTable(list));
        renderPager(pages, total);
    }
    function letterTable(list) {
        var masuk = state.tab === 'masuk';
        var html = '<table class="rp-table lm-table"><thead><tr><th>Tanggal</th><th>Nomor &amp; perihal</th><th>' + (masuk ? 'Pengirim' : 'Penerima') + '</th><th>Kategori</th><th>Sifat</th><th>Status</th><th class="lm-r">Aksi</th></tr></thead><tbody>';
        list.forEach(function (r) {
            html += '<tr class="lm-row" data-id="' + r.id + '"><td class="lm-nw"><b>' + esc(fmtDate(r.letterDate)) + '</b></td>' +
                '<td><b class="lm-no">' + esc(r.letterNumber) + '</b><small>' + esc(r.subject) + '</small></td>' +
                '<td>' + esc(masuk ? r.sender : r.recipient) + '</td><td>' + esc(r.category || '–') + '</td>' +
                '<td>' + chip(CLS, r.classification) + '</td><td>' + chip(STS, r.status) + '</td>' +
                '<td class="lm-r lm-nw"><button type="button" class="btn btn-outline lm-act" data-detail="' + r.id + '">Detail</button> <button type="button" class="btn btn-outline lm-act" data-edit="' + r.id + '">Ubah</button></td></tr>';
        });
        return html + '</tbody></table>';
    }
    function certTable(list) {
        var html = '<table class="rp-table lm-table lm-cert-table"><thead><tr><th>Nomor sertifikat</th><th>Peserta &amp; kursus</th><th>Cabang</th><th>Terbit</th><th>Berlaku s.d.</th><th>Masa berlaku</th><th class="lm-r">Aksi</th></tr></thead><tbody>';
        list.forEach(function (r) {
            var left = r.daysLeft === null ? 'tanpa batas' : (r.daysLeft < 0 ? Math.abs(r.daysLeft) + ' hari lalu' : r.daysLeft + ' hari lagi');
            html += '<tr><td class="lm-nw"><b class="lm-cert-no">' + esc(r.number) + '</b></td>' +
                '<td class="lm-who"><b>' + esc(r.name) + '</b><small>' + esc(r.course) + (r.className ? ' · ' + esc(r.className) : '') + '</small></td>' +
                '<td class="lm-nw">' + esc(r.branchName || '–') + '</td><td class="lm-nw">' + esc(fmtDate(r.issuedAt)) + '</td><td class="lm-nw">' + esc(fmtDate(r.validUntil)) + '</td>' +
                '<td>' + chip(CST, r.state) + '<small>' + esc(left) + '</small></td>' +
                '<td class="lm-r lm-nw">' + (r.token ? '<a class="btn btn-outline lm-act" target="_blank" rel="noopener noreferrer" href="' + base + '/verify-certificate?c=' + esc(r.token) + '">Verifikasi</a> ' : '') +
                '<button type="button" class="btn btn-outline lm-act" data-copy="' + esc(r.number) + '">Salin</button></td></tr>';
        });
        return html + '</tbody></table>';
    }
    function renderPager(pages, total) {
        if (!total) { $('lmPager').innerHTML = ''; return; }
        if (pages <= 1) { $('lmPager').innerHTML = '<span class="us-count">Menampilkan semua ' + total + '</span>'; return; }
        var size = Number((pagination && pagination.pageSize) || PAGE_SIZE);
        var page = Number((pagination && pagination.page) || state.page || 1);
        var from = (page - 1) * size + 1;
        var to = Math.min(total, page * size);
        var h = '<span class="us-count">Menampilkan ' + from + '-' + to + ' dari ' + total + '</span><span class="lm-pages">' +
            '<button type="button" class="btn btn-outline" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya"><i class="bi bi-chevron-left"></i></button>' +
            '<b>' + page + ' / ' + pages + '</b>' +
            '<button type="button" class="btn btn-outline" data-page="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + ' aria-label="Halaman berikutnya"><i class="bi bi-chevron-right"></i></button></span>';
        $('lmPager').innerHTML = h;
    }

    // ---------- modal tambah / ubah ----------
    function findRow(id) { return rows.filter(function (r) { return Number(r.id) === Number(id); })[0]; }
    function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    function showErr(msg) { var e = $('lmError'); e.hidden = !msg; e.textContent = msg || ''; }
    function syncDir(prefill) {
        var masuk = $('lmDir').value === 'masuk';
        $('lmHandledLabel').textContent = masuk ? 'Tanggal diterima' : 'Tanggal dikirim';
        if (prefill) {
            if (masuk) { $('lmRecipient').value = $('lmRecipient').value || 'ELIPS LMS'; if ($('lmSender').value === 'ELIPS LMS') $('lmSender').value = ''; }
            else { $('lmSender').value = $('lmSender').value || 'ELIPS LMS'; if ($('lmRecipient').value === 'ELIPS LMS') $('lmRecipient').value = ''; }
        }
    }
    function openForm(r) {
        showErr('');
        $('lmNumberNote').hidden = true;
        $('lmModalTitle').textContent = r ? 'Ubah surat' : 'Catat surat';
        $('lmId').value = r ? r.id : '';
        $('lmDir').value = r ? r.direction : (isCert() ? 'masuk' : state.tab);
        $('lmNumber').value = r ? r.letterNumber : '';
        $('lmSubject').value = r ? r.subject : '';
        $('lmDate').value = r ? r.letterDate : todayStr();
        $('lmHandled').value = r ? (r.handledDate || '') : todayStr();
        $('lmSender').value = r ? r.sender : '';
        $('lmRecipient').value = r ? r.recipient : '';
        $('lmCategory').value = r ? r.category : '';
        $('lmClass').value = r ? r.classification : 'biasa';
        $('lmFormStatus').value = r ? r.status : 'baru';
        $('lmAttach').value = r ? r.attachmentUrl : '';
        $('lmSummary').value = r ? (r.summary || '') : '';
        $('lmNotes').value = r ? r.notes : '';
        syncDir(!r);
        $('lmModal').hidden = false;
        $('lmNumber').focus();
    }
    function closeForm() { $('lmModal').hidden = true; }
    function checkNumber() {
        var no = $('lmNumber').value.trim(), note = $('lmNumberNote');
        if (!no) { note.hidden = true; return; }
        var res = call('letter.list', { search: no }, true);
        var own = Number($('lmId').value) || 0;
        var dup = res ? res.data.rows.filter(function (r) { return r.letterNumber.toLowerCase() === no.toLowerCase() && r.id !== own; })[0] : null;
        note.hidden = !dup;
        if (dup) note.textContent = 'Nomor ini sudah dipakai pada ' + (dup.direction === 'masuk' ? 'surat masuk' : 'surat keluar') + ' "' + dup.subject + '" (' + fmtDate(dup.letterDate) + '). Tetap boleh disimpan.';
    }
    function formPayload() {
        var id = Number($('lmId').value) || 0;
        var p = {
            direction: $('lmDir').value, letterNumber: $('lmNumber').value.trim(), subject: $('lmSubject').value.trim(),
            sender: $('lmSender').value.trim(), recipient: $('lmRecipient').value.trim(), letterDate: $('lmDate').value,
            handledDate: $('lmHandled').value, category: $('lmCategory').value.trim(), classification: $('lmClass').value,
            status: $('lmFormStatus').value, summary: $('lmSummary').value.trim(), attachmentUrl: $('lmAttach').value.trim(), notes: $('lmNotes').value.trim()
        };
        if (id) p.id = id;
        return p;
    }
    function saveForm() {
        var p = formPayload();
        if (!p.letterNumber) return showErr('Nomor surat wajib diisi.');
        if (!p.subject) return showErr('Perihal wajib diisi.');
        if (!p.letterDate) return showErr('Tanggal surat wajib diisi.');
        if (!p.sender) return showErr('Pengirim wajib diisi.');
        if (!p.recipient) return showErr('Penerima wajib diisi.');
        var res = ELIPS.api.call('letter.save', p);
        if (!res || !res.ok) { showErr((res && res.message) || 'Surat gagal disimpan. Periksa isian lalu coba lagi.'); return; }
        closeForm();
        ELIPS.toast(res.message || 'Surat disimpan.');
        afterChange(p.direction, p.letterDate);
    }
    function afterChange(direction, date) {
        // pindah ke tab/tahun surat yang baru disimpan agar langsung terlihat
        var y = Number(String(date).slice(0, 4));
        if (y && y !== state.year) state.year = y;
        state.tab = direction;
        state.month = 0;
        loadStats();
        reload();
    }

    // ---------- detail ----------
    function kv(k, v) { return '<div class="lm-kv"><span>' + esc(k) + '</span><b>' + v + '</b></div>'; }
    function openDetail(id) {
        var r = findRow(id);
        if (!r) return;
        detailId = r.id;
        var masuk = r.direction === 'masuk';
        $('lmDetailTitle').textContent = r.subject;
        $('lmDetailSub').textContent = r.letterNumber + ' · ' + (masuk ? 'Surat masuk' : 'Surat keluar');
        var att = r.attachmentUrl ? '<a href="' + esc(r.attachmentUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(r.attachmentUrl) + ' <i class="bi bi-box-arrow-up-right"></i></a>' : '–';
        $('lmDetailBody').innerHTML =
            '<div class="lm-chips">' + chip(CLS, r.classification) + ' ' + chip(STS, r.status) + '</div>' +
            '<div class="lm-kvs">' + kv('Pengirim', esc(r.sender)) + kv('Penerima', esc(r.recipient)) + kv('Tanggal surat', esc(fmtDate(r.letterDate))) +
            kv(masuk ? 'Tanggal diterima' : 'Tanggal dikirim', esc(fmtDate(r.handledDate))) + kv('Kategori', esc(r.category || '–')) + kv('Dicatat oleh', esc(r.createdByName || '–')) + '</div>' +
            '<div class="lm-block"><span>Ringkasan</span><p>' + (r.summary ? esc(r.summary) : '<i class="ar-dim">Belum ada ringkasan.</i>') + '</p></div>' +
            '<div class="lm-two"><div class="lm-block"><span>Lampiran</span><p>' + att + '</p></div><div class="lm-block"><span>Catatan</span><p>' + (r.notes ? esc(r.notes) : '–') + '</p></div></div>' +
            '<p class="lm-meta">Dicatat ' + esc(fmtDate(r.createdAt)) + (r.updatedAt ? ' · diubah ' + esc(fmtDate(r.updatedAt)) : '') + '</p>';
        var nx = NEXT[r.status], btn = $('lmDetailNext');
        btn.hidden = !nx;
        if (nx) { btn.setAttribute('data-next', nx[0]); btn.innerHTML = '<i class="bi ' + nx[2] + '"></i> ' + esc(nx[1]); }
        $('lmDetail').hidden = false;
    }
    function closeDetail() { $('lmDetail').hidden = true; detailId = 0; }
    function advance() {
        var r = findRow(detailId), nx = r && NEXT[r.status];
        if (!r || !nx) return;
        var p = {
            id: r.id, direction: r.direction, letterNumber: r.letterNumber, subject: r.subject, sender: r.sender, recipient: r.recipient,
            letterDate: r.letterDate, handledDate: r.handledDate || '', category: r.category, classification: r.classification, status: nx[0],
            summary: r.summary || '', attachmentUrl: r.attachmentUrl || '', notes: r.notes || ''
        };
        var res = call('letter.save', p);
        if (!res) return;
        ELIPS.toast('Status surat menjadi ' + STS[nx[0]][0] + '.');
        var id = r.id;
        loadStats(); loadLetters(); renderAll(); openDetail(id);
    }
    function removeLetter() {
        var r = findRow(detailId);
        if (!r) return;
        if (!window.confirm('Hapus ' + (r.direction === 'masuk' ? 'surat masuk' : 'surat keluar') + ' nomor ' + r.letterNumber + '?')) return;
        var res = call('letter.delete', { id: r.id });
        if (!res) return;
        closeDetail();
        ELIPS.toast('Surat dihapus.');
        loadStats(); reload(true);
    }

    // ---------- CSV ----------
    function exportCsv() {
        if (isCert()) {
            var res = call('letter.certificates', { search: state.q, state: state.certState, all: 1, page: 1 });
            var cr = res && res.data ? (res.data.rows || []) : [];
            if (!cr.length) { ELIPS.toast('Tidak ada data untuk diekspor.'); return; }
            ElipsCsv.download('nomor-sertifikat-' + ElipsCsv.today() + '.csv', ['Nomor sertifikat', 'Peserta', 'Email', 'Kursus', 'Kelas', 'Cabang', 'Terbit', 'Berlaku s.d.', 'Masa berlaku'],
                cr.map(function (r) { return [r.number, r.name, r.email, r.course, r.className, r.branchName, String(r.issuedAt || '').slice(0, 10), r.validUntil || '', (CST[r.state] || [r.state])[0]]; }));
            return;
        }
        var r = range();
        var resL = call('letter.list', {
            direction: state.tab,
            from: r.from,
            to: r.to,
            status: state.status,
            search: state.q,
            category: state.cat,
            classification: state.cls,
            all: 1,
            page: 1
        });
        var list = resL && resL.data ? (resL.data.rows || []) : [];
        if (!list.length) { ELIPS.toast('Tidak ada data untuk diekspor.'); return; }
        ElipsCsv.download('surat-' + state.tab + '-' + state.year + (state.month ? '-' + pad(state.month) : '') + '.csv',
            ['Jenis', 'Nomor surat', 'Perihal', 'Pengirim', 'Penerima', 'Tanggal surat', state.tab === 'masuk' ? 'Tanggal diterima' : 'Tanggal dikirim', 'Kategori', 'Sifat', 'Status', 'Ringkasan', 'Lampiran', 'Catatan', 'Dicatat oleh'],
            list.map(function (r) { return [r.direction === 'masuk' ? 'Surat masuk' : 'Surat keluar', r.letterNumber, r.subject, r.sender, r.recipient, r.letterDate, r.handledDate || '', r.category, (CLS[r.classification] || [r.classification])[0], (STS[r.status] || [r.status])[0], r.summary || '', r.attachmentUrl, r.notes, r.createdByName]; }));
    }

    // ---------- peristiwa ----------
    function setTab(tab) {
        if (tab === state.tab) return;
        state.tab = tab; state.page = 1; state.status = ''; state.cat = ''; state.cls = ''; state.certState = '';
        $('lmCat').value = ''; $('lmCls').value = ''; $('lmStatus').value = ''; $('lmCertState').value = '';
        reload();
    }
    $('lmTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) setTab(b.getAttribute('data-tab')); });
    $('lmYear').addEventListener('change', function () { state.year = Number(this.value); state.month = 0; loadStats(); reload(); });
    function toggleMonth(m) { state.month = state.month === m ? 0 : m; state.page = 1; loadLetters(); renderAll(); }
    $('lmChart').addEventListener('click', function (e) { var g = e.target.closest('[data-month]'); if (g) toggleMonth(Number(g.getAttribute('data-month'))); });
    $('lmChart').addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var g = e.target.closest('[data-month]');
        if (g) { e.preventDefault(); toggleMonth(Number(g.getAttribute('data-month'))); }
    });
    var qTimer = null;
    $('lmQ').addEventListener('input', function () { state.q = this.value.trim(); clearTimeout(qTimer); qTimer = setTimeout(function () { reload(); }, 250); });
    $('lmCat').addEventListener('change', function () { state.cat = this.value; reload(); });
    $('lmCls').addEventListener('change', function () { state.cls = this.value; reload(); });
    $('lmStatus').addEventListener('change', function () { state.status = this.value; reload(); });
    $('lmCertState').addEventListener('change', function () { state.certState = this.value; reload(); });
    $('lmReset').addEventListener('click', function () {
        state.q = ''; state.cat = ''; state.cls = ''; state.status = ''; state.certState = ''; state.month = 0;
        $('lmQ').value = ''; $('lmCat').value = ''; $('lmCls').value = ''; $('lmStatus').value = ''; $('lmCertState').value = '';
        reload();
    });
    $('lmStats').addEventListener('click', function (e) {
        var b = e.target.closest('[data-key]');
        if (!b) return;
        var k = b.getAttribute('data-key');
        if (isCert()) { state.certState = state.certState === k ? '' : k; $('lmCertState').value = state.certState; }
        else { state.status = state.status === k ? '' : k; $('lmStatus').value = state.status; }
        reload();
    });
    $('lmReload').addEventListener('click', function () { loadStats(); reload(true); });
    $('lmCsv').addEventListener('click', exportCsv);
    $('lmAdd').addEventListener('click', function () { openForm(null); });
    $('lmDir').addEventListener('change', function () { syncDir(true); });
    $('lmNumber').addEventListener('change', checkNumber);
    $('lmModalSave').addEventListener('click', saveForm);
    $('lmModalClose').addEventListener('click', closeForm);
    $('lmModalCancel').addEventListener('click', closeForm);
    $('lmDetailClose').addEventListener('click', closeDetail);
    $('lmDetailNext').addEventListener('click', advance);
    $('lmDetailDelete').addEventListener('click', removeLetter);
    $('lmDetailEdit').addEventListener('click', function () { var r = findRow(detailId); closeDetail(); if (r) openForm(r); });
    [$('lmModal'), $('lmDetail')].forEach(function (m) { m.addEventListener('click', function (e) { if (e.target === m) m.hidden = true; }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeForm(); closeDetail(); } });
    document.addEventListener('click', function (e) {
        var d = e.target.closest('[data-detail]');
        if (d) { openDetail(d.getAttribute('data-detail')); return; }
        var ed = e.target.closest('[data-edit]');
        if (ed) { openForm(findRow(ed.getAttribute('data-edit'))); return; }
        var row = e.target.closest('.lm-row');
        if (row && !e.target.closest('button,a')) { openDetail(row.getAttribute('data-id')); return; }
        var pg = e.target.closest('[data-page]');
        if (pg && !pg.disabled) { state.page = Number(pg.getAttribute('data-page')); reload(true); return; }
        var cp = e.target.closest('[data-copy]');
        if (cp) {
            var txt = cp.getAttribute('data-copy');
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { ELIPS.toast('Nomor disalin: ' + txt); }, function () { ELIPS.toast(txt); });
            else ELIPS.toast(txt);
            return;
        }
        if (e.target.closest('#lmMonthClear')) { state.month = 0; loadLetters(); renderAll(); }
    });

    loadStats();
    reload();
});