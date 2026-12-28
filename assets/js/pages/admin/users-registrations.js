// Direktori: assets/js/pages/admin/users-registrations.js
// ============================================================
// ELIPS LMS - tab "Pendaftar" di Kelola Pengguna (admin/users.php)
// Calon siswa dari formulir pendaftaran publik. Admin mengirim link aktivasi
// (WhatsApp manual); akun siswa baru dibuat setelah siswa mengaktifkannya,
// jadi pendaftar baru muncul di tab ini, bukan di tab Siswa.
// Menyediakan window.ElipsRegistrations (summary, setStatus) untuk antrean
// "Perlu tindakan" di users.js dan memicu event 'registrations:updated'.
// Logika bisnis tetap di server; file ini hanya tampilan.
// ============================================================
(function (window) {
    'use strict';

    var ELIPS = window.ELIPS;
    var LINK_DAYS = 7; // masa berlaku link aktivasi (api/activation.php)

    var STATUS_META = {
        baru: { label: 'Baru', className: 'reg-badge-baru' },
        dihubungi: { label: 'Dihubungi', className: 'badge-primary' },
        menunggu: { label: 'Menunggu aktivasi', className: 'reg-badge-menunggu' },
        terdaftar: { label: 'Terdaftar', className: 'badge-success' },
        batal: { label: 'Batal', className: 'reg-badge-batal' }
    };
    var STATUS_ORDER = ['all', 'baru', 'dihubungi', 'menunggu', 'terdaftar', 'batal'];

    var registrations = [];
    var loaded = false;
    var statusFilter = 'all';
    var selected = {};
    var currentCancel = null;
    var currentLink = null;
    var regPage = 1;
    var regSig = '';

    function $(id) { return document.getElementById(id); }
    function esc(value) { return ELIPS.escapeHtml(value === null || value === undefined ? '' : String(value)); }

    function normalize(row) {
        row = row || {};
        return {
            id: Number(row.id || row.registrationId) || 0,
            courseId: Number(row.courseId || row.course_id) || 0,
            courseTitle: row.courseTitle || row.course_title || '',
            classId: row.classId ? Number(row.classId) : null,
            className: row.className || '',
            amountDue: Number(row.amountDue) || 0,
            activationSentAt: row.activationSentAt || null,
            name: row.name || row.nama || '',
            birthPlace: row.birthPlace || row.tempatLahir || '',
            birthDate: row.birthDate || row.tanggalLahir || '',
            address: row.address || row.alamat || '',
            phone: row.phone || '',
            email: row.email || '',
            status: row.status || 'baru',
            studentId: row.studentId ? Number(row.studentId) : null,
            studentName: row.studentName || '',
            createdAt: row.createdAt || row.created_at || ''
        };
    }

    function findById(id) {
        return registrations.filter(function (r) { return r.id === Number(id); })[0] || null;
    }

    function canBulk(row) { return row.status === 'baru' || row.status === 'dihubungi'; }

    /** Link 'menunggu' yang sudah lewat masa berlakunya (perlu dikirim ulang). */
    function isStale(row) {
        if (row.status !== 'menunggu' || !row.activationSentAt) return false;
        var sent = new Date(String(row.activationSentAt).replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(row.activationSentAt) ? '' : 'Z'));
        if (isNaN(sent.getTime())) return false;
        return Date.now() - sent.getTime() > LINK_DAYS * 86400000;
    }

    function summary() {
        var baru = 0, stale = 0;
        registrations.forEach(function (r) {
            if (r.status === 'baru') baru += 1;
            if (isStale(r)) stale += 1;
        });
        return { baru: baru, stale: stale, total: registrations.length };
    }

    function notify() {
        document.dispatchEvent(new CustomEvent('registrations:updated'));
    }

    // ---------- Pemuatan ----------

    function load() {
        if (!ELIPS.api || !ELIPS.api.enabled) {
            registrations = [];
            ELIPS.toast('Mode server wajib untuk menu ini.');
            return;
        }
        var result = ELIPS.api.call('course.registration.list', {});
        if (!result || !result.ok) {
            ELIPS.toast((result && result.message) || 'Gagal memuat data pendaftaran.');
            return;
        }
        registrations = (result.data || []).map(normalize);
        loaded = true;
        var alive = {};
        registrations.forEach(function (r) { alive[r.id] = true; });
        Object.keys(selected).forEach(function (id) { if (!alive[id]) delete selected[id]; });
    }

    // ---------- Tampilan ----------

    function statusBadge(status) {
        var meta = STATUS_META[status] || STATUS_META.baru;
        return '<span class="badge ' + meta.className + '">' + esc(meta.label) + '</span>';
    }

    function renderChips() {
        var box = $('regStatusChips');
        if (!box) return;
        var counts = { all: registrations.length };
        registrations.forEach(function (r) { counts[r.status] = (counts[r.status] || 0) + 1; });
        box.innerHTML = STATUS_ORDER.map(function (key) {
            var label = key === 'all' ? 'Semua' : STATUS_META[key].label;
            return '<button type="button" class="us-chip' + (statusFilter === key ? ' is-active' : '') + '" data-status="' + key + '" aria-pressed="' + (statusFilter === key) + '">'
                + esc(label) + ' <span class="us-chip-n">' + (counts[key] || 0) + '</span></button>';
        }).join('');
    }

    function renderBadge() {
        var badge = $('usRegNewCount');
        if (!badge) return;
        var n = summary().baru;
        badge.textContent = n;
        badge.hidden = n === 0;
    }

    function populateCourseFilter() {
        var select = $('filterRegCourse');
        if (!select) return;
        var previous = select.value;
        var seen = {};
        var html = '<option value="all">Semua Pelatihan</option>';
        var keys = [];
        registrations.forEach(function (r) {
            var key = String(r.courseId || r.courseTitle || '0');
            if (seen[key]) return;
            seen[key] = true;
            keys.push(key);
            html += '<option value="' + esc(key) + '">' + esc(r.courseTitle || ('Pelatihan #' + key)) + '</option>';
        });
        select.innerHTML = html;
        select.value = keys.indexOf(previous) !== -1 ? previous : 'all';
    }

    function filtered() {
        var course = $('filterRegCourse') ? $('filterRegCourse').value : 'all';
        var search = $('searchRegistrations') ? $('searchRegistrations').value.trim().toLowerCase() : '';
        return registrations.filter(function (r) {
            if (course !== 'all' && String(r.courseId || r.courseTitle || '0') !== course) return false;
            if (statusFilter !== 'all' && r.status !== statusFilter) return false;
            if (!search) return true;
            return [r.name, r.email, r.phone, r.courseTitle].join(' ').toLowerCase().indexOf(search) !== -1;
        });
    }

    function rowHtml(r) {
        var act = '<button class="btn btn-ghost us-act" type="button" aria-label="Detail pendaftar" title="Detail" onclick="openRegDetail(' + r.id + ')"><i class="bi bi-eye"></i></button>';
        if (r.status === 'terdaftar') {
            act += '<span class="table-course-meta">Akun aktif · siswa #' + esc(r.studentId || '-') + '</span>';
        } else if (r.status === 'batal') {
            act += '<span class="table-course-meta">Dibatalkan</span>';
        } else if (r.status === 'menunggu') {
            act += '<button class="btn btn-primary us-act-text" type="button" onclick="sendRegActivation(' + r.id + ')"><i class="bi bi-arrow-repeat"></i> Kirim ulang</button>'
                + '<button class="btn btn-ghost us-act us-act-danger" type="button" aria-label="Batalkan pendaftaran" title="Batalkan" onclick="openRegCancelModal(' + r.id + ')"><i class="bi bi-x-circle"></i></button>';
        } else {
            act += '<button class="btn btn-primary us-act-text" type="button" onclick="sendRegActivation(' + r.id + ')"><i class="bi bi-send"></i> Kirim link</button>'
                + '<button class="btn btn-ghost us-act us-act-danger" type="button" aria-label="Batalkan pendaftaran" title="Batalkan" onclick="openRegCancelModal(' + r.id + ')"><i class="bi bi-x-circle"></i></button>';
        }
        var check = canBulk(r)
            ? '<input type="checkbox" data-reg-check="' + r.id + '" aria-label="Pilih ' + esc(r.name) + '"' + (selected[r.id] ? ' checked' : '') + '>'
            : '';
        var sent = r.status === 'menunggu' && r.activationSentAt
            ? '<div class="table-course-meta">Link dikirim ' + esc(ELIPS.formatDate(r.activationSentAt)) + (isStale(r) ? ' · kedaluwarsa' : '') + '</div>' : '';
        return '<tr>'
            + '<td class="us-col-check">' + check + '</td>'
            + '<td><strong class="table-course-title">' + esc(r.name) + '</strong><div class="table-course-meta">' + esc(r.email) + '</div><div class="table-course-meta">' + esc(r.phone) + '</div></td>'
            + '<td>' + esc(r.courseTitle || ('Pelatihan #' + r.courseId)) + '<div class="table-course-meta">' + esc(r.className ? 'Kelas: ' + r.className : 'Kelas belum dipilih') + '</div></td>'
            + '<td>' + statusBadge(r.status) + sent + '</td>'
            + '<td>' + esc(ELIPS.formatDate(r.createdAt)) + '</td>'
            + '<td><div class="us-actions">' + act + '</div></td>'
            + '</tr>';
    }

    function renderBulk(rows) {
        var ids = Object.keys(selected);
        var bar = $('regBulkBar');
        if (bar) {
            bar.hidden = ids.length === 0;
            $('regBulkCount').textContent = ids.length + ' pendaftar dipilih';
        }
        var all = $('regCheckAll');
        if (all) {
            var eligible = rows.filter(canBulk);
            var picked = eligible.filter(function (r) { return selected[r.id]; }).length;
            all.checked = eligible.length > 0 && picked === eligible.length;
            all.indeterminate = picked > 0 && picked < eligible.length;
            all.disabled = eligible.length === 0;
        }
    }

    function renderRegistrations() {
        renderChips();
        renderBadge();
        populateCourseFilter();
        var all = filtered();
        var course = $('filterRegCourse') ? $('filterRegCourse').value : 'all';
        var search = $('searchRegistrations') ? $('searchRegistrations').value.trim() : '';
        var sig = [statusFilter, course, search, all.length].join('|');
        if (sig !== regSig) { regSig = sig; regPage = 1; }
        var ids = all.map(function (r) { return r.id; });
        var paged = ELIPS.pagination ? ELIPS.pagination.dataList('courseRegistrations', {
            ids: ids, orderIds: ids, page: regPage, pageSize: 20, localItems: all
        }) : { items: all.slice((regPage - 1) * 20, regPage * 20), pagination: { page: regPage, pageSize: 20, total: all.length, totalPages: Math.max(1, Math.ceil(all.length / 20)) } };
        var rows = paged.items || [];
        regPage = (paged.pagination && paged.pagination.page) || regPage;
        if (ELIPS.pagination) ELIPS.pagination.render('registrationsPager', paged.pagination, function (next) {
            regPage = next;
            renderRegistrations();
        });
        var tbody = $('registrationsTable');
        var count = $('usRegCount');
        if (count) count.textContent = all.length + ' dari ' + registrations.length + ' pendaftar';
        if (tbody) {
            tbody.innerHTML = rows.length
                ? rows.map(rowHtml).join('')
                : '<tr><td colspan="6" class="us-empty-cell">' + (registrations.length ? 'Tidak ada pendaftar yang cocok dengan filter.' : 'Belum ada pendaftar.') + '</td></tr>';
        }
        renderBulk(rows);
        notify();
    }

    function refresh() {
        load();
        renderRegistrations();
    }

    // ---------- Modal ----------

    function showModal(id) { var m = $(id); if (m) m.style.display = 'flex'; }
    function hideModal(id) { var m = $(id); if (m) m.style.display = 'none'; }

    function detailItem(label, value, full) {
        return '<div class="reg-detail-item' + (full ? ' is-full' : '') + '"><span class="reg-detail-label">' + esc(label) + '</span><div class="reg-detail-value">' + esc(value || '-') + '</div></div>';
    }

    window.openRegDetail = function (id) {
        var r = findById(id);
        if (!r) return;
        $('regDetailTitle').textContent = r.name;
        $('regDetailSubtitle').textContent = r.courseTitle || '-';
        var status = STATUS_META[r.status] || STATUS_META.baru;
        var html = '<div class="reg-detail-grid">'
            + detailItem('Status', status.label)
            + detailItem('Pelatihan', r.courseTitle || ('Pelatihan #' + r.courseId))
            + detailItem('Kelas', r.className || 'Belum dipilih')
            + detailItem('Tagihan', r.amountDue > 0 ? 'Rp ' + r.amountDue.toLocaleString('id-ID') : 'Gratis')
            + detailItem('Nama', r.name)
            + detailItem('No Telpon/WhatsApp', r.phone)
            + detailItem('Tempat Lahir', r.birthPlace)
            + detailItem('Tanggal Lahir', ELIPS.formatDate(r.birthDate))
            + detailItem('Email Aktif', r.email)
            + detailItem('Dikirim', ELIPS.formatDate(r.createdAt))
            + detailItem('Alamat Lengkap', r.address, true)
            + (r.studentId ? detailItem('Akun Siswa', (r.studentName || 'Siswa') + ' (#' + r.studentId + ')', true) : '')
            + '</div>';
        $('regDetailBody').innerHTML = html;
        showModal('regDetailModal');
    };
    window.closeRegDetailModal = function () { hideModal('regDetailModal'); };

    function copyText(text, done) {
        function fallback() {
            var input = $('regLinkInput');
            input.focus();
            input.select();
            try { document.execCommand('copy'); } catch (err) { /* abaikan */ }
            done();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
        else fallback();
    }

    function showLinkModal(row, data) {
        currentLink = data;
        var hasLink = !!data.link;
        $('regLinkTitle').textContent = hasLink ? 'Link Aktivasi' : 'Siswa Sudah Punya Akun';
        $('regLinkSubtitle').textContent = row.name + ' — ' + (row.courseTitle || '');
        $('regLinkInfo').innerHTML = hasLink
            ? 'Kirim link ini ke WhatsApp <strong>' + esc(row.phone) + '</strong>. Berlaku ' + LINK_DAYS + ' hari dan hanya bisa dipakai sekali. Kursi kelas <strong>' + esc(row.className) + '</strong> ditahan untuk siswa ini.'
            : 'Email ini sudah memiliki akun aktif, jadi tidak ada akun baru. Siswa sudah didaftarkan ke kelas <strong>' + esc(row.className) + '</strong> dan tagihannya dibuat. Beri tahu siswa lewat WhatsApp.';
        $('regLinkGroup').hidden = !hasLink;
        $('regLinkInput').value = data.link || '';
        var wa = $('regLinkWa');
        wa.href = data.waUrl || '#';
        wa.hidden = !data.waUrl;
        $('regLinkCopy').hidden = !hasLink;
        showModal('regLinkModal');
    }

    window.sendRegActivation = function (id) {
        var row = findById(id);
        if (!row) return;
        if (row.status === 'menunggu' && !window.confirm('Buat link aktivasi baru? Link lama tidak akan berlaku lagi.')) return;
        var result = ELIPS.api.call('registration.sendActivation', { id: row.id });
        if (!result || !result.ok) {
            ELIPS.toast((result && result.message) || 'Gagal membuat link aktivasi.');
            return;
        }
        refresh();
        showLinkModal(row, result.data || {});
    };

    window.closeRegLinkModal = function () {
        hideModal('regLinkModal');
        $('regLinkInput').value = '';
        currentLink = null;
    };

    window.openRegCancelModal = function (id) {
        var row = findById(id);
        if (!row) return;
        currentCancel = row;
        $('regCancelInfo').innerHTML = 'Batalkan pendaftaran <strong>' + esc(row.name) + '</strong> untuk ' + esc(row.courseTitle) + '?';
        $('regCancelReason').value = '';
        $('regCancelError').hidden = true;
        showModal('regCancelModal');
        $('regCancelReason').focus();
    };
    window.closeRegCancelModal = function () { hideModal('regCancelModal'); currentCancel = null; };

    window.refreshRegistrations = refresh;
    window.renderRegistrations = renderRegistrations;

    // ---------- Kirim massal ----------
    // Link hanya tampil sekali, jadi hasilnya ditampilkan sebagai daftar tombol WhatsApp.

    function bulkSend() {
        var ids = Object.keys(selected).map(Number).filter(function (id) { var r = findById(id); return r && canBulk(r); });
        if (!ids.length) return;
        if (!window.confirm('Buat link aktivasi untuk ' + ids.length + ' pendaftar? Link hanya tampil sekali di layar berikutnya.')) return;
        var ok = [], failed = [];
        ids.forEach(function (id) {
            var row = findById(id);
            var result = ELIPS.api.call('registration.sendActivation', { id: id });
            if (result && result.ok) ok.push({ row: row, data: result.data || {} });
            else failed.push({ row: row, message: (result && result.message) || 'Gagal.' });
        });
        selected = {};
        refresh();

        var html = '<p>' + ok.length + ' link dibuat' + (failed.length ? ', ' + failed.length + ' gagal' : '') + '. Kirim tiap link lewat WhatsApp sekarang; link tidak ditampilkan lagi setelah layar ini ditutup.</p><ul class="reg-bulk-result">';
        ok.forEach(function (x) {
            html += '<li><strong>' + esc(x.row.name) + '</strong> '
                + (x.data.waUrl ? '<a class="btn btn-primary us-act-text" href="' + esc(x.data.waUrl) + '" target="_blank" rel="noopener noreferrer"><i class="bi bi-whatsapp"></i> Kirim</a>' : '<span class="table-course-meta">Sudah punya akun, tidak ada link.</span>')
                + '</li>';
        });
        failed.forEach(function (x) {
            html += '<li><strong>' + esc(x.row.name) + '</strong> <span class="table-course-meta">' + esc(x.message) + '</span></li>';
        });
        html += '</ul>';
        currentLink = null;
        $('regLinkTitle').textContent = 'Hasil Kirim Massal';
        $('regLinkSubtitle').textContent = '';
        $('regLinkInfo').innerHTML = html;
        $('regLinkGroup').hidden = true;
        $('regLinkInput').value = '';
        $('regLinkWa').hidden = true;
        $('regLinkCopy').hidden = true;
        showModal('regLinkModal');
    }

    // ---------- CSV ----------

    window.exportRegistrationsCsv = function () {
        var rows = filtered();
        if (!rows.length) { ELIPS.toast('Tidak ada data untuk diekspor.'); return; }
        window.ElipsCsv.download('pendaftar-' + window.ElipsCsv.today() + '.csv',
            ['Nama', 'Email', 'Telepon', 'Pelatihan', 'Kelas', 'Status', 'Tagihan', 'Tanggal daftar', 'Link dikirim'],
            rows.map(function (r) {
                return [r.name, r.email, r.phone, r.courseTitle, r.className, (STATUS_META[r.status] || STATUS_META.baru).label,
                    r.amountDue, r.createdAt, r.activationSentAt || ''];
            }));
        ELIPS.toast(rows.length + ' pendaftar diekspor.');
    };

    // ---------- API untuk users.js ----------

    window.ElipsRegistrations = {
        summary: summary,
        setStatus: function (status) {
            statusFilter = STATUS_META[status] ? status : 'all';
            if (loaded) renderRegistrations();
        },
        refresh: refresh
    };

    // ---------- Inisialisasi ----------

    document.addEventListener('DOMContentLoaded', function () {
        if (!ELIPS.requireRole('admin')) return;
        if (!$('usRegPanel') || !ELIPS.can('users_peserta')) return;

        $('regStatusChips').addEventListener('click', function (e) {
            var btn = e.target.closest('[data-status]');
            if (!btn) return;
            statusFilter = btn.getAttribute('data-status');
            renderRegistrations();
        });
        $('registrationsTable').addEventListener('change', function (e) {
            var id = e.target.getAttribute('data-reg-check');
            if (!id) return;
            if (e.target.checked) selected[id] = true; else delete selected[id];
            renderBulk(filtered());
        });
        $('regCheckAll').addEventListener('change', function (e) {
            filtered().filter(canBulk).forEach(function (r) {
                if (e.target.checked) selected[r.id] = true; else delete selected[r.id];
            });
            renderRegistrations();
        });
        $('regBulkSend').addEventListener('click', bulkSend);
        $('regBulkClear').addEventListener('click', function () { selected = {}; renderRegistrations(); });

        $('regLinkCopy').addEventListener('click', function () {
            if (!currentLink || !currentLink.link) return;
            copyText(currentLink.link, function () { ELIPS.toast('Link disalin.'); });
        });
        $('regCancelForm').addEventListener('submit', function (e) {
            e.preventDefault();
            if (!currentCancel) return;
            var error = $('regCancelError');
            var result = ELIPS.api.call('registration.cancel', { id: currentCancel.id, reason: $('regCancelReason').value.trim() });
            if (!result || !result.ok) {
                error.textContent = (result && result.message) || 'Gagal membatalkan pendaftaran.';
                error.hidden = false;
                return;
            }
            closeRegCancelModal();
            ELIPS.toast(result.message);
            refresh();
        });

        var closers = { regDetailModal: window.closeRegDetailModal, regLinkModal: window.closeRegLinkModal, regCancelModal: window.closeRegCancelModal };
        Object.keys(closers).forEach(function (id) {
            $(id).addEventListener('click', function (e) { if (e.target === $(id)) closers[id](); });
        });
        document.addEventListener('keydown', function (e) {
            if (e.key !== 'Escape') return;
            Object.keys(closers).forEach(function (id) { if ($(id).style.display === 'flex') closers[id](); });
        });

        refresh();
    });
})(window);