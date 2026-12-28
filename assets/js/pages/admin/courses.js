// Direktori: assets/js/pages/admin/courses.js
// ELIPS LMS - Kelola Kursus (dipakai admin dan karyawan Operasional).
// Server tetap memeriksa hak akses dan semua aturan; JS hanya tampilan.
(function (ELIPS) {
    'use strict';

    var editingId = null;
    var filter = 'all';
    var pendingImage = null;   // data URL gambar baru, atau null
    var removeImage = false;   // true bila gambar lama dihapus
    var MAX_IMAGE_SIDE = 1200;

    var esc = function (v) { return ELIPS.escapeHtml(String(v == null ? '' : v)); };
    var $ = function (id) { return document.getElementById(id); };
    var rp = function (n) { return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID'); };
    var LABEL = { published: 'Dipublikasi', draft: 'Draft', archived: 'Arsip' };
    // Hanya 3 status angkatan; ditentukan otomatis dari tanggal mulai, 'Selesai' hanya lewat Tutup pembelajaran.
    var CLASS_BADGE = {
        open: ['Pendaftaran', 'amber'], ready: ['Pendaftaran', 'amber'], draft: ['Pendaftaran', 'amber'],
        ongoing: ['Berlangsung', 'green'], completed: ['Selesai', 'gray'],
        cancelled: ['Arsip', 'gray'], archived: ['Arsip', 'gray']
    };
    var glass = false;       // true bila halaman memakai tampilan kaca (admin)
    var category = '';       // filter kategori
    var sortBy = 'newest';
    var selectedId = null;   // kursus yang rinciannya tampil di panel kanan
    var coursePage = 1;
    var coursePagination = { page: 1, pageSize: 20, total: 0, totalPages: 1 };
    var attn = '';           // filter dari antrean: incomplete | noinstr | overdue | full
    var ATTN_LABEL = {
        incomplete: 'Menampilkan draft yang belum lengkap (harga atau modul belum diisi).',
        noinstr: 'Menampilkan kursus terbit yang belum punya tentor.',
        overdue: 'Menampilkan kursus dengan angkatan yang melewati perkiraan selesai tetapi belum ditutup.',
        full: 'Menampilkan kursus yang punya angkatan penuh.'
    };
    var expanded = {};       // id kursus -> true/false (bila belum diatur: terbuka untuk kursus published)
    var editingClassId = null;

    function fillLocationSelect(selectId, currentValue) {
        var sel = $(selectId);
        if (!sel) return;
        var branches = (typeof ELIPS.getActiveBranches === 'function' ? ELIPS.getActiveBranches() : (typeof ELIPS.getBranches === 'function' ? ELIPS.getBranches() : [])) || [];
        var current = String(currentValue || '').trim();
        var html = '<option value="">Pilih lokasi...</option>';
        var found = current === '';
        branches.forEach(function (b) {
            var name = String(b.name || '').trim();
            if (!name) return;
            var selected = name === current;
            if (selected) found = true;
            html += '<option value="' + esc(name) + '"' + (selected ? ' selected' : '') + '>' + esc(name) + '</option>';
        });
        if (!found && current) {
            html += '<option value="' + esc(current) + '" selected>' + esc(current) + ' (tersimpan)</option>';
        }
        sel.innerHTML = html;
        sel.value = current;
    }

    // Alamat penuh (http, data:, /...) dipakai apa adanya; hanya alamat relatif yang diberi awalan.
    function imageUrl(src) {
        return /^(https?:|data:|\/)/i.test(src) ? src : ELIPS.basePathPrefix() + src;
    }

    function imageStyle(course) {
        if (!course.image) return '';
        return ' style="background-image:url(\'' + esc(imageUrl(course.image)) + '\')"';
    }

    function actionButtons(course) {
        var b = [];
        b.push('<button type="button" class="btn btn-ghost" data-act="edit" title="Ubah"><i class="bi bi-pencil"></i></button>');
        if (course.status === 'published') {
            b.push('<button type="button" class="btn btn-ghost" data-act="structure" title="Struktur materi dan angkatan"><i class="bi bi-diagram-3"></i> Struktur &amp; angkatan</button>');
            b.push('<button type="button" class="btn btn-ghost" data-act="draft" title="Kembalikan ke Draft"><i class="bi bi-eye-slash"></i> Draft</button>');
        } else if (course.status === 'draft') {
            b.push('<button type="button" class="btn btn-ghost" data-act="publish" title="Susun modul dan materi, lalu publikasikan"><i class="bi bi-send-check"></i> Publikasi</button>');
        } else {
            b.push('<button type="button" class="btn btn-ghost" data-act="draft" title="Aktifkan kembali sebagai Draft"><i class="bi bi-arrow-counterclockwise"></i> Aktifkan</button>');
        }
        if (course.status !== 'archived') {
            b.push('<button type="button" class="btn btn-ghost" data-act="archive" title="Arsipkan"><i class="bi bi-archive"></i></button>');
        }
        b.push('<a class="btn btn-ghost" href="' + ELIPS.basePathPrefix() + 'course-detail?id=' + course.id + '" title="Lihat"><i class="bi bi-eye"></i></a>');
        var unused = !course.classes && !course.enrollments;
        if (unused && course.status !== 'published') {
            b.push('<button type="button" class="btn btn-ghost crs-danger" data-act="delete" title="Hapus (hanya kursus yang belum pernah dipakai)"><i class="bi bi-trash"></i></button>');
        }
        return b.join('');
    }

    function renderStats(courses) {
        var count = function (s) { return courses.filter(function (c) { return c.status === s; }).length; };
        $('crsStatAll').textContent = courses.length;
        $('crsStatPublished').textContent = count('published');
        $('crsStatDraft').textContent = count('draft');
        $('crsStatArchived').textContent = count('archived');
        if (!glass) return;
        var students = courses.reduce(function (n, c) { return n + (Number(c.enrollments) || 0); }, 0);
        var classes = courses.reduce(function (n, c) { return n + (Number(c.classes) || 0); }, 0);
        $('crsStatAllSub').textContent = classes + ' angkatan · ' + students + ' peserta';
        $('crsStatPublishedSub').textContent = 'tampil di pendaftaran';
        $('crsStatDraftSub').textContent = 'belum terbit';
        $('crsStatArchivedSub').textContent = 'tidak tampil publik';
        ['all', 'published', 'draft', 'archived'].forEach(function (k) {
            var el = document.querySelector('[data-count="' + k + '"]');
            if (el) el.textContent = k === 'all' ? courses.length : count(k);
        });
        document.querySelectorAll('#crsStats .us-stat').forEach(function (b) {
            b.classList.toggle('is-active', b.getAttribute('data-filter') === filter);
        });
    }

    // ---------- Antrean "Perlu tindakan" & filter lanjutan ----------

    function todayIso() { return new Date().toISOString().slice(0, 10); }
    function classIsDone(k) { return k.status === 'completed' || k.status === 'archived' || k.status === 'cancelled'; }
    function classOverdue(k) { return k.status === 'ongoing' && k.periodEnd && k.periodEnd < todayIso(); }
    function classFull(k) { return !classIsDone(k) && k.quota > 0 && (k.activeEnrollmentCount || 0) >= k.quota; }

    function matchesAttn(c) {
        if (!attn) return true;
        if (attn === 'incomplete') return c.status === 'draft' && (!(Number(c.price) > 0) || !(Number(c.modules) > 0));
        if (attn === 'noinstr') return c.status === 'published' && !c.instructorName;
        var classes = ELIPS.getClassesByCourse(c.id);
        if (attn === 'overdue') return classes.some(classOverdue);
        if (attn === 'full') return classes.some(classFull);
        return true;
    }

    function setAttn(key) {
        attn = key;
        coursePage = 1;
        if (key === 'incomplete') filter = 'draft';
        else if (key === 'noinstr' || key === 'overdue' || key === 'full') filter = 'published';
        if (key === 'overdue' || key === 'full') {
            ELIPS.getCourses().forEach(function (c) { if (matchesAttn(c)) expanded[c.id] = true; });
        }
        syncTabs();
        render();
        var card = document.querySelector('.us-card');
        if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function renderQueue() {
        var box = $('crsQueue');
        var list = $('crsQueueList');
        if (!box || !list) return;
        var courses = ELIPS.getCourses();
        var count = function (key) {
            return courses.filter(function (c) { var save = attn; attn = key; var ok = matchesAttn(c); attn = save; return ok; }).length;
        };
        var items = [
            { key: 'overdue', n: count('overdue'), icon: 'flag', tone: 'alert', label: 'Kursus dengan angkatan lewat perkiraan selesai', hint: 'Tutup pembelajaran' },
            { key: 'noinstr', n: count('noinstr'), icon: 'person-exclamation', tone: 'alert', label: 'Kursus terbit tanpa tentor', hint: 'Tugaskan tentor' },
            { key: 'incomplete', n: count('incomplete'), icon: 'pencil-square', tone: 'warn', label: 'Draft belum lengkap', hint: 'Lengkapi harga dan modul' },
            { key: 'full', n: count('full'), icon: 'people', tone: 'warn', label: 'Kursus dengan angkatan penuh', hint: 'Buat angkatan baru' }
        ].filter(function (item) { return item.n > 0; });
        box.hidden = items.length === 0;
        list.innerHTML = '';
        items.forEach(function (item) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'us-queue-item is-' + item.tone;
            btn.innerHTML = '<span class="us-queue-icon"><i class="bi bi-' + item.icon + '" aria-hidden="true"></i></span>'
                + '<span class="us-queue-n">' + item.n + '</span>'
                + '<span class="us-queue-text"><span class="us-queue-label">' + esc(item.label) + '</span>'
                + '<span class="us-queue-hint">' + esc(item.hint) + ' <i class="bi bi-arrow-right" aria-hidden="true"></i></span></span>';
            btn.addEventListener('click', function () { setAttn(item.key); });
            list.appendChild(btn);
        });
    }

    function syncTabs() {
        document.querySelectorAll('#crsTabs .crs-tab').forEach(function (t) {
            var on = t.getAttribute('data-filter') === filter;
            t.classList.toggle('is-active', on);
            t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
    }

    function fillCategories() {
        var sel = $('filterCourseCategory');
        if (!sel) return;
        var seen = {};
        ELIPS.getCourses().forEach(function (c) { if (c.category) seen[c.category] = true; });
        var names = Object.keys(seen).sort();
        if (category && !seen[category]) category = '';
        sel.innerHTML = '<option value="">Semua kategori</option>' + names.map(function (n) {
            return '<option value="' + esc(n) + '"' + (n === category ? ' selected' : '') + '>' + esc(n) + '</option>';
        }).join('');
    }

    function visibleCourses() {
        var q = $('searchCourse').value.trim().toLowerCase();
        var rows = ELIPS.getCourses().filter(function (c) {
            return (filter === 'all' || c.status === filter)
                && (!category || c.category === category)
                && matchesAttn(c)
                && (!q || (c.title + ' ' + c.category + ' ' + (c.instructorName || '')).toLowerCase().indexOf(q) !== -1);
        });
        var by = {
            newest: function (a, b) { return Number(b.id) - Number(a.id); },
            title: function (a, b) { return String(a.title).localeCompare(String(b.title), 'id'); },
            price: function (a, b) { return (Number(b.discountPrice) > 0 ? Number(b.discountPrice) : Number(b.price) || 0) - (Number(a.discountPrice) > 0 ? Number(a.discountPrice) : Number(a.price) || 0); },
            students: function (a, b) { return (Number(b.enrollments) || 0) - (Number(a.enrollments) || 0); }
        };
        return rows.sort(by[sortBy] || by.newest);
    }

    function coursePageData() {
        var rows = visibleCourses();
        var ids = rows.map(function (c) { return c.id; });
        var p = {
            ids: ids,
            orderIds: ids,
            page: coursePage,
            pageSize: 20
        };
        var res = ELIPS.pagination ? ELIPS.pagination.dataList('courses', p)
            : { items: rows.slice((coursePage - 1) * 20, coursePage * 20), pagination: { page: coursePage, pageSize: 20, total: rows.length, totalPages: Math.max(1, Math.ceil(rows.length / 20)) } };
        coursePagination = res.pagination || { page: 1, pageSize: 20, total: rows.length, totalPages: 1 };
        coursePage = coursePagination.page || 1;
        return { items: res.items || [], total: coursePagination.total || 0, pagination: coursePagination };
    }

    function renderCoursePager(container) {
        if (ELIPS.pagination) ELIPS.pagination.render(container, coursePagination, function (next) {
            coursePage = next;
            render();
        });
    }

    function resetCoursePage() { coursePage = 1; }

    function exportCsv() {
        var rows = visibleCourses().map(function (c) {
            return [c.title, c.category || '', LABEL[c.status] || c.status, c.instructorName || '',
                Number(c.price) || 0, Number(c.discountPrice) || 0, c.meetings || 0, c.location || '',
                c.modules || 0, c.lessons || 0, c.classes || 0, c.enrollments || 0];
        });
        if (!rows.length) { ELIPS.toast('Tidak ada kursus untuk diekspor.'); return; }
        window.ElipsCsv.download('kursus-' + window.ElipsCsv.today() + '.csv',
            ['Judul', 'Kategori', 'Status', 'Tentor', 'Harga awal', 'Harga diskon', 'Pertemuan', 'Lokasi', 'Modul', 'Materi', 'Angkatan', 'Peserta'], rows);
        ELIPS.toast(rows.length + ' kursus diekspor.');
    }

    function render() {
        var courses = ELIPS.getCourses();
        renderStats(courses);
        var paged = coursePageData();
        var rows = paged.items;
        if (glass) {
            fillCategories();
            renderQueue();
            $('crsAttn').hidden = !attn;
            if (attn) $('crsAttnText').textContent = ATTN_LABEL[attn];
            $('crsCount').textContent = paged.total + ' dari ' + courses.length + ' kursus';
            renderSplit(rows, courses);
            renderCoursePager('crsPager');
            return;
        }
        var tbody = $('coursesTableBody');

        if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="crs-empty">' + (courses.length ? 'Tidak ada kursus yang cocok.' : 'Belum ada kursus. Klik "Tambah Kursus" untuk memulai.') + '</td></tr>';
            renderCoursePager('coursesTablePager');
            return;
        }

        tbody.innerHTML = rows.map(function (c, i) {
            var price = Number(c.price) > 0
                ? (Number(c.discountPrice) > 0 ? rp(c.discountPrice) + '<s>' + rp(c.price) + '</s>' : rp(c.price))
                : '<span class="crs-meta">Belum diisi</span>';
            return '<tr data-id="' + c.id + '" style="animation-delay:' + Math.min(i, 12) * 0.03 + 's">'
                + '<td><div class="crs-cell"><div class="crs-thumb' + (c.image ? ' has-img' : '') + '"' + imageStyle(c) + '><i class="bi bi-journal-text"></i></div><div>'
                + '<div class="crs-title">' + esc(c.title) + '</div>'
                + '<div class="crs-meta">' + esc(c.category) + (c.location ? ' · ' + esc(c.location) : '') + '</div></div></div></td>'
                + '<td>' + (c.instructorName ? esc(c.instructorName) : '<span class="crs-meta">Belum ditugaskan</span>') + '</td>'
                + '<td class="crs-price">' + price + '</td>'
                + '<td><span class="crs-meta">' + (c.modules || 0) + ' modul · ' + (c.lessons || 0) + ' materi<br>' + (c.classes || 0) + ' angkatan · ' + (c.enrollments || 0) + ' peserta</span>'
                + '<br><button type="button" class="cka-toggle' + (isOpen(c) ? ' is-open' : '') + '" data-act="toggle-cls"><i class="bi bi-chevron-down"></i> Angkatan</button></td>'
                + '<td><span class="crs-pill crs-pill-' + esc(c.status) + '">' + (LABEL[c.status] || esc(c.status)) + '</span></td>'
                + '<td><div class="crs-actions">' + actionButtons(c) + '</div></td></tr>'
                + (isOpen(c) ? classRows(c) : '');
        }).join('');
        renderCoursePager('coursesTablePager');
    }


    // ---------- Tampilan daftar + panel rincian (admin) ----------

    function flagsFor(c) {
        var flags = [];
        var classes = ELIPS.getClassesByCourse(c.id);
        if (classes.some(classOverdue)) flags.push(['Angkatan lewat jadwal', 'alert']);
        if (c.status === 'published' && !c.instructorName) flags.push(['Belum ada tentor', 'alert']);
        if (c.status === 'draft' && !(Number(c.price) > 0)) flags.push(['Harga belum diisi', 'warn']);
        else if (c.status === 'draft' && !(Number(c.modules) > 0)) flags.push(['Modul belum disusun', 'warn']);
        if (classes.some(classFull)) flags.push(['Angkatan penuh', 'warn']);
        return flags;
    }

    function priceHtml(c) {
        if (!(Number(c.price) > 0)) return '<span class="crs-meta">Belum diisi</span>';
        return Number(c.discountPrice) > 0 ? rp(c.discountPrice) + ' <s>' + rp(c.price) + '</s>' : rp(c.price);
    }

    function thumbHtml(c, size) {
        return '<span class="crs-thumb crs-thumb-' + size + (c.image ? ' has-img' : '') + '"' + imageStyle(c) + '><i class="bi bi-journal-text"></i></span>';
    }

    function listItem(c) {
        var flags = flagsFor(c);
        var on = Number(c.id) === Number(selectedId);
        return '<button type="button" class="crs-item' + (on ? ' is-active' : '') + '" data-pick="' + c.id + '"' + (on ? ' aria-current="true"' : '') + '>'
            + thumbHtml(c, 'sm')
            + '<span class="crs-item-text"><span class="crs-item-title">' + esc(c.title) + '</span>'
            + '<span class="crs-item-meta">' + esc(c.category || 'Tanpa kategori') + ' · ' + (c.enrollments || 0) + ' peserta</span>'
            + (flags.length ? '<span class="crs-flag is-' + flags[0][1] + '">' + esc(flags[0][0]) + (flags.length > 1 ? ' +' + (flags.length - 1) : '') + '</span>' : '')
            + '</span><span class="crs-dot crs-dot-' + esc(c.status) + '" title="' + (LABEL[c.status] || '') + '"></span></button>';
    }

    function kv(label, value) {
        return '<div class="crs-kv"><span class="crs-kv-label">' + label + '</span><span class="crs-kv-value">' + value + '</span></div>';
    }

    function classCards(course) {
        var classes = ELIPS.getClassesByCourse(course.id).slice().sort(function (a, b) {
            return String(b.periodStart || '').localeCompare(String(a.periodStart || '')) || b.id - a.id;
        });
        var html = '<div class="crs-d-section"><h4 class="crs-d-h">Angkatan <span class="crs-meta">(' + classes.length + ')</span></h4>'
            + (course.status === 'published'
                ? '<button type="button" class="btn btn-ghost" data-act="cls-new"><i class="bi bi-plus-circle"></i> Angkatan baru</button>'
                : '<span class="crs-meta">Publikasikan kursus untuk membuat angkatan.</span>')
            + '</div>';
        if (!classes.length) return html + '<div class="cka-empty">Belum ada angkatan.</div>';
        html += '<div class="crs-cls-list">';
        classes.forEach(function (k) {
            var badge = CLASS_BADGE[k.status] || [k.status, 'gray'];
            var done = classIsDone(k);
            var active = k.activeEnrollmentCount || 0;
            var full = k.quota > 0 && active >= k.quota;
            var sessions = sessionCount(k.id);
            var dates = k.status === 'completed' && k.completedAt
                ? 'Mulai ' + fmtDate(k.periodStart) + ' · ditutup ' + fmtDate(k.completedAt)
                : 'Mulai ' + fmtDate(k.periodStart) + (k.periodEnd ? ' · perkiraan selesai ' + fmtDate(k.periodEnd) : '');
            var action = '';
            if (k.status === 'ongoing') {
                action = '<button type="button" class="btn btn-primary" data-act="cls-close" title="Tutup pembelajaran angkatan ini"><i class="bi bi-flag"></i> Tutup pembelajaran</button>';
            } else if (k.status === 'completed') {
                action = '<button type="button" class="btn btn-ghost" data-act="cls-reopen" title="Buka kembali angkatan ini"><i class="bi bi-arrow-counterclockwise"></i> Buka kembali</button>';
            }
            html += '<div class="crs-cls" data-class="' + k.id + '">'
                + '<div class="crs-cls-top"><div class="crs-cls-name"><span class="cka-name">' + esc(k.name) + '</span><span class="cka-sub">' + esc(k.code) + '</span></div>'
                + '<span class="cka-badge cka-badge-' + badge[1] + '">' + badge[0] + '</span>'
                + '<span class="crs-cls-count' + (full ? ' cka-full' : '') + '"><b>' + active + (k.quota > 0 ? ' / ' + k.quota : '') + '</b> peserta' + (full ? ' · penuh' : '') + '</span></div>'
                + (classOverdue(k) ? '<div class="cka-warn">Lewat perkiraan selesai, belum ditutup</div>' : '')
                + '<div class="crs-cls-bottom">'
                + '<select class="form-input" data-f="cls-tentor" aria-label="Tentor angkatan"' + (done ? ' disabled' : '') + '>' + tentorOptions(k.instructorId) + '</select>'
                + '<span class="cka-sub">' + dates + '<br>' + (sessions ? sessions + ' sesi terjadwal' : 'jadwal belum dibuat') + '</span>'
                + '<span class="cka-actions">' + action
                + '<button type="button" class="btn btn-ghost" data-act="cls-edit"><i class="bi bi-' + (done ? 'eye' : 'pencil') + '"></i> ' + (done ? 'Lihat' : 'Ubah') + '</button></span>'
                + '</div></div>';
        });
        return html + '</div>';
    }

    function detailHtml(c) {
        var primary = c.status === 'published'
            ? '<button type="button" class="btn btn-primary" data-act="structure" title="Struktur materi dan angkatan"><i class="bi bi-diagram-3"></i> Struktur materi</button>'
            : c.status === 'draft'
                ? '<button type="button" class="btn btn-primary" data-act="publish" title="Susun modul dan materi, lalu publikasikan"><i class="bi bi-send-check"></i> Publikasi</button>'
                : '<button type="button" class="btn btn-primary" data-act="draft"><i class="bi bi-arrow-counterclockwise"></i> Aktifkan</button>';
        var foot = '<button type="button" class="btn btn-ghost" data-act="edit"><i class="bi bi-pencil"></i> Ubah kursus</button>'
            + '<a class="btn btn-ghost" href="' + ELIPS.basePathPrefix() + 'course-detail?id=' + c.id + '"><i class="bi bi-eye"></i> Lihat halaman kursus</a>'
            + (c.status === 'published' ? '<button type="button" class="btn btn-ghost" data-act="draft"><i class="bi bi-eye-slash"></i> Kembalikan ke Draft</button>' : '')
            + '<span class="crs-d-spacer"></span>'
            + (c.status !== 'archived' ? '<button type="button" class="btn btn-ghost" data-act="archive"><i class="bi bi-archive"></i> Arsipkan</button>' : '')
            + (!c.classes && !c.enrollments && c.status !== 'published' ? '<button type="button" class="btn btn-ghost us-act-danger" data-act="delete" title="Hapus (hanya kursus yang belum pernah dipakai)"><i class="bi bi-trash"></i> Hapus</button>' : '');
        var flags = flagsFor(c).map(function (f) { return '<span class="crs-flag is-' + f[1] + '">' + esc(f[0]) + '</span>'; }).join('');
        return '<div class="crs-d" data-id="' + c.id + '">'
            + '<div class="crs-d-head">' + thumbHtml(c, 'lg')
            + '<div class="crs-d-titles"><h3 class="crs-d-title">' + esc(c.title) + '</h3>'
            + '<p class="crs-d-sub">' + esc(c.category || 'Tanpa kategori') + (c.location ? ' · ' + esc(c.location) : '') + '</p></div>'
            + '<span class="crs-pill crs-pill-' + esc(c.status) + '">' + (LABEL[c.status] || esc(c.status)) + '</span>' + primary + '</div>'
            + (flags ? '<div class="crs-d-flags">' + flags + '</div>' : '')
            + '<div class="crs-kvs">' + kv('Harga', priceHtml(c))
            + kv('Tentor', c.instructorName ? esc(c.instructorName) : '<span class="crs-meta">Belum ditugaskan</span>')
            + kv('Isi', (c.modules || 0) + ' modul · ' + (c.lessons || 0) + ' materi')
            + kv('Pertemuan', c.meetings ? esc(c.meetings) : '<span class="crs-meta">-</span>') + '</div>'
            + (c.description ? '<p class="crs-d-desc">' + esc(c.description) + '</p>' : '')
            + classCards(c)
            + '<div class="crs-d-foot">' + foot + '</div></div>';
    }

    function renderSplit(rows, courses) {
        var list = $('crsList');
        var detail = $('crsDetail');
        var keep = list.scrollTop;
        $('crsMore').hidden = true;
        if (!rows.length) {
            list.innerHTML = '<div class="crs-empty-note">' + (courses.length ? 'Tidak ada kursus yang cocok.' : 'Belum ada kursus. Klik "Tambah Kursus" untuk memulai.') + '</div>';
            detail.innerHTML = '<div class="crs-empty-note">Pilih kursus di daftar untuk melihat rinciannya.</div>';
            return;
        }
        if (!rows.some(function (c) { return Number(c.id) === Number(selectedId); })) selectedId = rows[0].id;
        list.innerHTML = rows.map(listItem).join('');
        list.scrollTop = keep;
        var current = ELIPS.getCourseById(Number(selectedId));
        var scroll = detail.scrollTop;
        detail.innerHTML = current ? detailHtml(current) : '';
        detail.scrollTop = scroll;
    }

    function selectCourse(id, scrollToDetail) {
        selectedId = id;
        var c = ELIPS.getCourseById(Number(id));
        document.querySelectorAll('#crsList .crs-item').forEach(function (b) {
            var on = Number(b.getAttribute('data-pick')) === Number(id);
            b.classList.toggle('is-active', on);
            if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
        $('crsDetail').innerHTML = c ? detailHtml(c) : '';
        if (scrollToDetail && window.innerWidth <= 960) $('crsDetail').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function onListClick(event) {
        var item = event.target.closest('[data-pick]');
        if (item) selectCourse(Number(item.getAttribute('data-pick')), true);
    }

    function onListKey(event) {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        var items = Array.prototype.slice.call(document.querySelectorAll('#crsList .crs-item'));
        var at = items.indexOf(document.activeElement);
        if (at === -1) return;
        var next = items[at + (event.key === 'ArrowDown' ? 1 : -1)];
        if (!next) return;
        event.preventDefault();
        next.focus();
        selectCourse(Number(next.getAttribute('data-pick')), false);
    }

    function onDetailAction(event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        var root = button.closest('.crs-d');
        var course = root && ELIPS.getCourseById(Number(root.getAttribute('data-id')));
        if (!course) return;
        var act = button.getAttribute('data-act');
        var cls = button.closest('[data-class]');
        var classId = cls ? Number(cls.getAttribute('data-class')) : 0;
        if (act === 'cls-new') window.location.href = ELIPS.basePathPrefix() + publishPagePath() + '?id=' + course.id + '&new=1';
        else if (act === 'cls-edit') openClassModal(classId);
        else if (act === 'cls-close') closeClass(classId);
        else if (act === 'cls-reopen') reopenClass(classId);
        else courseAction(course, act);
    }

    // ---------- Angkatan di bawah kursus ----------

    function isOpen(course) {
        return expanded[course.id] === undefined ? course.status === 'published' : !!expanded[course.id];
    }

    function fmtDate(v) {
        var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || ''));
        if (!m) return '-';
        var mon = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(m[2]) - 1];
        return Number(m[3]) + ' ' + mon + ' ' + m[1];
    }

    function sessionCount(classId) {
        var list = ELIPS.getClassSessions ? ELIPS.getClassSessions() : [];
        return list.filter(function (s) { return Number(s.classId) === Number(classId) && s.status !== 'rescheduled'; }).length;
    }

    function tentorOptions(selectedId) {
        var opts = ['<option value="">-- Belum ada --</option>'];
        ELIPS.getUsersByRole('instruktur').filter(function (u) { return u.status === 'aktif' || u.id === selectedId; })
            .forEach(function (u) {
                opts.push('<option value="' + u.id + '"' + (u.id === selectedId ? ' selected' : '') + '>' + esc(u.name) + '</option>');
            });
        return opts.join('');
    }

    function classRows(course) {
        var classes = ELIPS.getClassesByCourse(course.id).slice().sort(function (a, b) {
            return String(b.periodStart || '').localeCompare(String(a.periodStart || '')) || b.id - a.id;
        });
        var canAdd = course.status === 'published';
        var html = '<tr class="cka-row" data-course="' + course.id + '"><td colspan="6"><div class="cka-wrap">'
            + '<div class="cka-head"><strong>Angkatan ' + esc(course.title) + '</strong>'
            + (canAdd
                ? '<button type="button" class="btn btn-primary" data-act="cls-new"><i class="bi bi-plus-circle"></i> Angkatan baru</button>'
                : '<span class="crs-meta">Publikasikan kursus untuk membuat angkatan.</span>')
            + '</div>';
        if (!classes.length) {
            return html + '<div class="cka-empty">Belum ada angkatan.</div></div></td></tr>';
        }
        html += '<div class="cka-list">';
        var today = new Date().toISOString().slice(0, 10);
        classes.forEach(function (k) {
            var badge = CLASS_BADGE[k.status] || [k.status, 'gray'];
            var done = k.status === 'completed' || k.status === 'archived' || k.status === 'cancelled';
            var active = k.activeEnrollmentCount || 0;
            var full = k.quota > 0 && active >= k.quota;
            var sessions = sessionCount(k.id);
            var overdue = k.status === 'ongoing' && k.periodEnd && k.periodEnd < today;
            var dates = k.status === 'completed' && k.completedAt
                ? 'Mulai ' + fmtDate(k.periodStart) + ' · ditutup ' + fmtDate(k.completedAt)
                : 'Mulai ' + fmtDate(k.periodStart) + (k.periodEnd ? ' · perkiraan selesai ' + fmtDate(k.periodEnd) : '');
            var action = '';
            if (k.status === 'ongoing') {
                action = '<button type="button" class="btn btn-primary" data-act="cls-close" title="Tutup pembelajaran angkatan ini"><i class="bi bi-flag"></i> Tutup pembelajaran</button>';
            } else if (k.status === 'completed') {
                action = '<button type="button" class="btn btn-ghost" data-act="cls-reopen" title="Buka kembali angkatan ini"><i class="bi bi-arrow-counterclockwise"></i> Buka kembali</button>';
            }
            html += '<div class="cka-item" data-class="' + k.id + '">'
                + '<div><div class="cka-name">' + esc(k.name) + '</div><div class="cka-sub">' + esc(k.code) + '</div></div>'
                + '<select class="form-input" data-f="cls-tentor" aria-label="Tentor"' + (done ? ' disabled' : '') + '>' + tentorOptions(k.instructorId) + '</select>'
                + '<div><span class="cka-badge cka-badge-' + badge[1] + '">' + badge[0] + '</span>'
                + (overdue ? '<div class="cka-warn">Lewat perkiraan, belum ditutup</div>' : '') + '</div>'
                + '<div><div class="cka-name' + (full ? ' cka-full' : '') + '">' + active + (k.quota > 0 ? ' / ' + k.quota : '') + '</div><div class="cka-sub">peserta' + (full ? ' · penuh' : '') + '</div></div>'
                + '<div><div class="cka-sub">' + dates + '</div>'
                + '<div class="cka-sub">' + (sessions ? sessions + ' sesi terjadwal' : 'jadwal belum dibuat') + '</div></div>'
                + '<div class="cka-actions">' + action
                + '<button type="button" class="btn btn-ghost" data-act="cls-edit" title="' + (done ? 'Hanya lihat' : 'Ubah angkatan') + '"><i class="bi bi-' + (done ? 'eye' : 'pencil') + '"></i> ' + (done ? 'Lihat' : 'Ubah') + '</button></div>'
                + '</div>';
        });
        return html + '</div></div></td></tr>';
    }

    function showClassError(message) {
        var el = $('clsError');
        el.textContent = message || '';
        el.hidden = !message;
    }

    function openClassModal(classId) {
        var k = ELIPS.getClassById(classId);
        if (!k) return;
        editingClassId = classId;
        showClassError('');
        $('clsModalSub').textContent = k.courseTitle + ' · ' + k.code;
        $('clsName').value = k.name || '';
        $('clsStart').value = k.periodStart || '';
        $('clsEnd').textContent = k.periodEnd ? fmtDate(k.periodEnd) + ' (perkiraan dari jadwal sesi)' : 'Dihitung otomatis dari jadwal sesi';
        var readOnly = k.status === 'completed' || k.status === 'archived' || k.status === 'cancelled';
        ['clsName', 'clsStart', 'clsQuota', 'clsTentor', 'clsLocation', 'clsRoom'].forEach(function (id) { $(id).disabled = readOnly; });
        $('clsSaveBtn').hidden = readOnly;
        $('clsModalTitle').textContent = readOnly ? 'Lihat Angkatan' : 'Ubah Angkatan';
        $('clsQuota').value = k.quota || '';
        $('clsTentor').innerHTML = tentorOptions(k.instructorId);
        fillLocationSelect('clsLocation', k.location || '');
        $('clsRoom').value = k.room || '';
        $('clsModal').hidden = false;
        $('clsName').focus();
    }

    function closeClassModal() {
        $('clsModal').hidden = true;
        editingClassId = null;
    }

    function saveClass() {
        showClassError('');
        var btn = $('clsSaveBtn');
        btn.disabled = true;
        var result = ELIPS.api.call('class.update', {
            id: editingClassId,
            data: {
                name: $('clsName').value.trim(),
                periodStart: $('clsStart').value,
                quota: $('clsQuota').value === '' ? 0 : Number($('clsQuota').value),
                instructorId: parseInt($('clsTentor').value, 10) || 0,
                location: $('clsLocation').value.trim(),
                room: $('clsRoom').value.trim()
            }
        });
        btn.disabled = false;
        if (!result.ok) { showClassError(result.message); return; }
        closeClassModal();
        ELIPS.toast(result.message || 'Angkatan diperbarui.');
        render();
    }

    function closeClass(classId) {
        var k = ELIPS.getClassById(classId);
        if (!k || !confirm('Tutup pembelajaran angkatan "' + k.name + '"? Status berubah menjadi Selesai dan tentor hanya dapat melihat datanya.')) return;
        var result = ELIPS.api.call('class.close', { id: classId });
        if (!result.ok && result.data && result.data.needsConfirm) {
            if (!confirm('Masih ada yang belum selesai:\n- ' + result.data.warnings.join('\n- ') + '\n\nTetap tutup pembelajaran?')) return;
            result = ELIPS.api.call('class.close', { id: classId, confirm: true });
        }
        ELIPS.toast(result.message || (result.ok ? 'Pembelajaran ditutup.' : 'Gagal menutup.'));
        render();
    }

    function reopenClass(classId) {
        var k = ELIPS.getClassById(classId);
        if (!k) return;
        var reason = prompt('Alasan membuka kembali angkatan "' + k.name + '":');
        if (reason === null) return;
        var result = ELIPS.api.call('class.reopen', { id: classId, reason: reason });
        ELIPS.toast(result.message || (result.ok ? 'Angkatan dibuka kembali.' : 'Gagal membuka kembali.'));
        render();
    }

    function onClassChange(event) {
        var field = event.target.getAttribute('data-f');
        if (field !== 'cls-tentor') return;
        var item = event.target.closest('[data-class]');
        var classId = Number(item.getAttribute('data-class'));
        var result = ELIPS.api.call('class.update', { id: classId, data: { instructorId: parseInt(event.target.value, 10) || 0 } });
        ELIPS.toast(result.message || (result.ok ? 'Tersimpan.' : 'Gagal menyimpan.'));
        render();   // kembalikan tampilan ke data server bila ditolak
    }

    // ---------- Modal ----------

    function showError(message) {
        var el = $('courseError');
        el.textContent = message || '';
        el.hidden = !message;
    }

    function setPreview(url) {
        var box = $('courseImagePreview');
        box.style.backgroundImage = url ? 'url("' + url + '")' : '';
        box.classList.toggle('has-image', !!url);
        $('courseImageRemove').hidden = !url;
    }

    function openModal(courseId) {
        editingId = courseId || null;
        pendingImage = null;
        removeImage = false;
        showError('');
        $('courseImageFile').value = '';

        $('courseCategoryList').innerHTML = (ELIPS.getCategories ? ELIPS.getCategories() : [])
            .map(function (c) { return '<option value="' + esc(c.name) + '"></option>'; }).join('');

        var c = editingId ? ELIPS.getCourseById(editingId) : null;
        $('courseModalTitle').textContent = c ? 'Ubah Kursus' : 'Tambah Kursus Baru';
        $('courseTitle').value = c ? c.title || '' : '';
        $('courseCategory').value = c ? c.category || '' : '';
        $('courseDesc').value = c ? c.description || '' : '';
        $('coursePrice').value = c && Number(c.price) > 0 ? Math.round(c.price) : '';
        $('courseDiscount').value = c && Number(c.discountPrice) > 0 ? Math.round(c.discountPrice) : '';
        $('courseMeetings').value = c && c.meetings ? c.meetings : '';
        fillLocationSelect('courseLocation', c ? c.location || '' : '');
        setPreview(c && c.image ? imageUrl(c.image) : '');
        $('courseModal').hidden = false;
        $('courseTitle').focus();
    }

    function closeModal() {
        $('courseModal').hidden = true;
        editingId = null;
    }

    function resizeImage(file, cb) {
        if (file.type.indexOf('image/') !== 0) { cb(null, 'Pilih berkas gambar.'); return; }
        var img = new Image();
        var url = URL.createObjectURL(file);
        img.onload = function () {
            var scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.width, img.height));
            var canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            var ctx = canvas.getContext('2d');
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            cb(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = function () { URL.revokeObjectURL(url); cb(null, 'Gambar tidak dapat dibaca.'); };
        img.src = url;
    }

    function onPickImage() {
        var file = $('courseImageFile').files[0];
        if (!file) return;
        resizeImage(file, function (data, problem) {
            if (!data) { showError(problem); return; }
            showError('');
            pendingImage = data;
            removeImage = false;
            setPreview(data);
        });
    }

    function save() {
        showError('');
        var payload = {
            title: $('courseTitle').value.trim(),
            category: $('courseCategory').value.trim(),
            description: $('courseDesc').value.trim(),
            price: $('coursePrice').value === '' ? 0 : Number($('coursePrice').value),
            discountPrice: $('courseDiscount').value === '' ? 0 : Number($('courseDiscount').value),
            meetings: $('courseMeetings').value === '' ? 0 : Number($('courseMeetings').value),
            location: $('courseLocation').value.trim()
        };

        var button = $('courseSaveBtn');
        button.disabled = true;
        var result = editingId
            ? ELIPS.updateCourse(editingId, payload)
            : ELIPS.createCourse(payload);
        if (!result.ok) {
            button.disabled = false;
            showError(result.message);
            return;
        }
        var courseId = editingId || (result.data && result.data.id);

        var imageResult = null;
        if (courseId && pendingImage) {
            imageResult = ELIPS.api.call('course.image', { id: courseId, dataUrl: pendingImage });
        } else if (courseId && removeImage) {
            imageResult = ELIPS.api.call('course.image', { id: courseId, remove: true });
        }
        button.disabled = false;

        closeModal();
        render();
        ELIPS.toast(imageResult && !imageResult.ok
            ? 'Kursus tersimpan, tetapi gambar gagal: ' + imageResult.message
            : result.message);
    }

    // ---------- Aksi baris ----------

    function publishPagePath() {
        return window.location.pathname.indexOf('/employee/operasional/') !== -1
            ? 'employee/operasional/kursus-publikasi'
            : 'admin/course-publish';
    }

    function runStatus(course, status, question) {
        if (!confirm(question)) return;
        var result = ELIPS.api.call('course.status', { id: course.id, status: status });
        ELIPS.toast(result.message);
        render();
    }

    function courseAction(course, act) {
        switch (act) {
            case 'edit': openModal(course.id); break;
            case 'publish':
            case 'structure':
                // Publikasi dilakukan di halaman publikasi: admin menyusun modul &
                // judul materi (isinya diisi tentor), lalu mempublikasikan kursus.
                window.location.href = ELIPS.basePathPrefix() + publishPagePath() + '?id=' + course.id;
                break;
            case 'draft':
                runStatus(course, 'draft', course.status === 'archived'
                    ? 'Aktifkan kembali kursus "' + course.title + '" sebagai Draft?'
                    : 'Kembalikan kursus "' + course.title + '" ke Draft? Kursus tidak tampil lagi di pendaftaran publik.');
                break;
            case 'archive':
                runStatus(course, 'archived', 'Arsipkan kursus "' + course.title + '"? Kursus hilang dari pendaftaran publik, data siswa dan tagihan tetap aman.');
                break;
            case 'delete':
                if (!confirm('Hapus permanen kursus "' + course.title + '"? Modul dan materi di dalamnya ikut terhapus.')) return;
                ELIPS.toast(ELIPS.deleteCourse(course.id).message);
                render();
                break;
        }
    }

    function onRowAction(event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        var row = button.closest('tr');
        var act = button.getAttribute('data-act');

        if (row.classList.contains('cka-row')) {
            var parent = ELIPS.getCourseById(Number(row.getAttribute('data-course')));
            if (act === 'cls-new' && parent) {
                window.location.href = ELIPS.basePathPrefix() + publishPagePath() + '?id=' + parent.id + '&new=1';
            } else if (act === 'cls-edit') {
                openClassModal(Number(button.closest('.cka-item').getAttribute('data-class')));
            } else if (act === 'cls-close') {
                closeClass(Number(button.closest('.cka-item').getAttribute('data-class')));
            } else if (act === 'cls-reopen') {
                reopenClass(Number(button.closest('.cka-item').getAttribute('data-class')));
            }
            return;
        }

        var course = ELIPS.getCourseById(Number(row.getAttribute('data-id')));
        if (!course) return;

        if (act === 'toggle-cls') {
            expanded[course.id] = !isOpen(course);
            render();
            return;
        }
        courseAction(course, act);
    }

    function guard() {
        var user = ELIPS.employee && ELIPS.employee.guardEmployee
            ? ELIPS.employee.guardEmployee(['operasional'])
            : ELIPS.requireRole('admin');
        if (user && user.role === 'karyawan' && ELIPS.employee.initEmployeeShell) {
            ELIPS.employee.initEmployeeShell(user, { toggleId: 'opsSidebarToggle', backdropId: 'opsSidebarBackdrop' });
        }
        return user;
    }

    document.addEventListener('DOMContentLoaded', function () {
        if (!guard()) return;

        $('courseAddBtn').addEventListener('click', function () { openModal(); });
        $('courseModalClose').addEventListener('click', closeModal);
        $('courseCancelBtn').addEventListener('click', closeModal);
        $('courseSaveBtn').addEventListener('click', save);
        $('courseImageFile').addEventListener('change', onPickImage);
        $('courseImageRemove').addEventListener('click', function () {
            pendingImage = null;
            removeImage = true;
            $('courseImageFile').value = '';
            setPreview('');
        });
        $('courseModal').addEventListener('click', function (e) { if (e.target === this) closeModal(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('courseModal').hidden) closeModal(); });
        $('clsModalClose').addEventListener('click', closeClassModal);
        $('clsCancelBtn').addEventListener('click', closeClassModal);
        $('clsSaveBtn').addEventListener('click', saveClass);
        $('clsModal').addEventListener('click', function (e) { if (e.target === this) closeClassModal(); });
        $('searchCourse').addEventListener('input', function () { resetCoursePage(); render(); });
        glass = !!$('crsQueue');
        if (glass) {
            $('crsList').addEventListener('click', onListClick);
            $('crsList').addEventListener('keydown', onListKey);
            $('crsDetail').addEventListener('click', onDetailAction);
            $('crsDetail').addEventListener('change', onClassChange);
        } else {
            $('coursesTableBody').addEventListener('click', onRowAction);
            $('coursesTableBody').addEventListener('change', onClassChange);
        }
        $('crsTabs').addEventListener('click', function (e) {
            var tab = e.target.closest('.crs-tab');
            if (!tab) return;
            filter = tab.getAttribute('data-filter');
            attn = '';
            resetCoursePage();
            syncTabs();
            render();
        });
        if (glass) {
            $('crsStats').addEventListener('click', function (e) {
                var card = e.target.closest('.us-stat');
                if (!card) return;
                filter = card.getAttribute('data-filter');
                attn = '';
                resetCoursePage();
                syncTabs();
                render();
            });
            $('filterCourseCategory').addEventListener('change', function () { category = this.value; resetCoursePage(); render(); });
            $('sortCourse').addEventListener('change', function () { sortBy = this.value; resetCoursePage(); render(); });
            $('crsExportBtn').addEventListener('click', exportCsv);
            $('crsAttnClear').addEventListener('click', function () { attn = ''; resetCoursePage(); render(); });
        }
        render();
    });
})(window.ELIPS);