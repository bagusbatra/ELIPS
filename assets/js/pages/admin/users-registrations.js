// Direktori: assets/js/pages/admin/users-registrations.js
// ELIPS LMS - tab "Pendaftar" pada admin/users.php
// Pendaftaran publik: kirim link aktivasi (WhatsApp manual), kirim ulang, batalkan.
// Dipindah dari halaman Pendaftaran Siswa yang sudah digabung ke Kelola Pengguna.
document.addEventListener('DOMContentLoaded', function () {
    if (!ELIPS.requireRole('admin')) return;

    let registrations = [];
    let currentDetail = null;
    let currentCancel = null;
    let currentLink = null;

    const STATUS_META = {
        baru: { label: 'Baru', className: 'reg-badge-baru' },
        dihubungi: { label: 'Dihubungi', className: 'badge-primary' },
        menunggu: { label: 'Menunggu aktivasi', className: 'reg-badge-menunggu' },
        terdaftar: { label: 'Terdaftar', className: 'badge-success' },
        batal: { label: 'Batal', className: 'reg-badge-batal' }
    };

    function esc(value) {
        return ELIPS.escapeHtml(value === null || value === undefined ? '' : String(value));
    }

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
            convertedAt: row.convertedAt || null,
            notes: row.notes || '',
            createdAt: row.createdAt || row.created_at || ''
        };
    }

    function loadRegistrations() {
        if (ELIPS.api && ELIPS.api.enabled) {
            const result = ELIPS.api.call('course.registration.list', {});
            if (!result.ok) {
                registrations = [];
                ELIPS.toast(result.message || 'Gagal memuat data pendaftaran.');
                return;
            }
            registrations = (result.data || []).map(normalize);
            return;
        }

        registrations = [];
        ELIPS.toast('Mode server wajib untuk menu ini.');
    }

    function findById(id) {
        return registrations.find(function (row) {
            return row.id === Number(id);
        }) || null;
    }

    function statusBadge(status) {
        const meta = STATUS_META[status] || STATUS_META.baru;
        return '<span class="badge ' + meta.className + '">' + esc(meta.label) + '</span>';
    }

    function detailItem(label, value, full) {
        return '<div class="reg-detail-item' + (full ? ' is-full' : '') + '">'
            + '<span class="reg-detail-label">' + esc(label) + '</span>'
            + '<div class="reg-detail-value">' + esc(value || '-') + '</div>'
            + '</div>';
    }

    let statusFilter = 'all';
    const selected = {};
    const STALE_DAYS = 7;
    const BULK_LIMIT = 50;

    function canBulk(row) { return row.status === 'baru' || row.status === 'dihubungi'; }

    function isStale(row) {
        if (row.status !== 'menunggu' || !row.activationSentAt) return false;
        const t = Date.parse(row.activationSentAt);
        return !isNaN(t) && (Date.now() - t) / 86400000 > STALE_DAYS;
    }
    const STATUS_ORDER = ['all', 'baru', 'dihubungi', 'menunggu', 'terdaftar', 'batal'];
    const STATUS_LABEL = { all: 'Semua', baru: 'Baru', dihubungi: 'Dihubungi', menunggu: 'Menunggu aktivasi', terdaftar: 'Terdaftar', batal: 'Batal' };

    function updateStats() {
        const counts = { all: registrations.length, baru: 0, dihubungi: 0, menunggu: 0, terdaftar: 0, batal: 0 };
        registrations.forEach(function (row) {
            if (counts[row.status] !== undefined) counts[row.status] += 1;
        });
        const box = document.getElementById('regStatusChips');
        if (box) {
            box.innerHTML = STATUS_ORDER.map(function (key) {
                const on = statusFilter === key;
                return '<button type="button" class="us-chip' + (on ? ' is-active' : '') + '" data-status="' + key + '" aria-pressed="' + (on ? 'true' : 'false') + '">'
                    + esc(STATUS_LABEL[key]) + ' <span class="us-chip-n">' + counts[key] + '</span></button>';
            }).join('');
            box.querySelectorAll('.us-chip').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    statusFilter = btn.getAttribute('data-status');
                    renderRegistrations();
                });
            });
        }
        const alert = document.getElementById('usRegNewCount');
        if (alert) {
            alert.textContent = counts.baru;
            alert.hidden = counts.baru <= 0;
        }
    }

    function populateCourseFilter() {
        const select = document.getElementById('filterRegCourse');
        if (!select) return;

        const previous = select.value;
        const seen = {};
        const options = [];

        registrations.forEach(function (row) {
            const key = String(row.courseId || row.courseTitle || '0');
            if (seen[key]) return;
            seen[key] = true;
            options.push({
                id: key,
                title: row.courseTitle || ('Pelatihan #' + key)
            });
        });

        let html = '<option value="all">Semua Pelatihan</option>';
        options.forEach(function (option) {
            html += '<option value="' + esc(option.id) + '">' + esc(option.title) + '</option>';
        });
        select.innerHTML = html;

        const stillExists = options.some(function (option) { return option.id === previous; });
        select.value = stillExists ? previous : 'all';
    }

    function filteredRegistrations() {
        const courseFilter = document.getElementById('filterRegCourse').value;
        const search = document.getElementById('searchRegistrations').value.trim().toLowerCase();

        return registrations.filter(function (row) {
            if (courseFilter !== 'all' && String(row.courseId || row.courseTitle || '0') !== courseFilter) {
                return false;
            }
            if (statusFilter !== 'all' && row.status !== statusFilter) {
                return false;
            }
            if (!search) return true;

            return [row.name, row.email, row.phone, row.courseTitle]
                .join(' ')
                .toLowerCase()
                .indexOf(search) !== -1;
        });
    }

    function rowHtml(row) {
        let action = '';
        if (row.status === 'terdaftar') {
            action = '<span class="table-course-meta">Akun aktif · siswa #' + esc(row.studentId || '-') + '</span>';
        } else if (row.status === 'batal') {
            action = '<span class="table-course-meta">Dibatalkan</span>';
        } else if (row.status === 'menunggu') {
            action = '<button class="btn btn-primary us-act-text" type="button" onclick="sendRegActivation(' + row.id + ')">'
                + '<i class="bi bi-arrow-repeat"></i> Kirim ulang</button>'
                + '<button class="btn btn-ghost us-act-text-ghost" type="button" onclick="openRegCancelModal(' + row.id + ')">'
                + '<i class="bi bi-x-circle"></i> Batalkan</button>';
        } else {
            action = '<button class="btn btn-primary us-act-text" type="button" onclick="sendRegActivation(' + row.id + ')">'
                + '<i class="bi bi-send"></i> Kirim link</button>'
                + '<button class="btn btn-ghost us-act-text-ghost" type="button" onclick="openRegCancelModal(' + row.id + ')">'
                + '<i class="bi bi-x-circle"></i> Batalkan</button>';
        }

        const check = canBulk(row)
            ? '<input type="checkbox" class="reg-check" data-id="' + row.id + '"' + (selected[row.id] ? ' checked' : '') + ' aria-label="Pilih ' + esc(row.name) + '">'
            : '';
        return '<tr>'
            + '<td class="us-col-check">' + check + '</td>'
            + '<td><div class="table-course-title">' + esc(row.name) + '</div>'
            + '<div class="table-course-meta">' + esc(row.email) + '</div>'
            + '<div class="table-course-meta">' + esc(row.phone) + '</div></td>'
            + '<td>' + esc(row.courseTitle || ('Pelatihan #' + row.courseId))
            + '<div class="table-course-meta">' + esc(row.className ? 'Kelas: ' + row.className : 'Kelas belum dipilih') + '</div></td>'
            + '<td>' + statusBadge(row.status)
            + (row.status === 'menunggu' && row.activationSentAt
                ? '<div class="table-course-meta' + (isStale(row) ? ' us-stale' : '') + '">Link dikirim ' + esc(ELIPS.formatDate(row.activationSentAt)) + (isStale(row) ? ' · kedaluwarsa' : '') + '</div>' : '')
            + '</td>'
            + '<td><span class="us-date">' + esc(ELIPS.formatDate(row.createdAt)) + '</span></td>'
            + '<td><div class="us-actions us-actions-wrap">'
            + '<button class="btn btn-ghost us-act" type="button" aria-label="Lihat detail" title="Detail" onclick="openRegDetail(' + row.id + ')">'
            + '<i class="bi bi-eye"></i></button>'
            + action
            + '</div></td>'
            + '</tr>';
    }

    function renderRegistrations() {
        updateStats();
        populateCourseFilter();

        const tbody = document.getElementById('registrationsTable');
        const rows = filteredRegistrations();
        const countEl = document.getElementById('usRegCount');
        if (countEl) {
            countEl.textContent = rows.length === registrations.length
                ? registrations.length + ' pendaftar'
                : rows.length + ' dari ' + registrations.length + ' pendaftar';
        }

        if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="us-empty-cell">Belum ada pendaftar yang cocok.</td></tr>';
            return;
        }

        tbody.innerHTML = rows.map(rowHtml).join('');
        tbody.querySelectorAll('.reg-check').forEach(function (box) {
            box.addEventListener('change', function () {
                const id = Number(box.getAttribute('data-id'));
                if (box.checked) selected[id] = true; else delete selected[id];
                updateBulkBar();
            });
        });
        updateBulkBar();
    }

    function selectedRows() {
        return registrations.filter(function (row) { return selected[row.id] && canBulk(row); });
    }

    function updateBulkBar() {
        // Buang pilihan yang sudah tidak berlaku (status berubah / data hilang).
        Object.keys(selected).forEach(function (id) {
            const row = findById(id);
            if (!row || !canBulk(row)) delete selected[id];
        });
        const rows = selectedRows();
        const bar = document.getElementById('regBulkBar');
        if (bar) {
            bar.hidden = rows.length === 0;
            document.getElementById('regBulkCount').textContent = rows.length + ' pendaftar dipilih';
        }
        const eligible = filteredRegistrations().filter(canBulk);
        const all = document.getElementById('regCheckAll');
        if (all) {
            all.disabled = eligible.length === 0;
            all.checked = eligible.length > 0 && eligible.every(function (row) { return selected[row.id]; });
            all.indeterminate = !all.checked && eligible.some(function (row) { return selected[row.id]; });
        }
        document.dispatchEvent(new CustomEvent('registrations:updated'));
    }

    function showModal(id) {
        const modal = document.getElementById(id);
        if (modal) modal.style.display = 'flex';
    }

    function hideModal(id) {
        const modal = document.getElementById(id);
        if (modal) modal.style.display = 'none';
    }

    window.refreshRegistrations = function () {
        loadRegistrations();
        renderRegistrations();
        // Pembuatan link/pembatalan dapat mengubah akun siswa; segarkan daftar akun.
        if (typeof window.renderUsers === 'function') window.renderUsers();
    };

    window.renderRegistrations = renderRegistrations;

    window.openRegDetail = function (id) {
        const row = findById(id);
        if (!row) return;
        currentDetail = row;

        document.getElementById('regDetailTitle').textContent = row.name;
        document.getElementById('regDetailSubtitle').textContent = row.courseTitle || '-';

        const status = STATUS_META[row.status] || STATUS_META.baru;
        let html = '<div class="reg-detail-grid">';
        html += detailItem('Status', status.label);
        html += detailItem('Pelatihan', row.courseTitle || ('Pelatihan #' + row.courseId));
        html += detailItem('Kelas', row.className || 'Belum dipilih');
        html += detailItem('Tagihan', row.amountDue > 0 ? 'Rp ' + row.amountDue.toLocaleString('id-ID') : 'Gratis');
        html += detailItem('Nama', row.name);
        html += detailItem('No Telpon/WhatsApp', row.phone);
        html += detailItem('Tempat Lahir', row.birthPlace);
        html += detailItem('Tanggal Lahir', ELIPS.formatDate(row.birthDate));
        html += detailItem('Email Aktif', row.email);
        html += detailItem('Dikirim', ELIPS.formatDate(row.createdAt));
        html += detailItem('Alamat Lengkap', row.address, true);
        if (row.studentId) {
            html += detailItem('Akun Siswa', (row.studentName || 'Siswa') + ' (#' + row.studentId + ')', true);
        }
        html += '</div>';

        document.getElementById('regDetailBody').innerHTML = html;
        showModal('regDetailModal');
    };

    window.closeRegDetailModal = function () {
        hideModal('regDetailModal');
        currentDetail = null;
    };

    function copyText(text, done) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
        } else {
            fallbackCopy(text, done);
        }
    }

    function fallbackCopy(text, done) {
        const input = document.getElementById('regLinkInput');
        input.focus();
        input.select();
        try { document.execCommand('copy'); } catch (err) { /* abaikan */ }
        done();
    }

    function showLinkModal(row, data) {
        currentLink = data;
        const hasLink = !!data.link;
        document.getElementById('regLinkTitle').textContent = hasLink ? 'Link Aktivasi' : 'Siswa Sudah Punya Akun';
        document.getElementById('regLinkSubtitle').textContent = row.name + ' — ' + (row.courseTitle || '');
        const info = document.getElementById('regLinkInfo');
        if (hasLink) {
            info.innerHTML = 'Kirim link ini ke WhatsApp <strong>' + esc(row.phone) + '</strong>. '
                + 'Berlaku 7 hari dan hanya bisa dipakai sekali. Kursi kelas <strong>' + esc(row.className) + '</strong> ditahan untuk siswa ini.';
        } else {
            info.innerHTML = 'Email ini sudah memiliki akun aktif, jadi tidak ada akun baru. Siswa sudah didaftarkan ke kelas '
                + '<strong>' + esc(row.className) + '</strong> dan tagihannya dibuat. Beri tahu siswa lewat WhatsApp.';
        }
        document.getElementById('regLinkGroup').hidden = !hasLink;
        document.getElementById('regLinkInput').value = data.link || '';
        const wa = document.getElementById('regLinkWa');
        wa.href = data.waUrl || '#';
        wa.hidden = !data.waUrl;
        document.getElementById('regLinkCopy').hidden = !hasLink;
        showModal('regLinkModal');
    }

    window.sendRegActivation = function (id) {
        const row = findById(id);
        if (!row) return;
        if (row.status === 'menunggu'
            && !window.confirm('Buat link aktivasi baru? Link lama tidak akan berlaku lagi.')) {
            return;
        }
        const result = ELIPS.api.call('registration.sendActivation', { id: row.id });
        if (!result.ok) {
            ELIPS.toast(result.message || 'Gagal membuat link aktivasi.');
            return;
        }
        refreshRegistrations();
        showLinkModal(row, result.data || {});
    };

    window.closeRegLinkModal = function () {
        hideModal('regLinkModal');
        document.getElementById('regLinkInput').value = '';
        currentLink = null;
    };

    document.getElementById('regLinkCopy').addEventListener('click', function () {
        if (!currentLink || !currentLink.link) return;
        copyText(currentLink.link, function () { ELIPS.toast('Link disalin.'); });
    });

    window.openRegCancelModal = function (id) {
        const row = findById(id);
        if (!row) return;
        currentCancel = row;
        document.getElementById('regCancelInfo').innerHTML = 'Batalkan pendaftaran <strong>' + esc(row.name)
            + '</strong> untuk ' + esc(row.courseTitle) + '?';
        document.getElementById('regCancelReason').value = '';
        const error = document.getElementById('regCancelError');
        error.hidden = true;
        showModal('regCancelModal');
        document.getElementById('regCancelReason').focus();
    };

    window.closeRegCancelModal = function () {
        hideModal('regCancelModal');
        currentCancel = null;
    };

    document.getElementById('regCancelForm').addEventListener('submit', function (event) {
        event.preventDefault();
        if (!currentCancel) return;
        const reason = document.getElementById('regCancelReason').value.trim();
        const error = document.getElementById('regCancelError');
        const result = ELIPS.api.call('registration.cancel', { id: currentCancel.id, reason: reason });
        if (!result.ok) {
            error.textContent = result.message || 'Gagal membatalkan pendaftaran.';
            error.hidden = false;
            return;
        }
        closeRegCancelModal();
        ELIPS.toast(result.message);
        refreshRegistrations();
    });

    ['regDetailModal', 'regLinkModal', 'regCancelModal'].forEach(function (id) {
        const modal = document.getElementById(id);
        modal.addEventListener('click', function (event) {
            if (event.target !== modal) return;
            if (id === 'regDetailModal') closeRegDetailModal();
            else if (id === 'regLinkModal') closeRegLinkModal();
            else closeRegCancelModal();
        });
    });

    document.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;
        if (document.getElementById('regDetailModal').style.display === 'flex') closeRegDetailModal();
        if (document.getElementById('regLinkModal').style.display === 'flex') closeRegLinkModal();
        if (document.getElementById('regCancelModal').style.display === 'flex') closeRegCancelModal();
    });

    
    // ---------- Pilih semua & kirim massal ----------
    document.getElementById('regCheckAll').addEventListener('change', function (event) {
        const on = event.target.checked;
        filteredRegistrations().filter(canBulk).forEach(function (row) {
            if (on) selected[row.id] = true; else delete selected[row.id];
        });
        renderRegistrations();
    });

    document.getElementById('regBulkClear').addEventListener('click', function () {
        Object.keys(selected).forEach(function (id) { delete selected[id]; });
        renderRegistrations();
    });

    let bulkResults = [];

    function bulkLine(item) {
        return item.name + ' (' + item.phone + ') - ' + item.link;
    }

    function renderBulkResults() {
        const ok = bulkResults.filter(function (item) { return item.ok; });
        const failed = bulkResults.length - ok.length;
        document.getElementById('regBulkSummary').textContent = ok.length + ' link berhasil dibuat'
            + (failed ? ', ' + failed + ' gagal' : '') + '.';
        document.getElementById('regBulkList').innerHTML = bulkResults.map(function (item, i) {
            if (!item.ok) {
                return '<li class="bulk-item is-fail"><div class="bulk-info"><div class="bulk-name">' + esc(item.name) + '</div>'
                    + '<div class="bulk-meta">' + esc(item.message) + '</div></div><span class="badge badge-danger">Gagal</span></li>';
            }
            const wa = item.waUrl ? '<a class="btn btn-primary us-act-text" href="' + esc(item.waUrl) + '" target="_blank" rel="noopener noreferrer"><i class="bi bi-whatsapp"></i> WhatsApp</a>' : '';
            const copy = item.link ? '<button type="button" class="btn btn-ghost us-act-text-ghost" data-copy="' + i + '"><i class="bi bi-clipboard"></i> Salin</button>' : '';
            return '<li class="bulk-item"><div class="bulk-info"><div class="bulk-name">' + esc(item.name) + '</div>'
                + '<div class="bulk-meta">' + esc(item.phone) + (item.link ? '' : ' · akun sudah ada, tidak perlu link') + '</div></div>'
                + '<div class="bulk-actions">' + copy + wa + '</div></li>';
        }).join('');
        document.querySelectorAll('#regBulkList [data-copy]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const item = bulkResults[Number(btn.getAttribute('data-copy'))];
                copyText(item.link, function () { ELIPS.toast('Link ' + item.name + ' disalin.'); });
            });
        });
        document.getElementById('regBulkCopyAll').disabled = !ok.some(function (item) { return item.link; });
    }

    document.getElementById('regBulkSend').addEventListener('click', function () {
        const rows = selectedRows();
        if (!rows.length) return;
        if (rows.length > BULK_LIMIT) {
            ELIPS.toast('Maksimal ' + BULK_LIMIT + ' pendaftar sekali kirim.');
            return;
        }
        if (!window.confirm('Buat link aktivasi untuk ' + rows.length + ' pendaftar? Kursi kelas masing-masing akan ditahan.')) return;
        const button = document.getElementById('regBulkSend');
        button.disabled = true;
        bulkResults = rows.map(function (row) {
            const result = ELIPS.api.call('registration.sendActivation', { id: row.id });
            const data = (result && result.data) || {};
            return {
                ok: !!(result && result.ok), message: (result && result.message) || 'Gagal membuat link.',
                name: row.name, phone: row.phone, link: data.link || '', waUrl: data.waUrl || ''
            };
        });
        button.disabled = false;
        Object.keys(selected).forEach(function (id) { delete selected[id]; });
        refreshRegistrations();
        renderBulkResults();
        showModal('regBulkModal');
    });

    document.getElementById('regBulkCopyAll').addEventListener('click', function () {
        const text = bulkResults.filter(function (item) { return item.ok && item.link; }).map(bulkLine).join('\n');
        if (!text) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () { ELIPS.toast('Semua link disalin.'); });
        } else {
            ELIPS.toast('Peramban tidak mendukung salin otomatis; salin satu per satu.');
        }
    });

    window.closeRegBulkModal = function () {
        hideModal('regBulkModal');
        bulkResults = [];
    };
    const bulkModal = document.getElementById('regBulkModal');
    bulkModal.addEventListener('click', function (event) { if (event.target === bulkModal) closeRegBulkModal(); });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && bulkModal.style.display === 'flex') closeRegBulkModal();
    });

    // ---------- Ekspor CSV ----------
    window.exportRegistrationsCsv = function () {
        const rows = filteredRegistrations();
        if (!rows.length) { ELIPS.toast('Tidak ada data untuk diekspor.'); return; }
        ElipsCsv.download('pendaftar-' + ElipsCsv.today() + '.csv',
            ['Nama', 'Email', 'Telepon', 'Pelatihan', 'Kelas', 'Status', 'Tempat lahir', 'Tanggal lahir', 'Alamat', 'Tagihan (Rp)', 'Dikirim'],
            rows.map(function (row) {
                return [row.name, row.email, row.phone, row.courseTitle, row.className, (STATUS_META[row.status] || STATUS_META.baru).label,
                    row.birthPlace, row.birthDate, row.address, row.amountDue, row.createdAt];
            }));
        ELIPS.toast(rows.length + ' pendaftar diekspor.');
    };

    // ---------- Antarmuka untuk antrean "Perlu tindakan" ----------
    window.ElipsRegistrations = {
        summary: function () {
            return {
                baru: registrations.filter(function (row) { return row.status === 'baru'; }).length,
                stale: registrations.filter(isStale).length
            };
        },
        setStatus: function (status) {
            statusFilter = STATUS_ORDER.indexOf(status) === -1 ? 'all' : status;
            document.getElementById('searchRegistrations').value = '';
            renderRegistrations();
        }
    };

    refreshRegistrations();
});