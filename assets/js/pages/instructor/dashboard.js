// Direktori: assets/js/pages/instructor/dashboard.js
// ELIPS LMS - dashboard tentor (instructor/dashboard.php), tema glass.
// Data tetap dari tp.dashboard; hanya tampilannya yang berganti.
document.addEventListener('DOMContentLoaded', function () {
    const user = TP.init();
    if (!user) return;

    const $ = function (id) { return document.getElementById(id); };
    const esc = TP.esc;

    let page = 1;
    let dashPagination = { page: 1, pageSize: 20, total: 0 };

    function load() {
        TP.data('tp.dashboard', { page: page, pageSize: 20 }).then(function (res) {
            if (res.data.pagination && res.data.pagination.page) page = res.data.pagination.page;
            render(res.data);
        }).catch(function (err) {
            $('tpGreeting').textContent = 'Ringkasan belum dapat dimuat.';
            $('tpStats').innerHTML = '';
            $('tpError').innerHTML = '<div class="tg-note" role="alert"><i class="bi bi-exclamation-triangle"></i><span>' + esc(err.message) + '</span></div>';
        });
    }
    load();
    // ---------- Komponen kecil ----------

    function badge(text, kind) {
        return '<span class="badge badge-' + kind + '">' + esc(text) + '</span>';
    }

    function classBadge(c) {
        if (c.status === 'ongoing') return badge('Berjalan', 'success');
        if (c.status === 'ready') return badge('Siap mulai', 'primary');
        if (c.status === 'open') return badge('Pendaftaran', 'warning');
        if (c.status === 'completed') return badge('Selesai', 'muted');
        return badge(c.status, 'muted');
    }

    function empty(icon, title, text) {
        return '<div class="tg-empty"><i class="bi ' + esc(icon) + '"></i><strong>' + esc(title) + '</strong>' +
            (text ? '<span>' + esc(text) + '</span>' : '') + '</div>';
    }

    // ---------- Render ----------

    function render(d) {
        dashPagination = d.pagination || { page: page, pageSize: 20, total: d.classes ? d.classes.length : 0 };
        const first = String(d.name || '').split(',')[0];
        $('tpGreeting').textContent = 'Halo, ' + first + '. ' + TP.date(d.today) + '.';

        const stats = [
            { icon: 'bi-people', value: d.stats.classes, label: 'Angkatan diampu', hint: 'Berjalan dan pendaftaran' },
            { icon: 'bi-calendar-event', value: d.stats.sessionsToday, label: 'Sesi hari ini', hint: d.stats.sessionsToday ? 'Lihat jadwal di bawah' : 'Tidak ada jadwal' },
            { icon: 'bi-journal-bookmark', value: d.stats.courses, label: 'Kursus diampu', hint: 'Kursus berbeda' },
            { icon: 'bi-clipboard-check', value: d.stats.pending, label: 'Tugas perlu dinilai', hint: d.stats.pending ? 'Menunggu nilai Anda' : 'Semua sudah dinilai', accent: d.stats.pending > 0 }
        ];
        $('tpStats').innerHTML = stats.map(function (s) {
            return '<div class="stat-card' + (s.accent ? ' tg-stat--accent' : '') + '">' +
                '<div class="stat-card-icon"><i class="bi ' + s.icon + '"></i></div>' +
                '<div class="stat-card-info"><div class="stat-card-value">' + esc(s.value) + '</div>' +
                '<div class="stat-card-label">' + esc(s.label) + '</div>' +
                '<div class="tg-hint">' + esc(s.hint) + '</div></div></div>';
        }).join('');

        renderToday(d.todaySessions || []);
        renderClasses(d.classes || []);
        renderTodo(d);
    }

    function renderToday(list) {
        const box = $('tpToday');
        if (!list.length) {
            box.innerHTML = '<div class="tg-card">' + empty('bi-calendar-check', 'Tidak ada sesi hari ini', 'Jadwal pertemuan Anda akan muncul di sini.') + '</div>';
            return;
        }
        box.innerHTML = list.map(function (s) {
            const title = 'Sesi ' + s.number + (s.title && !/^sesi\s*\d+$/i.test(s.title) ? ' · ' + s.title : '');
            return '<div class="tg-card tg-session">' +
                '<div class="tg-time">' + (s.start ? esc(s.start) : '--:--') +
                (s.end ? '<small>s.d. ' + esc(s.end) + '</small>' : '') + '</div>' +
                '<div class="tg-grow"><b class="tg-strong">' + esc(title) + '</b>' +
                '<div class="tg-muted">' + esc(s.className) + '</div></div>' +
                (s.confirmed ? badge('Kelas dikonfirmasi', 'success') : badge('Menunggu konfirmasi', 'warning')) +
                '<a class="btn btn-ghost tg-btn-sm" href="angkatan-detail?id=' + encodeURIComponent(s.classId) + '">Lihat sesi</a></div>';
        }).join('');
    }

    function renderClasses(list) {
        const box = $('tpClasses');
        if (!list.length) {
            box.innerHTML = '<div class="tg-pad">' + empty('bi-people', 'Belum ada angkatan', 'Angkatan yang ditugaskan admin akan muncul di sini.') + '</div>';
            ELIPS.pagination.render('tpClassesPager', dashPagination, function () {});
            return;
        }
        box.innerHTML = '<div class="tg-table-wrap"><table class="dashboard-table"><thead><tr>' +
            '<th>Angkatan</th><th>Status</th><th>Siswa</th><th>Sesi</th><th></th></tr></thead><tbody>' +
            list.map(function (c) {
                const students = c.status === 'open' || c.status === 'ready'
                    ? c.students + ' dari ' + (c.quota || '∞')
                    : String(c.students);
                return '<tr><td><div class="table-course-title">' + esc(c.name) + '</div>' +
                    '<div class="table-course-meta">' + esc(c.courseTitle) + '</div></td>' +
                    '<td>' + classBadge(c) + '</td><td>' + esc(students) + '</td>' +
                    '<td>' + (c.sessionsTotal ? esc(c.sessionsConfirmed + ' dari ' + c.sessionsTotal) : '-') + '</td>' +
                    '<td class="tg-right"><a class="tg-link" href="angkatan-detail?id=' + encodeURIComponent(c.id) + '">Buka <i class="bi bi-arrow-right"></i></a></td></tr>';
            }).join('') + '</tbody></table></div>';
        ELIPS.pagination.render('tpClassesPager', dashPagination, function (next) {
            page = next;
            load();
        });
    }

    function todo(icon, tone, title, text, href) {
        return '<a class="tg-todo" href="' + esc(href) + '">' +
            '<span class="tg-todo-icon tg-tone-' + tone + '"><i class="bi ' + icon + '"></i></span>' +
            '<span class="tg-grow"><b class="tg-strong">' + esc(title) + '</b>' +
            '<span class="tg-muted">' + esc(text) + '</span></span>' +
            '<i class="bi bi-chevron-right tg-chev" aria-hidden="true"></i></a>';
    }

    function renderTodo(d) {
        const items = [];
        if (d.stats.pending > 0) {
            items.push(todo('bi-clipboard-check', 'orange', d.stats.pending + ' tugas perlu dinilai', 'Buka halaman Penilaian', 'penilaian'));
        }
        (d.finalOpen || []).forEach(function (c) {
            items.push(todo('bi-award', 'green', 'Penilaian akhir ' + c.name, 'Semua sesi sudah dikonfirmasi. Isi nilai akhir siswa.', 'penilaian-akhir?id=' + encodeURIComponent(c.id)));
        });
        (d.needsTask || []).forEach(function (n) {
            items.push(todo('bi-journal-plus', 'blue', 'Sesi ' + n.number + ' belum punya penugasan', n.title,
                'kurikulum-draf?course=' + encodeURIComponent(n.courseId) + '&version=' + encodeURIComponent(n.versionId) + '&lesson=' + encodeURIComponent(n.lessonId)));
        });
        (d.classes || []).filter(function (c) { return c.status === 'open' || c.status === 'ready'; }).forEach(function (c) {
            items.push(todo('bi-person-plus', 'red', c.name + ' pendaftaran ' + c.students + (c.quota ? '/' + c.quota : ''), 'Pantau jumlah pendaftar', 'angkatan-detail?id=' + encodeURIComponent(c.id)));
        });
        $('tpTodo').innerHTML = items.length
            ? items.join('')
            : '<div class="tg-card">' + empty('bi-check2-circle', 'Semua beres', 'Tidak ada yang perlu ditindaklanjuti.') + '</div>';
    }
});