// Direktori: assets/js/pages/instructor/angkatan-detail.js
// ELIPS LMS - detail angkatan tentor (instructor/angkatan-detail.php), tema glass.
// Data dari tp.class.detail.
document.addEventListener('DOMContentLoaded', function () {
    if (!TP.init()) return;

    const classId = TP.id('id');
    const $ = function (id) { return document.getElementById(id); };
    const esc = TP.esc;
    const TABS = ['sesi', 'siswa', 'tugas', 'nilai'];
    let data = null;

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

    TP.data('tp.class.detail', { classId: classId }).then(function (res) {
        data = res.data;
        render();
        const hash = (window.location.hash || '').replace('#', '');
        if (TABS.indexOf(hash) >= 0) showTab(hash);
    }).catch(function (err) {
        $('tpName').textContent = 'Angkatan tidak dapat dibuka';
        $('tpError').innerHTML = alertBox(err.message);
    });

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

    function lockedRange(sessions) {
        const nums = sessions.filter(function (s) { return s.locked; }).map(function (s) { return s.number; });
        if (!nums.length) return '';
        return nums.length === 1 ? 'Sesi ' + nums[0] : 'Sesi ' + nums[0] + '–' + nums[nums.length - 1];
    }

    function render() {
        const c = data.class;
        document.title = c.name + ' - ELIPS LMS';
        $('tpName').textContent = c.name;
        $('tpBadge').innerHTML = classBadge(c);
        $('tpSub').textContent = c.courseTitle + ' · ' + TP.period(c.periodStart, c.periodEnd) + (c.location ? ' · ' + c.location : '');

        const acts = [];
        if (c.group !== 'pendaftaran') acts.push('<a class="btn btn-ghost" href="penilaian-angkatan.php?id=' + encodeURIComponent(c.id) + '"><i class="bi bi-clipboard-check"></i> Penilaian</a>');
        acts.push('<a class="btn btn-primary" href="kurikulum-draf.php?course=' + encodeURIComponent(c.courseId) + '&version=' + encodeURIComponent(c.versionId) + '"><i class="bi bi-pencil-square"></i> Isi kurikulum</a>');
        $('tpHeadActions').innerHTML = acts.join('');

        const range = lockedRange(data.sessions);
        const editable = data.sessions.filter(function (s) { return !s.locked; });
        $('tpBanner').innerHTML = range
            ? note(esc(range) + ' sudah dikonfirmasi admin dan terkunci. ' + (editable.length ? 'Isi sesi lainnya masih bisa Anda edit.' : 'Semua sesi sudah terkunci.'), 'amber')
            : '';

        $('nSiswa').textContent = String(data.students.length);
        $('nTugas').textContent = String(data.tasks.length);

        renderSessions();
        renderStudents();
        renderTasks();
        renderGrades();
        renderSummary();
    }

    function renderSessions() {
        const c = data.class;
        if (!data.sessions.length) {
            $('panel-sesi').innerHTML = empty('bi-journal', 'Kurikulum belum memiliki sesi', 'Admin perlu menambahkan modul dan sesi lebih dulu.');
            return;
        }
        $('panel-sesi').innerHTML = wrap('<table class="dashboard-table"><thead><tr>' +
            '<th>No</th><th>Sesi</th><th>Jadwal</th><th>JP</th><th>Isi</th><th>Status</th><th></th></tr></thead><tbody>' +
            data.sessions.map(function (s) {
                const link = 'kurikulum-draf.php?course=' + encodeURIComponent(c.courseId) + '&version=' + encodeURIComponent(c.versionId) + '&lesson=' + encodeURIComponent(s.lessonId);
                return '<tr><td>' + esc(s.number) + '</td>' +
                    '<td><div class="table-course-title">' + esc(s.title) + '</div><div class="table-course-meta">' + esc(s.moduleTitle) + '</div></td>' +
                    '<td>' + (s.date ? esc(TP.date(s.date)) + (s.start ? ' · ' + esc(s.start) : '') : '<span class="tg-dim">Belum dijadwalkan</span>') + '</td>' +
                    '<td>' + (s.durationJp === null ? '-' : esc(TP.num(s.durationJp))) + '</td>' +
                    '<td class="tg-dim">' + esc(s.materials) + ' materi · ' + esc(s.tasks) + ' tugas</td>' +
                    '<td>' + (s.locked ? badge('Terkonfirmasi', 'muted') : badge('Dapat diedit', 'success')) + '</td>' +
                    '<td><a class="btn btn-ghost tg-btn-sm" href="' + link + '">' + (s.locked ? '<i class="bi bi-lock"></i> Lihat' : 'Edit isi') + '</a></td></tr>';
            }).join('') + '</tbody></table>');
    }

    function person(s) {
        return '<div class="table-course"><div class="dashboard-avatar tg-avatar-sm">' + esc(TP.initials(s.name)) + '</div>' +
            '<div class="table-course-info"><div class="table-course-title">' + esc(s.name) + '</div>' +
            '<div class="table-course-meta">' + esc(s.email) + '</div></div></div>';
    }

    function renderStudents() {
        if (!data.students.length) {
            $('panel-siswa').innerHTML = empty('bi-people', 'Belum ada siswa', 'Siswa yang mendaftar dan diaktifkan akan muncul di sini.');
            return;
        }
        $('panel-siswa').innerHTML = wrap('<table class="dashboard-table"><thead><tr>' +
            '<th>Siswa</th><th>Status</th><th>Tugas terkumpul</th></tr></thead><tbody>' +
            data.students.map(function (s) {
                const st = s.status === 'active' ? badge('Aktif', 'success') : s.status === 'completed' ? badge('Selesai', 'muted') : badge('Menunggu', 'warning');
                return '<tr><td>' + person(s) + '</td><td>' + st + '</td><td>' + esc(s.submitted) + '</td></tr>';
            }).join('') + '</tbody></table>');
    }

    function renderTasks() {
        if (!data.tasks.length) {
            $('panel-tugas').innerHTML = empty('bi-card-checklist', 'Belum ada tugas', 'Tambahkan penugasan pada sesi di halaman Kurikulum.');
            return;
        }
        $('panel-tugas').innerHTML = wrap('<table class="dashboard-table"><thead><tr>' +
            '<th>Tugas</th><th>Tenggat</th><th>Terkumpul</th><th>Perlu dinilai</th><th></th></tr></thead><tbody>' +
            data.tasks.map(function (t) {
                return '<tr><td><div class="table-course-title">' + esc(t.title) + '</div>' + (t.sessionNumber ? '<div class="table-course-meta">Sesi ' + esc(t.sessionNumber) + '</div>' : '') + '</td>' +
                    '<td>' + esc(TP.date(t.dueAt)) + '</td><td>' + esc(t.total) + '</td>' +
                    '<td>' + (t.pending ? badge(String(t.pending), 'warning') : '0') + '</td>' +
                    '<td><a class="btn btn-ghost tg-btn-sm" href="penilaian-tugas.php?assignment=' + encodeURIComponent(t.id) + '">Nilai <i class="bi bi-arrow-right"></i></a></td></tr>';
            }).join('') + '</tbody></table>');
    }

    function renderGrades() {
        const c = data.class;
        let html = '';
        if (c.finalState === 'open') {
            html += '<div class="tg-sec-note">' + note('Semua sesi sudah dikonfirmasi. <a class="tg-link" href="penilaian-akhir.php?id=' + encodeURIComponent(c.id) + '">Isi penilaian akhir</a>', 'teal') + '</div>';
        } else if (c.finalState === 'sent') {
            html += '<div class="tg-sec-note">' + note('Nilai akhir sudah dikirim ke operasional.', 'teal') + '</div>';
        }
        if (!data.students.length) {
            $('panel-nilai').innerHTML = html + empty('bi-bar-chart', 'Belum ada nilai', 'Nilai muncul setelah siswa mengumpulkan tugas.');
            return;
        }
        $('panel-nilai').innerHTML = html + wrap('<table class="dashboard-table"><thead><tr>' +
            '<th>Siswa</th><th>Tugas terkumpul</th><th>Perlu dinilai</th><th>Rata-rata tugas</th></tr></thead><tbody>' +
            data.students.map(function (s) {
                return '<tr><td class="table-course-title">' + esc(s.name) + '</td><td>' + esc(s.submitted) + '</td>' +
                    '<td>' + esc(s.pending) + '</td><td>' + (s.average === null ? '-' : esc(TP.num(s.average, 1))) + '</td></tr>';
            }).join('') + '</tbody></table>');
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