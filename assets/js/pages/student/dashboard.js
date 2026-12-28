// Direktori: assets/js/pages/student/dashboard.js
// ELIPS LMS - skrip halaman student/dashboard.php (tampilan glass)
// Susunan: kartu "Lanjutkan belajar", empat statistik, daftar kursus, rekap kehadiran,
// dan kolom tagihan (diisi pages/student/billing.js lewat #billingSection).
document.addEventListener('DOMContentLoaded', function () {
    // Pastikan hanya akun peserta yang dapat membuka halaman ini.
    const sessionUser = ELIPS.getSessionUser();
    if (sessionUser && sessionUser.role !== 'peserta') {
        window.location.href = ELIPS.dashboardPathForRole(sessionUser.role);
        return;
    }

    const student = ELIPS.getCurrentUser();
    if (!student) {
        window.location.href = '../login';
        return;
    }

    const esc = ELIPS.escapeHtml;
    document.getElementById('studentName').textContent = student.name;
    document.getElementById('studentAvatar').textContent = (student.name || 'S').substring(0, 2).toUpperCase();
    document.getElementById('dashboardGreeting').textContent = 'Selamat datang, ' + student.name + '! Lanjutkan pembelajaranmu.';

    const overview = ELIPS.getStudentCourseOverview(student.id);
    const activeOverview = overview.filter(function (item) { return item.enrollment.status === 'active'; });
    const publishedCerts = ELIPS.getPublishedCertificatesByStudent(student.id);
    const awaitingGrade = activeOverview.filter(function (item) { return item.state === 'awaiting-grade'; });
    const recap = ELIPS.getMyAttendanceRecap();

    const stateMap = {
        'locked': { label: 'Belum Dibuka', className: 'badge-warning', icon: 'bi-lock-fill' },
        'certified': { label: 'Sertifikat Terbit', className: 'badge-success', icon: 'bi-patch-check-fill' },
        'completed': { label: 'Selesai', className: 'badge-success', icon: 'bi-check-circle-fill' },
        'awaiting-grade': { label: 'Menunggu Penilaian', className: 'badge-warning', icon: 'bi-hourglass-split' },
        'learning': { label: 'Sedang Belajar', className: 'badge-warning', icon: 'bi-play-circle' },
        'not-started': { label: 'Belum Dimulai', className: 'badge-primary', icon: 'bi-circle' }
    };
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    function formatDate(value) {
        const parts = String(value || '').split('-');
        if (parts.length !== 3) return value || '-';
        return Number(parts[2]) + ' ' + (months[Number(parts[1]) - 1] || parts[1]) + ' ' + parts[0];
    }

    // ---------- Kursus berikutnya & pelajaran berikutnya ----------

    /** Pelajaran pertama yang belum selesai: {module, lesson, moduleNo} atau null. */
    function nextLesson(courseId) {
        const modules = ELIPS.getModulesByCourse(courseId);
        for (let m = 0; m < modules.length; m++) {
            const lessons = ELIPS.getLessonsByModule(modules[m].id);
            for (let l = 0; l < lessons.length; l++) {
                if (!ELIPS.isLessonCompleted(student.id, courseId, lessons[l].id)) {
                    return { module: modules[m], lesson: lessons[l], moduleNo: m + 1 };
                }
            }
        }
        return null;
    }

    /** Pertemuan terdekat (hari ini atau sesudahnya) pada kelas kursus ini, dari rekap kehadiran. */
    function nextSession(courseTitle) {
        if (!recap.ok) return null;
        const today = new Date().toISOString().slice(0, 10);
        let best = null;
        ((recap.data && recap.data.classes) || []).forEach(function (cls) {
            if (cls.courseTitle !== courseTitle) return;
            const st = cls.students && cls.students[0];
            ((st && st.sessions) || []).forEach(function (s) {
                const open = s.sessionStatus === 'scheduled' || s.sessionStatus === 'confirmed';
                if (open && s.sessionDate >= today && (!best || s.sessionDate < best.sessionDate)) best = s;
            });
        });
        return best;
    }

    function classAttendance(courseTitle) {
        if (!recap.ok) return null;
        const classes = ((recap.data && recap.data.classes) || []).filter(function (c) { return c.courseTitle === courseTitle; });
        const st = classes[0] && classes[0].students && classes[0].students[0];
        return st ? Number(st.percentage) || 0 : null;
    }

    // ---------- Kartu "Lanjutkan belajar" ----------

    function renderHero() {
        const box = document.getElementById('sgHero');
        const playable = activeOverview.filter(function (i) {
            return i.course.status === 'published' && (i.state === 'learning' || i.state === 'not-started');
        });
        const item = playable[0] || activeOverview.filter(function (i) { return i.course.status === 'published'; })[0];

        if (!item) {
            box.innerHTML = '<div class="sg-hero-empty"><i class="bi bi-journal-x" aria-hidden="true"></i>'
                + '<div><strong>Belum ada kursus yang bisa dipelajari</strong>'
                + '<span>' + (activeOverview.length ? 'Kursusmu belum dibuka oleh admin.' : 'Hubungi Admin untuk mendapatkan penugasan kursus, atau jelajahi kursus yang tersedia.') + '</span></div>'
                + '<a class="btn btn-primary" href="explore"><i class="bi bi-compass"></i> Jelajahi kursus</a></div>';
            return;
        }

        const course = item.course;
        const pct = item.progress.percentage;
        const finished = item.isComplete;
        const next = finished ? null : nextLesson(course.id);
        const label = finished ? 'Lihat Materi' : (item.progress.completed > 0 ? 'Lanjutkan belajar' : 'Mulai belajar');
        const eyebrow = finished ? 'SEMUA MATERI SELESAI' : (item.progress.completed > 0 ? 'LANJUTKAN DARI SINI' : 'MULAI DARI SINI');

        let where = item.progress.completed + ' dari ' + item.progress.total + ' pelajaran selesai';
        if (next) where = 'Modul ' + next.moduleNo + ' · ' + next.lesson.title + ' · ' + where;

        const session = nextSession(course.title);
        const att = classAttendance(course.title);
        const chips = [];
        if (session) chips.push('Pertemuan berikutnya ' + formatDate(session.sessionDate));
        if (att !== null) chips.push('Kehadiran ' + att + '%');
        chips.push(item.grade ? 'Nilai ' + item.grade.score + ' (' + item.grade.grade + ')' : 'Nilai belum ada');

        box.innerHTML = '<div class="sg-ring" style="--p:' + pct + '" role="img" aria-label="Progres ' + pct + ' persen"><b>' + pct + '%</b></div>'
            + '<div class="sg-hero-body">'
            + '<span class="sg-eyebrow">' + eyebrow + '</span>'
            + '<h2 class="sg-hero-title">' + esc(course.title) + '</h2>'
            + '<p class="sg-dim">' + esc(where) + '</p>'
            + '<div class="sg-hero-actions"><a class="btn btn-primary" href="../learning?id=' + course.id + '"><i class="bi ' + (finished ? 'bi-journal-check' : 'bi-play-fill') + '"></i> ' + label + '</a></div>'
            + '</div>'
            + '<div class="sg-chips">' + chips.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>';
    }

    // ---------- Daftar kursus ----------

    let dashCoursePage = 1;

    function renderCourses() {
        const box = document.getElementById('studentCourses');
        if (!activeOverview.length) {
            box.innerHTML = '<div class="sg-empty"><i class="bi bi-journal-x" aria-hidden="true"></i><strong>Belum ada kursus yang ditugaskan</strong>'
                + '<span>Hubungi Admin untuk mendapatkan penugasan kursus.</span>'
                + '<a href="explore" class="btn btn-ghost"><i class="bi bi-compass"></i> Jelajahi Kursus</a></div>';
            return;
        }
        const byEnroll = {};
        activeOverview.forEach(function (item) { byEnroll[item.enrollment.id] = item; });
        const enrollments = activeOverview.map(function (item) { return item.enrollment; });
        const ids = enrollments.map(function (e) { return e.id; });
        const paged = ELIPS.pagination ? ELIPS.pagination.dataList('enrollments', {
            ids: ids, orderIds: ids, page: dashCoursePage, pageSize: 20, localItems: enrollments
        }) : { items: enrollments.slice((dashCoursePage - 1) * 20, dashCoursePage * 20), pagination: { page: dashCoursePage, pageSize: 20, total: enrollments.length, totalPages: Math.max(1, Math.ceil(enrollments.length / 20)) } };
        const pageItems = (paged.items || []).map(function (e) { return byEnroll[e.id]; }).filter(Boolean);
        dashCoursePage = (paged.pagination && paged.pagination.page) || dashCoursePage;
        if (ELIPS.pagination) ELIPS.pagination.render('studentCoursesPager', paged.pagination, function (next) {
            dashCoursePage = next;
            renderCourses();
        });
        box.innerHTML = pageItems.map(function (item) {
            const course = item.course;
            const progress = item.progress;
            const state = stateMap[item.state] || stateMap['not-started'];
            const modules = ELIPS.getModulesByCourse(course.id).length;
            const canLearn = course.status === 'published';
            const certificate = item.certificate;
            const gradeText = item.grade ? ' · Nilai ' + esc(item.grade.score) + ' (' + esc(item.grade.grade) + ')' : '';
            let action;
            if (!canLearn) {
                action = '<span class="badge badge-warning"><i class="bi bi-lock-fill"></i> Belum Dibuka</span>';
            } else {
                const learnLabel = item.isComplete ? 'Lihat Materi' : (progress.completed > 0 ? 'Lanjutkan' : 'Mulai');
                action = '<div class="sg-actions"><a href="../learning?id=' + course.id + '" class="btn ' + (item.isComplete ? 'btn-ghost' : 'btn-primary') + '">'
                    + '<i class="bi ' + (item.isComplete ? 'bi-journal-check' : 'bi-play-fill') + '"></i> ' + learnLabel + '</a>'
                    + (certificate && certificate.status === 'publish'
                        ? '<a href="../certificate-view?no=' + encodeURIComponent(certificate.certificateNumber) + '" class="btn btn-ghost" title="Lihat Sertifikat" aria-label="Lihat Sertifikat"><i class="bi bi-award"></i></a>'
                        : '') + '</div>';
            }
            return '<article class="sg-course">'
                + '<div class="sg-course-top"><span class="sg-thumb" aria-hidden="true"></span><div class="sg-course-info">'
                + '<div class="sg-course-title">' + esc(course.title) + '</div>'
                + '<div class="sg-dim">' + esc(course.category || 'Kursus') + ' · ' + modules + ' modul · ' + progress.total + ' pelajaran' + gradeText + '</div></div></div>'
                + '<div class="sg-bar' + (progress.percentage >= 100 ? ' sg-bar--done' : '') + '"><span style="width:' + progress.percentage + '%"></span></div>'
                + '<div class="sg-course-foot"><span class="sg-dim">' + progress.percentage + '% · ' + progress.completed + '/' + progress.total + ' pelajaran</span>'
                + '<span class="badge ' + state.className + '"><i class="bi ' + state.icon + '"></i> ' + state.label + '</span></div>'
                + action + '</article>';
        }).join('');
    }

    // ---------- Statistik & pemberitahuan ----------

    function renderStats() {
        const completedLessons = activeOverview.reduce(function (sum, item) { return sum + item.progress.completed; }, 0);
        const progressSum = activeOverview.reduce(function (sum, item) { return sum + item.progress.percentage; }, 0);
        document.getElementById('statCourses').textContent = activeOverview.length;
        document.getElementById('statLessons').textContent = completedLessons;
        document.getElementById('statProgress').textContent = activeOverview.length > 0 ? Math.round(progressSum / activeOverview.length) + '%' : '0%';
        document.getElementById('statCertificates').textContent = publishedCerts.length;
        if (awaitingGrade.length > 0) {
            document.getElementById('studentNoticeText').textContent =
                awaitingGrade.length + ' kursus sudah selesai dan menunggu penilaian tentor.';
            document.getElementById('studentNotice').hidden = false;
        }
    }

    renderHero();
    renderCourses();
    renderStats();
    renderStudentAttendance(recap);

    // Segarkan data saat Admin/Instruktur mengubah nilai atau sertifikat
    // dari tab lain, atau saat halaman dipulihkan dari cache browser.
    const refreshKeys = [
        ELIPS.KEYS.certificates, ELIPS.KEYS.grades, ELIPS.KEYS.enrollments,
        ELIPS.KEYS.completedLessons, ELIPS.KEYS.courses
    ];
    window.addEventListener('storage', function (event) {
        if (!event.key || event.key === ELIPS.KEYS.session || refreshKeys.indexOf(event.key) !== -1) {
            window.location.reload();
        }
    });
    window.addEventListener('pageshow', function (event) {
        if (event.persisted) window.location.reload();
    });
});

let studentAttendancePage = 1;
let studentAttendanceSig = '';

function renderStudentAttendance(result) {
    const body = document.getElementById('attendanceRecapBody');
    if (!result.ok) {
        body.innerHTML = '<p class="sg-dim">' + ELIPS.escapeHtml(result.message || 'Rekap kehadiran belum tersedia.') + '</p>';
        return;
    }

    const classes = (result.data && result.data.classes) || [];
    if (classes.length === 0) {
        body.innerHTML = '<div class="sg-empty"><i class="bi bi-calendar-x" aria-hidden="true"></i>'
            + '<span>Belum ada kelas dengan jadwal presensi untuk akun Anda.</span></div>';
        document.getElementById('statAttendance').textContent = '0%';
        return;
    }

    const attendanceLabels = {
        present: 'Hadir', late: 'Terlambat', permission: 'Izin',
        sick: 'Sakit', absent: 'Alpa', excused: 'Dispensasi'
    };
    const sessionLabels = {
        scheduled: 'Terjadwal', confirmed: 'Terkonfirmasi', completed: 'Selesai',
        rescheduled: 'Dijadwalkan Ulang', cancelled: 'Dibatalkan', no_show: 'Tidak Hadir'
    };
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const esc = ELIPS.escapeHtml;

    function formatDate(value) {
        const parts = String(value || '').split('-');
        if (parts.length !== 3) return value || '-';
        return Number(parts[2]) + ' ' + (months[Number(parts[1]) - 1] || parts[1]) + ' ' + parts[0];
    }

    const fullPercentage = classes.reduce(function (sum, recap) {
        const st = recap.students && recap.students[0];
        return sum + (st ? Number(st.percentage) || 0 : 0);
    }, 0);
    const sig = [classes.length, classes[0] ? classes[0].classId : '', classes[classes.length - 1] ? classes[classes.length - 1].classId : ''].join('|');
    if (sig !== studentAttendanceSig) { studentAttendanceSig = sig; studentAttendancePage = 1; }
    const byClass = {};
    classes.forEach(function (recap) { byClass[recap.classId] = recap; });
    const classRows = classes.map(function (recap) { return { id: recap.classId }; });
    const ids = classRows.map(function (c) { return c.id; });
    const paged = ELIPS.pagination ? ELIPS.pagination.dataList('classes', {
        ids: ids, orderIds: ids, page: studentAttendancePage, pageSize: 20, localItems: classRows
    }) : { items: classRows.slice((studentAttendancePage - 1) * 20, studentAttendancePage * 20), pagination: { page: studentAttendancePage, pageSize: 20, total: classes.length, totalPages: Math.max(1, Math.ceil(classes.length / 20)) } };
    const pageClasses = (paged.items || []).map(function (c) { return byClass[c.id]; }).filter(Boolean);
    studentAttendancePage = (paged.pagination && paged.pagination.page) || studentAttendancePage;
    if (ELIPS.pagination) ELIPS.pagination.render('studentAttendancePager', paged.pagination, function (next) {
        studentAttendancePage = next;
        renderStudentAttendance(result);
    });
    const html = pageClasses.map(function (recap) {
        const student = recap.students && recap.students[0];
        if (!student) return '';
        const percentage = Number(student.percentage) || 0;
        const badgeClass = percentage >= 75 ? 'badge-success' : (percentage >= 50 ? 'badge-warning' : 'badge-danger');
        const sessions = student.sessions || [];
        const rows = sessions.length === 0
            ? '<tr><td colspan="5" class="sg-dim" style="text-align:center">Belum ada sesi pertemuan.</td></tr>'
            : sessions.map(function (detail) {
                const counted = (recap.policy.countedStatuses || []).indexOf(detail.sessionStatus) !== -1;
                const status = detail.status ? (attendanceLabels[detail.status] || detail.status) : 'Belum diisi';
                const statusClass = detail.status === 'present' ? 'badge-success'
                    : (detail.status === 'late' || detail.status === 'permission' || detail.status === 'sick') ? 'badge-warning'
                    : 'badge-muted';
                return '<tr>' +
                    '<td>Pertemuan ' + esc(detail.sessionNumber) + '</td>' +
                    '<td>' + esc(formatDate(detail.sessionDate)) + '</td>' +
                    '<td>' + esc(sessionLabels[detail.sessionStatus] || detail.sessionStatus) + '</td>' +
                    '<td><span class="badge ' + statusClass + '">' + esc(status) + '</span></td>' +
                    '<td>' + (counted ? (Number(detail.actualJp) || Number(detail.plannedJp) || 0) + ' JP' : '<span class="sg-dim">Tidak dihitung</span>') + '</td>' +
                    '</tr>';
            }).join('');

        return '<article class="sg-att">' +
            '<div class="sg-att-top"><div><div class="sg-course-title">' + esc(recap.className) + '</div>' +
            '<div class="sg-dim">' + esc(recap.classCode) + ' · ' + esc(recap.courseTitle) + '</div></div>' +
            '<div class="sg-att-pct"><span class="badge ' + badgeClass + '">' + percentage + '% kehadiran</span>' +
            '<div class="sg-dim">' + (Number(student.presentJp) || 0) + ' / ' + (Number(student.requiredJp) || 0) + ' JP wajib</div></div></div>' +
            '<div class="sg-bar' + (percentage >= 75 ? ' sg-bar--done' : '') + '"><span style="width:' + Math.min(100, percentage) + '%"></span></div>' +
            '<div class="sg-dim">Hadir ' + (Number(student.present) || 0) +
            ' · Terlambat ' + (Number(student.late) || 0) +
            ' · Izin ' + (Number(student.permission) || 0) +
            ' · Sakit ' + (Number(student.sick) || 0) +
            ' · Alpa ' + (Number(student.absent) || 0) +
            ' · Dispensasi ' + (Number(student.excused) || 0) + '</div>' +
            '<details class="sg-details"><summary>Lihat detail per pertemuan</summary>' +
            '<div class="sg-tablewrap"><table class="dashboard-table"><thead><tr><th>Pertemuan</th><th>Tanggal</th><th>Status Sesi</th><th>Presensi</th><th>Bobot</th></tr></thead>' +
            '<tbody>' + rows + '</tbody></table></div></details>' +
            '</article>';
    }).join('');

    body.innerHTML = html;
    document.getElementById('statAttendance').textContent = Math.round(fullPercentage / classes.length) + '%';
    const policy = classes[0].policy || {};
    if (policy.presentStatuses) {
        document.getElementById('attendancePolicyBadge').textContent =
            'Hadir = ' + policy.presentStatuses.map(function (status) {
                return attendanceLabels[status] || status;
            }).join(' + ');
    }
}