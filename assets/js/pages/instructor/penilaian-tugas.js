// Direktori: assets/js/pages/instructor/penilaian-tugas.js
// ============================================================
// ELIPS LMS - menilai tugas siswa (instructor/penilaian-tugas.php), tema glass.
// Satu isian: Nilai tugas. Enter menyimpan dan lanjut ke siswa berikutnya.
// Data dari tp.grading.submissions; simpan lewat tp.grading.score.
// ============================================================
document.addEventListener('DOMContentLoaded', function () {
    if (!TP.init()) return;
    const $ = function (id) { return document.getElementById(id); };
    const esc = TP.esc;
    const assignmentId = TP.id('assignment');

    let a = null;        // penugasan
    let students = [];
    let current = 0;     // enrollmentId aktif
    let filter = 'semua';
    let query = '';
    let saving = false;

    function alertBox(message) {
        return '<div class="tg-note" role="alert"><i class="bi bi-exclamation-triangle"></i><span>' + esc(message) + '</span></div>';
    }
    function empty(icon, title, text) {
        return '<div class="tg-empty"><i class="bi ' + icon + '"></i><strong>' + esc(title) + '</strong>' + esc(text) + '</div>';
    }
    function badge(text, tone) { return '<span class="badge badge-' + tone + '">' + esc(text) + '</span>'; }

    if (!assignmentId) {
        $('tpTitle').textContent = 'Tugas tidak dipilih';
        $('tpError').innerHTML = alertBox('Pilih tugas dari halaman Penilaian angkatan.');
        return;
    }

    TP.data('tp.grading.submissions', { assignmentId: assignmentId }).then(function (res) {
        a = res.data.assignment;
        students = res.data.students;
        document.title = a.title + ' - ELIPS LMS';
        $('tpTitle').textContent = a.title;
        $('tpSub').textContent = a.className + (a.sessionNumber ? ' · Sesi ' + a.sessionNumber : '') + ' · Skala 0–' + TP.num(a.maxScore, 0);
        $('tpCrumb').innerHTML = '<i class="bi bi-arrow-left"></i> ' + esc(a.className);
        $('tpCrumb').href = 'penilaian-angkatan.php?id=' + encodeURIComponent(a.classId);

        const want = TP.id('student');
        const first = students.find(function (s) { return s.enrollmentId === want; }) ||
            students.find(function (s) { return s.state === 'perlu'; }) || students[0];
        current = first ? first.enrollmentId : 0;
        renderFilters();
        renderList();
        renderDetail();
    }).catch(function (err) {
        $('tpTitle').textContent = 'Tugas tidak dapat dibuka';
        $('tpError').innerHTML = alertBox(err.message);
    });

    function count(state) {
        return students.filter(function (s) { return state === 'semua' || s.state === state; }).length;
    }

    function renderFilters() {
        const defs = [['semua', 'Semua'], ['perlu', 'Perlu dinilai'], ['dinilai', 'Dinilai'], ['belum', 'Belum mengumpulkan']];
        $('tpFilters').innerHTML = defs.map(function (d) {
            return '<button type="button" class="tg-chip' + (filter === d[0] ? ' is-on' : '') + '" data-f="' + d[0] + '" aria-pressed="' + (filter === d[0]) + '">' + d[1] + ' <b>' + count(d[0]) + '</b></button>';
        }).join('');
    }

    function visible() {
        return students.filter(function (s) {
            return (filter === 'semua' || s.state === filter) && (!query || s.name.toLowerCase().indexOf(query) >= 0);
        });
    }

    function renderList() {
        const list = visible();
        $('tpStudents').innerHTML = list.length ? list.map(function (s) {
            const dot = s.state === 'dinilai' ? 'tg-dot--teal' : s.state === 'perlu' ? 'tg-dot--amber' : '';
            const meta = s.state === 'dinilai' ? TP.num(s.score) : s.state === 'perlu' ? 'Perlu dinilai' : 'Belum';
            return '<button type="button" class="tg-student' + (s.enrollmentId === current ? ' is-active' : '') + '" data-e="' + esc(s.enrollmentId) + '"' + (s.enrollmentId === current ? ' aria-current="true"' : '') + '>' +
                '<span class="tg-dot ' + dot + '"></span><span class="tg-student-name">' + esc(s.name) + '</span>' +
                '<span class="tg-dim tg-small">' + esc(meta) + '</span></button>';
        }).join('') : empty('bi-search', 'Tidak ada siswa', 'Ubah filter atau kata kunci.');
    }

    $('tpFilters').addEventListener('click', function (event) {
        const btn = event.target.closest('[data-f]');
        if (!btn) return;
        filter = btn.getAttribute('data-f');
        renderFilters();
        renderList();
    });
    $('tpSearch').addEventListener('input', TP.debounce(function () {
        query = $('tpSearch').value.trim().toLowerCase();
        renderList();
    }, 150));
    $('tpStudents').addEventListener('click', function (event) {
        const btn = event.target.closest('[data-e]');
        if (!btn) return;
        current = Number(btn.getAttribute('data-e'));
        renderList();
        renderDetail();
    });

    function fileHref(path) {
        if (/^(https?:|data:)/i.test(path)) return path;
        return '../' + String(path).replace(/^\/+/, '');
    }

    function nextPending(after) {
        const idx = students.findIndex(function (s) { return s.enrollmentId === after; });
        for (let i = idx + 1; i < students.length; i++) if (students[i].state === 'perlu') return students[i];
        for (let j = 0; j < idx; j++) if (students[j].state === 'perlu') return students[j];
        return null;
    }

    function renderDetail() {
        const s = students.find(function (x) { return x.enrollmentId === current; });
        if (!s) {
            $('tpDetail').innerHTML = empty('bi-people', 'Belum ada siswa', 'Siswa yang aktif pada angkatan ini akan muncul di sini.');
            return;
        }
        const next = nextPending(s.enrollmentId);
        const state = s.state === 'dinilai' ? badge('Sudah dinilai', 'success') : s.state === 'perlu' ? badge('Perlu dinilai', 'warning') : badge('Belum mengumpulkan', 'muted');

        let work = '';
        if (s.state === 'belum') {
            work = empty('bi-hourglass', 'Belum mengumpulkan', 'Nilai bisa diisi setelah siswa mengumpulkan tugas.');
        } else {
            work = '<div class="tg-actions">' + (s.isLate ? badge('Terlambat', 'warning') : '') + '<span class="tg-dim">Dikumpulkan ' + esc(TP.date(s.submittedAt)) + '</span></div>' +
                (s.files.length ? '<div class="tg-files">' + s.files.map(function (f) {
                    return '<a class="tg-file" target="_blank" rel="noopener" href="' + esc(fileHref(f.path)) + '"><i class="bi bi-file-earmark"></i><span>' + esc(f.name) + '</span><i class="bi bi-box-arrow-up-right"></i></a>';
                }).join('') + '</div>' : '') +
                (s.text ? '<div class="tg-answer">' + esc(s.text) + '</div>' : '') +
                (!s.files.length && !s.text ? '<div class="tg-dim">Tidak ada berkas atau jawaban teks.</div>' : '');
        }

        const form = s.state === 'belum' ? '' :
            '<div class="tg-fld tg-scorebox"><label for="tpScore">Nilai tugas</label>' +
            '<div class="tg-actions"><input id="tpScore" class="tg-score" inputmode="decimal" autocomplete="off" value="' + (s.score === null ? '' : esc(String(s.score).replace('.', ','))) + '" aria-describedby="tpScoreHint">' +
            '<span class="tg-dim">/ ' + esc(TP.num(a.maxScore, 0)) + '</span></div>' +
            '<span class="tg-hint" id="tpScoreHint">Skala 0–' + esc(TP.num(a.maxScore, 0)) + '. Tekan Enter untuk simpan dan lanjut.</span></div>' +
            '<div class="tg-actions"><button type="button" class="btn btn-primary" id="tpSaveNext" ' + (next ? '' : 'hidden') + '>Simpan dan lanjut ke ' + esc(next ? next.name.split(' ')[0] : '') + '</button>' +
            '<button type="button" class="btn ' + (next ? 'btn-ghost' : 'btn-primary') + '" id="tpSaveOnly">Simpan nilai</button></div>';

        $('tpDetail').innerHTML = '<div class="tg-pcard tg-stack tg-grading-body">' +
            '<div class="tg-grading-head"><div class="table-course"><div class="dashboard-avatar tg-avatar-sm">' + esc(TP.initials(s.name)) + '</div><strong class="tg-pname-sm">' + esc(s.name) + '</strong></div>' + state + '</div>' +
            (a.instructions ? '<div><div class="tg-label">Instruksi</div><div class="tg-dim tg-pre">' + esc(a.instructions) + '</div></div>' : '') +
            work + form + '</div>';

        const input = $('tpScore');
        if (input) {
            input.focus();
            input.select();
            input.addEventListener('input', function () { input.classList.remove('is-bad'); });
            input.addEventListener('keydown', function (event) {
                if (event.key === 'Enter') { event.preventDefault(); save(true); }
            });
        }
        const sn = $('tpSaveNext');
        if (sn) sn.addEventListener('click', function () { save(true); });
        const so = $('tpSaveOnly');
        if (so) so.addEventListener('click', function () { save(false); });
    }

    function save(advance) {
        if (saving) return;
        const s = students.find(function (x) { return x.enrollmentId === current; });
        const input = $('tpScore');
        if (!s || !input) return;
        const raw = input.value.trim().replace(',', '.');
        const value = Number(raw);
        if (raw === '' || isNaN(value) || value < 0 || value > a.maxScore) {
            input.classList.add('is-bad');
            TP.toast('Nilai harus angka 0–' + TP.num(a.maxScore, 0) + '.');
            input.focus();
            return;
        }
        saving = true;
        TP.data('tp.grading.score', { submissionId: s.submissionId, score: value, feedback: s.feedback }).then(function (res) {
            s.score = res.data.score;
            s.state = 'dinilai';
            TP.toast('Nilai ' + s.name.split(' ')[0] + ' tersimpan.');
            const next = advance ? nextPending(s.enrollmentId) : null;
            if (next) current = next.enrollmentId;
            renderFilters();
            renderList();
            renderDetail();
        }).catch(function (err) {
            TP.toast(err.message);
        }).then(function () { saving = false; });
    }
});