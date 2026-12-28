// Direktori: assets/js/pages/instructor/angkatan-detail.js
// ELIPS LMS - detail angkatan tentor (instructor/angkatan-detail.php), tema glass.
// Data dari tp.class.detail.
document.addEventListener('DOMContentLoaded', function () {
    if (!TP.init()) return;

    const classId = TP.id('id');
    const $ = function (id) { return document.getElementById(id); };
    const esc = TP.esc;
    const TABS = ['sesi', 'siswa', 'tugas', 'nilai'];
    const PAGES = { sesi: 'sessions', siswa: 'students', tugas: 'tasks', nilai: 'grades' };
    const PAGERS = { sesi: 'tpPagerSesi', siswa: 'tpPagerSiswa', tugas: 'tpPagerTugas', nilai: 'tpPagerNilai' };
    let data = null;
    let pageState = { sessions: 1, students: 1, tasks: 1, grades: 1 };

    function note(text, tone) {
        const cls = tone ? ' tg-note--' + tone : '';
        return '<div class="tg-note' + cls + '" role="status"><i class="bi ' + (tone === 'teal' ? 'bi-award' : 'bi-lock') + '"></i><span>' + text + '</span></div>';
    }
    function alertBox(message) {
        return '<div class="tg-note" role="alert"><i class="bi bi-exclamation-triangle"></i><span>' + esc(message) + '</span></div>';
    }
    function empty(icon, title, text) {
        return '<div class="tg-empty"><i class="bi ' + icon + '"></i><strong>' + esc(title) + '</strong>' + esc(text) + '</div>';
    }
    function badge(text, tone) {
        return '<span class="badge badge-' + tone + '">' + esc(text) + '</span>';
    }
    function classBadge(c) {
        const map = { ongoing: ['Berjalan', 'success'], ready: ['Siap mulai', 'primary'], open: ['Pendaftaran', 'warning'], completed: ['Selesai', 'muted'] };
        const m = map[c.status] || [c.status, 'muted'];
        return badge(m[0], m[1]);
    }
    function wrap(inner) { return '<div class="tg-tablewrap">' + inner + '</div>'; }

    if (!classId) {
        $('tpName').textContent = 'Angkatan tidak ditemukan';
        $('tpError').innerHTML = alertBox('Pilih angkatan dari halaman Angkatan saya.');
        return;
    }

    function load(extra) {
        const p = {
            classId: classId,
            sessionsPage: pageState.sessions,
            studentsPage: pageState.students,
            tasksPage: pageState.tasks,
            gradesPage: pageState.grades
        };
        if (extra) Object.keys(extra).forEach(function (k) { p[k] = extra[k]; });
        TP.data('tp.class.detail', p).then(function (res) {
            data = res.data;
            const pg = data.pagination || {};
            Object.keys(pageState).forEach(function (k) {
                if (pg[k] && pg[k].page) pageState[k] = pg[k].page;
            });
            render();
            const hash = (window.location.hash || '').replace('#', '');
            if (TABS.indexOf(hash) >= 0) showTab(hash);
        }).catch(function (err) {
            $('tpName').textContent = 'Angkatan tidak dapat dibuka';
            $('tpError').innerHTML = alertBox(err.message);
        });
    }
    function renderPager(tab, key) {
        if (!window.ELIPS || !ELIPS.pagination) return '';
        const pg = (data.pagination && data.pagination[key]) || { page: 1, pageSize: 20, total: 0 };
        const id = PAGERS[tab];
        setTimeout(function () {
            ELIPS.pagination.render(id, pg, function (next) {
                pageState[key] = next;
                const extra = {};
                extra[key + 'Page'] = next;
                load(extra);
            });
        }, 0);
        return '<div id="' + id + '" class="lm-pager"></div>';
    }
    load();

    $('tpTabs').addEventListener('click', function (event) {
        const btn = event.target.closest('[data-t]');
        if (btn) showTab(btn.getAttribute('data-t'));
    });

    function showTab(name) {
        $('tpTabs').querySelectorAll('.us-tab').forEach(function (b) {
            const on = b.getAttribute('data-t') === name;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
            b.setAttribute('tabindex', on ? '0' : '-1');
        });
        TABS.forEach(function (key) { $('panel-' + key).hidden = key !== name; });
        if (history.replaceState) history.replaceState(null, '', '#' + name);
    }

    function render() {
        const c = data.class;
        document.title = c.name + ' - ELIPS LMS';
        $('tpName').textContent = c.name;
        $('tpBadge').innerHTML = classBadge(c);
        $('tpSub').textContent = c.courseTitle + ' · ' + TP.period(c.periodStart, c.periodEnd) + (c.location ? ' · ' + c.location : '');

        const acts = [];
        if (c.group !== 'pendaftaran') acts.push('<a class="btn btn-ghost" href="penilaian-angkatan?id=' + encodeURIComponent(c.id) + '"><i class="bi bi-clipboard-check"></i> Penilaian</a>');
        acts.push('<a class="btn btn-primary" href="kurikulum-draf?course=' + encodeURIComponent(c.courseId) + '&version=' + encodeURIComponent(c.versionId) + '"><i class="bi bi-pencil-square"></i> Isi kurikulum</a>');
        $('tpHeadActions').innerHTML = acts.join('');

        const banner = data.sessionBanner || { range: '', editable: 0 };
        $('tpBanner').innerHTML = banner.range
            ? note(esc(banner.range) + ' sudah dikonfirmasi admin dan terkunci. ' + (banner.editable ? 'Isi sesi lainnya masih bisa Anda edit.' : 'Semua sesi sudah terkunci.'), 'amber')
            : '';

        const counts = data.counts || {};
        $('nSiswa').textContent = String(counts.students !== undefined ? counts.students : data.students.length);
        $('nTugas').textContent = String(counts.tasks !== undefined ? counts.tasks : data.tasks.length);

        renderSessions();
        renderStudents();
        renderTasks();
        renderGrades();
        renderSummary();
    }

    function renderSessions() {
        const c = data.class;
        if (!data.sessions.length) {
            $('panel-sesi').innerHTML = empty('bi-journal', 'Kurikulum belum memiliki sesi', 'Admin perlu menambahkan modul dan sesi lebih dulu.') + renderPager('sesi', 'sessions');
            return;
        }
        $('panel-sesi').innerHTML = wrap('<table class="dashboard-table"><thead><tr>' +
            '<th>No</th><th>Sesi</th><th>Jadwal</th><th>JP</th><th>Isi</th><th>Status</th><th></th></tr></thead><tbody>' +
            data.sessions.map(function (s) {
                const link = 'kurikulum-draf?course=' + encodeURIComponent(c.courseId) + '&version=' + encodeURIComponent(c.versionId) + '&lesson=' + encodeURIComponent(s.lessonId);
                return '<tr><td>' + esc(s.number) + '</td>' +
                    '<td><div class="table-course-title">' + esc(s.title) + '</div><div class="table-course-meta">' + esc(s.moduleTitle) + '</div></td>' +
                    '<td>' + (s.date ? esc(TP.date(s.date)) + (s.start ? ' · ' + esc(s.start) : '') : '<span class="tg-dim">Belum dijadwalkan</span>') + '</td>' +
                    '<td>' + (s.durationJp === null ? '-' : esc(TP.num(s.durationJp))) + '</td>' +
                    '<td class="tg-dim">' + esc(s.materials) + ' materi · ' + esc(s.tasks) + ' tugas</td>' +
                    '<td>' + (s.locked ? badge('Terkonfirmasi', 'muted') : badge('Dapat diedit', 'success')) + '</td>' +
                    '<td><a class="btn btn-ghost tg-btn-sm" href="' + link + '">' + (s.locked ? '<i class="bi bi-lock"></i> Lihat' : 'Edit isi') + '</a></td></tr>';
            }).join('') + '</tbody></table>') + renderPager('sesi', 'sessions');
    }

    function person(s) {
        return '<div class="table-course"><div class="dashboard-avatar tg-avatar-sm">' + esc(TP.initials(s.name)) + '</div>' +
            '<div class="table-course-info"><div class="table-course-title">' + esc(s.name) + '</div>' +
            '<div class="table-course-meta">' + esc(s.email) + '</div></div></div>';
    }

    function renderStudents() {
        if (!data.students.length) {
            $('panel-siswa').innerHTML = empty('bi-people', 'Belum ada siswa', 'Siswa yang mendaftar dan diaktifkan akan muncul di sini.') + renderPager('siswa', 'students');
            return;
        }
        $('panel-siswa').innerHTML = wrap('<table class="dashboard-table"><thead><tr>' +
            '<th>Siswa</th><th>Status</th><th>Tugas terkumpul</th></tr></thead><tbody>' +
            data.students.map(function (s) {
                const st = s.status === 'active' ? badge('Aktif', 'success') : s.status === 'completed' ? badge('Selesai', 'muted') : badge('Menunggu', 'warning');
                return '<tr><td>' + person(s) + '</td><td>' + st + '</td><td>' + esc(s.submitted) + '</td></tr>';
            }).join('') + '</tbody></table>') + renderPager('siswa', 'students');
    }

    function renderTasks() {
        if (!data.tasks.length) {
            $('panel-tugas').innerHTML = empty('bi-card-checklist', 'Belum ada tugas', 'Tambahkan penugasan pada sesi di halaman Kurikulum.') + renderPager('tugas', 'tasks');
            return;
        }
        $('panel-tugas').innerHTML = wrap('<table class="dashboard-table"><thead><tr>' +
            '<th>Tugas</th><th>Tenggat</th><th>Terkumpul</th><th>Perlu dinilai</th><th></th></tr></thead><tbody>' +
            data.tasks.map(function (t) {
                return '<tr><td><div class="table-course-title">' + esc(t.title) + '</div>' + (t.sessionNumber ? '<div class="table-course-meta">Sesi ' + esc(t.sessionNumber) + '</div>' : '') + '</td>' +
                    '<td>' + esc(TP.date(t.dueAt)) + '</td><td>' + esc(t.total) + '</td>' +
                    '<td>' + (t.pending ? badge(String(t.pending), 'warning') : '0') + '</td>' +
                    '<td><a class="btn btn-ghost tg-btn-sm" href="penilaian-tugas?assignment=' + encodeURIComponent(t.id) + '">Nilai <i class="bi bi-arrow-right"></i></a></td></tr>';
            }).join('') + '</tbody></table>') + renderPager('tugas', 'tasks');
    }

    function renderGrades() {
        const c = data.class;
        let html = '';
        if (c.finalState === 'open') {
            html += '<div class="tg-sec-note">' + note('Semua sesi sudah dikonfirmasi. <a class="tg-link" href="penilaian-akhir?id=' + encodeURIComponent(c.id) + '">Isi penilaian akhir</a>', 'teal') + '</div>';
        } else if (c.finalState === 'sent') {
            html += '<div class="tg-sec-note">' + note('Nilai akhir sudah dikirim ke operasional.', 'teal') + '</div>';
        }
        if (!data.grades || !data.grades.length) {
            $('panel-nilai').innerHTML = html + empty('bi-bar-chart', 'Belum ada nilai', 'Nilai muncul setelah siswa mengumpulkan tugas.') + renderPager('nilai', 'grades');
            return;
        }
        $('panel-nilai').innerHTML = html + wrap('<table class="dashboard-table"><thead><tr>' +
            '<th>Siswa</th><th>Tugas terkumpul</th><th>Perlu dinilai</th><th>Rata-rata tugas</th></tr></thead><tbody>' +
            (data.grades || []).map(function (s) {
                return '<tr><td class="table-course-title">' + esc(s.name) + '</td><td>' + esc(s.submitted) + '</td>' +
                    '<td>' + esc(s.pending) + '</td><td>' + (s.average === null ? '-' : esc(TP.num(s.average, 1))) + '</td></tr>';
            }).join('') + '</tbody></table>') + renderPager('nilai', 'grades');
    }

    function renderSummary() {
        const c = data.class;
        const pct = c.sessionsTotal > 0 ? Math.max(0, Math.min(100, Math.round(c.sessionsConfirmed / c.sessionsTotal * 100))) : 0;
        $('tpSummary').innerHTML = '<dl class="tg-kv">' +
            '<div><dt>Siswa</dt><dd>' + esc(c.students) + (c.quota ? ' / ' + esc(c.quota) : '') + '</dd></div>' +
            '<div><dt>Sesi terkonfirmasi</dt><dd>' + esc(c.sessionsConfirmed) + ' dari ' + esc(c.sessionsTotal) + '</dd></div>' +
            '</dl>' +
            '<div class="tg-bar tg-bar--on tg-bar-sum" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Sesi terkonfirmasi"><span style="width:' + pct + '%"></span></div>' +
            '<dl class="tg-kv">' +
            '<div><dt>Tugas perlu dinilai</dt><dd>' + esc(c.pending) + '</dd></div>' +
            '<div><dt>Rata-rata tugas</dt><dd>' + (c.average === null ? '-' : esc(TP.num(c.average, 1))) + '</dd></div>' +
            '</dl>';
    }
});