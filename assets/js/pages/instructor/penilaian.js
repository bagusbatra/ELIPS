// Direktori: assets/js/pages/instructor/penilaian.js
// ELIPS LMS - penilaian tentor (instructor/penilaian.php), tema glass.
// Dua alur: nilai tugas (angkatan berjalan) dan nilai akhir (setelah pembelajaran ditutup).
// Data dari tp.grading.classes.
document.addEventListener('DOMContentLoaded', function () {
    if (!TP.init()) return;

    const $ = function (id) { return document.getElementById(id); };
    const esc = TP.esc;
    const BADGES = {
        ongoing: ['Berjalan', 'success'],
        ready: ['Siap mulai', 'primary'],
        open: ['Pendaftaran', 'warning'],
        completed: ['Selesai', 'muted']
    };
    const FINAL_ORDER = { open: 0, locked: 1, sent: 2 };

    function badge(text, kind) {
        return '<span class="badge badge-' + kind + '">' + esc(text) + '</span>';
    }
    function statusBadge(status) {
        const m = BADGES[status] || [status, 'muted'];
        return badge(m[0], m[1]);
    }
    function average(c) {
        return c.average === null || c.average === undefined ? '-' : TP.num(c.average, 1);
    }

    let page = 1;
    let pagination = { page: 1, pageSize: 20, total: 0 };
    let counts = { pending: 0, ready: 0 };

    function load() {
        TP.data('tp.grading.classes', { page: page, pageSize: 20 }).then(function (res) {
            pagination = res.data.pagination || pagination;
            page = pagination.page || page;
            counts = res.data.counts || counts;
            render(res.data.classes || []);
        }).catch(function (err) {
            $('tpTasks').innerHTML = '';
            $('tpFinals').innerHTML = '';
            $('tpError').innerHTML = '<div class="tg-note" role="alert"><i class="bi bi-exclamation-triangle"></i><span>' + esc(err.message) + '</span></div>';
        });
    }
    load();

    function emptyBox(icon, title, text) {
        return '<div class="tg-card"><div class="tg-empty"><i class="bi ' + icon + '"></i><strong>' + esc(title) + '</strong><span>' + esc(text) + '</span></div></div>';
    }

    function render(list) {
        if (!list.length) {
            $('tpTasks').innerHTML = emptyBox('bi-clipboard-check', 'Belum ada angkatan yang dinilai', 'Angkatan yang ditugaskan kepada Anda akan muncul di sini.');
            $('tpFinals').innerHTML = '';
            if (window.ELIPS && ELIPS.pagination) ELIPS.pagination.render('tpGradingPager', pagination, function () {});
            return;
        }

        // Kolom kiri: angkatan yang belum ditutup admin (tugas masih bisa dinilai).
        const tasks = list.filter(function (c) { return c.status !== 'completed'; })
            .sort(function (a, b) { return (b.pending || 0) - (a.pending || 0); });
        const pendingTotal = counts.pending || tasks.reduce(function (n, c) { return n + (c.pending || 0); }, 0);
        $('tpTaskBadge').innerHTML = pendingTotal > 0 ? badge(pendingTotal + ' perlu dinilai', 'warning') : badge('Semua sudah dinilai', 'success');
        $('tpTasks').innerHTML = tasks.length
            ? tasks.map(taskRow).join('')
            : emptyBox('bi-clipboard-check', 'Tidak ada angkatan berjalan', 'Angkatan yang sedang berjalan akan muncul di sini.');

        // Kolom kanan: semua angkatan, yang siap diisi di atas.
        const finals = list.slice().sort(function (a, b) {
            const d = (FINAL_ORDER[a.finalState] === undefined ? 9 : FINAL_ORDER[a.finalState]) - (FINAL_ORDER[b.finalState] === undefined ? 9 : FINAL_ORDER[b.finalState]);
            return d !== 0 ? d : (b.pending || 0) - (a.pending || 0);
        });
        const ready = counts.ready || finals.filter(function (c) { return c.finalState === 'open'; }).length;
        $('tpFinalBadge').innerHTML = ready > 0 ? badge(ready + ' siap diisi', 'success') : '';
        $('tpFinals').innerHTML = finals.map(finalRow).join('');
        if (window.ELIPS && ELIPS.pagination) {
            ELIPS.pagination.render('tpGradingPager', pagination, function (next) {
                page = next;
                load();
            });
        }
    }

    function taskRow(c) {
        const text = c.submissions ? 'Tugas dinilai ' + c.graded + ' dari ' + c.submissions : 'Belum ada tugas yang dikumpulkan';
        const pct = c.submissions ? Math.max(0, Math.min(100, Math.round(c.graded / c.submissions * 100))) : 0;
        return '<article class="tg-card tg-grade">' +
            '<div class="tg-grade-main"><b class="tg-strong">' + esc(c.name) + '</b>' +
            '<span class="tg-muted">' + esc(c.courseTitle) + ' · ' + esc(c.students) + ' siswa</span>' +
            '<div class="tg-bar tg-bar--on" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(text) + '"><span style="width:' + pct + '%"></span></div>' +
            '<span class="tg-muted">' + esc(text) + '</span></div>' +
            '<div class="tg-metrics"><div><b>' + esc(c.pending || 0) + '</b><span>Perlu dinilai</span></div><div><b>' + esc(average(c)) + '</b><span>Rata-rata</span></div></div>' +
            '<a class="btn btn-primary tg-btn-sm" href="penilaian-angkatan?id=' + encodeURIComponent(c.id) + '">Nilai tugas</a></article>';
    }

    function finalRow(c) {
        const id = encodeURIComponent(c.id);
        let info;
        let action;
        if (c.finalState === 'sent') {
            info = badge('Terkirim', 'success');
            action = '<a class="btn btn-ghost tg-btn-sm" href="penilaian-akhir?id=' + id + '">Lihat nilai akhir</a>';
        } else if (c.finalState === 'open') {
            info = '<span class="tg-muted">' + esc(c.studentsReady) + ' dari ' + esc(c.students) + ' siswa siap · lengkap ' + esc(c.finalComplete) + '</span>';
            action = '<a class="btn btn-primary tg-btn-sm" href="penilaian-akhir?id=' + id + '">Isi penilaian akhir</a>';
        } else {
            info = '<span class="tg-muted"><i class="bi bi-lock"></i> ' + (c.status === 'completed'
                ? 'Belum ada siswa yang semua materinya terkonfirmasi.'
                : 'Aktif setelah admin menutup pembelajaran.') + '</span>';
            action = '<a class="btn btn-ghost tg-btn-sm" href="penilaian-akhir?id=' + id + '">Lihat siswa dan progres</a>';
        }
        return '<article class="tg-card tg-final">' +
            '<div class="tg-grade-main"><b class="tg-strong">' + esc(c.name) + '</b>' +
            '<span class="tg-muted">' + statusBadge(c.status) + ' ' + esc(c.students) + ' siswa</span>' +
            info + '</div>' + action + '</article>';
    }
});