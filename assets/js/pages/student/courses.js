// Direktori: assets/js/pages/student/courses.js
// ELIPS LMS - skrip halaman student/courses.php (kartu kursus, tema glass)
let studentOverview = [];
let courseFilter = 'all';
let studentCoursePage = 1;
let studentCourseSig = '';

const stateMap = {
    'locked': { label: 'Belum Dibuka', className: 'badge-warning', icon: 'bi-lock-fill', group: 'active' },
    'certified': { label: 'Sertifikat Terbit', className: 'badge-success', icon: 'bi-patch-check-fill', group: 'completed' },
    'completed': { label: 'Selesai', className: 'badge-success', icon: 'bi-check-circle-fill', group: 'completed' },
    'awaiting-grade': { label: 'Menunggu Penilaian', className: 'badge-warning', icon: 'bi-hourglass-split', group: 'completed' },
    'learning': { label: 'Sedang Belajar', className: 'badge-warning', icon: 'bi-play-circle', group: 'active' },
    'not-started': { label: 'Belum Dimulai', className: 'badge-primary', icon: 'bi-circle', group: 'active' }
};

/** Kelompok filter sebuah kursus: active / completed / inactive. */
function courseGroup(item) {
    if (item.enrollment.status !== 'active') return 'inactive';
    return (stateMap[item.state] || stateMap['not-started']).group;
}

/** Warna sampul stabil per kursus (0-3); kursus dihentikan memakai abu-abu (4). */
function coverTone(item) {
    if (item.enrollment.status !== 'active') return 4;
    return Math.abs(Number(item.course.id) || 0) % 4;
}

document.addEventListener('DOMContentLoaded', function () {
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

    document.getElementById('studentName').textContent = student.name;
    document.getElementById('studentAvatar').textContent = (student.name || 'S').substring(0, 2).toUpperCase();

    studentOverview = ELIPS.getStudentCourseOverview(student.id);
    const activeOverview = studentOverview.filter(function (item) { return item.enrollment.status === 'active'; });
    const completedCourses = activeOverview.filter(function (item) { return item.isComplete; });
    const completedLessons = activeOverview.reduce(function (sum, item) { return sum + item.progress.completed; }, 0);
    const publishedCerts = ELIPS.getPublishedCertificatesByStudent(student.id);

    document.getElementById('statActiveCourses').textContent = activeOverview.length;
    document.getElementById('statCompletedCourses').textContent = completedCourses.length;
    document.getElementById('statCompletedLessons').textContent = completedLessons;
    document.getElementById('statCertificates').textContent = publishedCerts.length;

    const counts = { all: studentOverview.length, active: 0, completed: 0, inactive: 0 };
    studentOverview.forEach(function (item) { counts[courseGroup(item)] += 1; });
    document.getElementById('courseTabAll').textContent = counts.all;
    document.getElementById('courseTabActive').textContent = counts.active;
    document.getElementById('courseTabCompleted').textContent = counts.completed;
    document.getElementById('courseTabInactive').textContent = counts.inactive;

    document.querySelectorAll('#courseTabs .us-tab').forEach(function (tab) {
        tab.addEventListener('click', function () {
            courseFilter = tab.getAttribute('data-filter') || 'all';
            studentCoursePage = 1;
            document.querySelectorAll('#courseTabs .us-tab').forEach(function (other) {
                other.classList.toggle('is-active', other === tab);
            });
            renderCourseRows();
        });
    });

    renderCourseRows();
});

function renderCourseRows() {
    const box = document.getElementById('studentCourses');
    const search = document.getElementById('courseSearch').value.trim().toLowerCase();

    const filtered = studentOverview.filter(function (item) {
        const course = item.course;
        if (courseFilter !== 'all' && courseGroup(item) !== courseFilter) return false;
        if (search) {
            const haystack = (course.title + ' ' + (course.instructorName || '') + ' ' + (course.category || '')).toLowerCase();
            if (haystack.indexOf(search) === -1) return false;
        }
        return true;
    });

    const sig = [courseFilter, search, filtered.length].join('|');
    if (sig !== studentCourseSig) { studentCourseSig = sig; studentCoursePage = 1; }
    const byEnroll = {};
    filtered.forEach(function (item) { byEnroll[item.enrollment.id] = item; });
    const enrollments = filtered.map(function (item) { return item.enrollment; });
    const ids = enrollments.map(function (e) { return e.id; });
    const paged = ELIPS.pagination ? ELIPS.pagination.dataList('enrollments', {
        ids: ids, orderIds: ids, page: studentCoursePage, pageSize: 20, localItems: enrollments
    }) : { items: enrollments.slice((studentCoursePage - 1) * 20, studentCoursePage * 20), pagination: { page: studentCoursePage, pageSize: 20, total: enrollments.length, totalPages: Math.max(1, Math.ceil(enrollments.length / 20)) } };
    const visible = (paged.items || []).map(function (e) { return byEnroll[e.id]; }).filter(Boolean);
    studentCoursePage = (paged.pagination && paged.pagination.page) || studentCoursePage;
    if (ELIPS.pagination) ELIPS.pagination.render('studentCoursesPager', paged.pagination, function (next) {
        studentCoursePage = next;
        renderCourseRows();
    });

    if (visible.length === 0) {
        box.innerHTML = '<div class="scs-empty"><i class="bi bi-journal-x" aria-hidden="true"></i>' +
            '<strong>' + (studentOverview.length === 0 ? 'Belum ada kursus yang ditugaskan' : 'Tidak ada kursus yang sesuai')+ '</strong>' +
            '<span>' + (studentOverview.length === 0 ? 'Hubungi Admin untuk mendapatkan penugasan kursus.' : 'Ubah filter atau kata pencarian.') + '</span></div>';
        return;
    }

    box.innerHTML = visible.map(function (item) {
        const course = item.course;
        const progress = item.progress;
        const grade = item.grade;
        const certificate = item.certificate;
        const isActive = item.enrollment.status === 'active';
        const state = stateMap[item.state] || stateMap['not-started'];
        const modules = ELIPS.getModulesByCourse(course.id).length;
        const gradeText = grade ? ELIPS.escapeHtml(grade.score) + ' (' + ELIPS.escapeHtml(grade.grade) + ')' : 'belum ada';
        const statusClass = isActive ? state.className : 'badge-danger';
        const statusIcon = isActive ? state.icon : 'bi-slash-circle';
        const statusLabel = isActive ? state.label : 'Dihentikan';
        const done = progress.percentage >= 100;

        let action;
        if (!isActive) {
            action = '<span class="badge badge-danger"><i class="bi bi-slash-circle"></i> Akses ditutup</span>';
        } else if (course.status !== 'published') {
            action = '<span class="badge badge-warning"><i class="bi bi-lock-fill"></i> Belum Dibuka</span>';
        } else {
            const learnLabel = item.isComplete ? 'Lihat Materi' : (progress.completed > 0 ? 'Lanjutkan' : 'Mulai');
            const learnIcon = item.isComplete ? 'bi-journal-check' : 'bi-play-fill';
            action = '<a href="../learning?id=' + course.id + '" class="btn ' + (item.isComplete ? 'btn-ghost' : 'btn-primary') + '"><i class="bi ' + learnIcon + '"></i> ' + learnLabel + '</a>' +
                '<a href="../course-detail?id=' + course.id + '" class="btn btn-ghost" title="Detail Kursus" aria-label="Detail Kursus"><i class="bi bi-info-circle"></i></a>' +
                (certificate && certificate.status === 'publish'
                    ? '<a href="../certificate-view?no=' + encodeURIComponent(certificate.certificateNumber) + '" class="btn btn-ghost" title="Lihat Sertifikat" aria-label="Lihat Sertifikat"><i class="bi bi-award"></i></a>'
                    : '');
        }

        return '<article class="scs-card">' +
            '<div class="scs-cover scs-tone-' + coverTone(item) + '"><span class="badge ' + statusClass + '"><i class="bi ' + statusIcon + '"></i> ' + statusLabel + '</span></div>' +
            '<div class="scs-body">' +
            '<div><div class="scs-title">' + ELIPS.escapeHtml(course.title) + '</div>' +
            '<div class="scs-meta">' + ELIPS.escapeHtml(course.category || 'Kursus') + ' &bull; ' + modules + ' modul &bull; ' + progress.total + ' pelajaran</div>' +
            '<div class="scs-meta">Instruktur: ' + ELIPS.escapeHtml(course.instructorName || '-') + '</div></div>' +
            '<div class="scs-bar' + (done ? ' scs-bar--done' : '') + '"><span style="width:' + progress.percentage + '%"></span></div>' +
            '<div class="scs-foot"><span>' + progress.percentage + '% &bull; ' + progress.completed + '/' + progress.total + ' pelajaran</span><span>Nilai: ' + gradeText + '</span></div>' +
            '<div class="scs-actions">' + action + '</div>' +
            '</div></article>';
    }).join('');
}