// Direktori: assets/js/pages/instructor/penilaian-angkatan.js
// ELIPS LMS - daftar tugas yang dinilai per angkatan (instructor/penilaian-angkatan.php), tema glass.
// Data dari tp.grading.tasks.
document.addEventListener('DOMContentLoaded', function () {
    if (!TP.init()) return;
    const $ = function (id) { return document.getElementById(id); };
    const esc = TP.esc;
    const classId = TP.id('id');

    function alertBox(message) {
        return '<div class="tg-note" role="alert"><i class="bi bi-exclamation-triangle"></i><span>' + esc(message) + '</span></div>';
    }
    function note(icon, text, tone) {
        return '<div class="tg-note tg-note--' + tone + '" role="status"><i class="bi ' + icon + '"></i><span>' + text + '</span></div>';
    }
    function badge(text, tone) { return '<span class="badge badge-' + tone + '">' + esc(text) + '</span>'; }
    function classBadge(c) {
        const map = { ongoing: ['Berjalan', 'success'], ready: ['Siap mulai', 'primary'], open: ['Pendaftaran', 'warning'], completed: ['Selesai', 'muted'] };
        const m = map[c.status] || [c.status, 'muted'];
        return badge(m[0], m[1]);
    }
    function bar(done, total, on) {
        const pct = total > 0 ? Math.max(0, Math.min(100, Math.round(done / total * 100))) : 0;
        return '<div class="tg-bar' + (on ? ' tg-bar--on' : '') + '" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pct + '%"></span></div>';
    }
    function stat(icon, tone, value, label) {
        return '<div class="stat-card"><div class="stat-card-icon ' + tone + '"><i class="bi ' + icon + '"></i></div>' +
            '<div class="stat-card-info"><div class="stat-card-value">' + esc(value) + '</div><div class="stat-card-label">' + esc(label) + '</div></div></div>';
    }

    if (!classId) {
        $('tpName').textContent = 'Angkatan tidak dipilih';
        $('tpTasks').innerHTML = '';
        $('tpError').innerHTML = alertBox('Pilih angkatan dari halaman Penilaian.');
        return;
    }

    let page = 1;

    function load() {
    TP.data('tp.grading.tasks', { classId: classId, page: page, pageSize: 20 }).then(function (res) {
        page = (res.data.pagination && res.data.pagination.page) || page;
        const c = res.data.class;
        const tasks = res.data.tasks;
        document.title = 'Penilaian ' + c.name + ' - ELIPS LMS';
        $('tpName').textContent = c.name;
        $('tpBadge').innerHTML = classBadge(c);
        $('tpSub').textContent = c.courseTitle + ' · ' + c.students + ' siswa';

        $('tpStats').innerHTML =
            stat('bi-hourglass-split', 'orange', c.pending, 'Perlu dinilai') +
            stat('bi-bar-chart', 'purple', c.average === null ? '-' : TP.num(c.average, 1), 'Rata-rata tugas') +
            stat('bi-check2-square', 'green', c.graded + ' / ' + c.submissions, 'Tugas dinilai') +
            stat('bi-card-checklist', 'blue', tasks.length, 'Jumlah tugas');

        if (!tasks.length) {
            $('tpTasks').innerHTML = '<div class="tg-empty"><i class="bi bi-card-checklist"></i><strong>Belum ada tugas</strong>Tambahkan penugasan pada sesi di halaman Kurikulum.</div>';
        } else {
            $('tpTasks').innerHTML = '<div class="tg-tablewrap"><table class="dashboard-table"><thead><tr>' +
                '<th>Tugas</th><th>Tenggat</th><th>Terkumpul</th><th>Status</th><th></th></tr></thead><tbody>' +
                tasks.map(function (t) {
                    let status;
                    if (t.notOpen || (t.total === 0 && !t.pending)) status = badge('Belum dibuka', 'muted');
                    else if (t.pending > 0) status = badge(t.pending + ' perlu dinilai', 'warning');
                    else status = badge('Selesai dinilai', 'success');
                    return '<tr><td><div class="table-course-title">' + esc(t.title) + '</div>' + (t.sessionNumber ? '<div class="table-course-meta">Sesi ' + esc(t.sessionNumber) + '</div>' : '') + '</td>' +
                        '<td>' + esc(TP.date(t.dueAt)) + '</td>' +
                        '<td class="tg-prog">' + bar(t.graded, t.total, true) + '<div class="tg-dim tg-small">' + esc(t.graded) + ' dari ' + esc(t.total) + ' dinilai</div></td>' +
                        '<td>' + status + '</td>' +
                        '<td><a class="btn btn-primary tg-btn-sm" href="penilaian-tugas?assignment=' + encodeURIComponent(t.id) + '">Nilai</a></td></tr>';
                }).join('') + '</tbody></table></div>';
        }

        const link = 'penilaian-akhir?id=' + encodeURIComponent(c.id);
        let final;
        if (c.finalState === 'sent') {
            final = note('bi-check2-circle', 'Nilai akhir sudah dikirim ke operasional.', 'teal') +
                '<a class="btn btn-ghost" href="' + link + '">Lihat nilai akhir</a>';
        } else if (c.finalState === 'open') {
            final = note('bi-unlock', esc(c.studentsReady) + ' dari ' + esc(c.students) + ' siswa siap dinilai (semua materi terkonfirmasi).', 'teal') +
                '<dl class="tg-kv"><div><dt>Siswa lengkap</dt><dd>' + esc(c.finalComplete) + ' dari ' + esc(c.students) + '</dd></div></dl>' +
                bar(c.finalComplete, c.students, true) +
                '<a class="btn btn-primary" href="' + link + '">Isi penilaian akhir</a>';
        } else {
            final = note('bi-lock', 'Nilai akhir aktif per siswa setelah semua materinya dikonfirmasi admin atau operasional (siap: ' + esc(c.studentsReady) + ' dari ' + esc(c.students) + ').', 'amber') +
                bar(c.studentsReady, c.students, false) +
                '<a class="btn btn-ghost" href="' + link + '">Lihat siswa &amp; progres</a>';
        }
        $('tpFinal').innerHTML = final;
        if (window.ELIPS && ELIPS.pagination) {
            ELIPS.pagination.render('tpTasksPager', res.data.pagination, function (next) {
                page = next;
                load();
            });
        }
    }).catch(function (err) {
        $('tpName').textContent = 'Penilaian tidak dapat dibuka';
        $('tpTasks').innerHTML = '';
        $('tpError').innerHTML = alertBox(err.message);
    });
    }
    load();
});