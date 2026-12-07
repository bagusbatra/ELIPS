// Direktori: assets/js/pages/instructor/certificates.js
// ELIPS LMS - skrip halaman instructor/certificates.php (tema glass).
// Halaman ini memakai data klien ELIPS.* (bukan tp.*).
let currentInstructor = null;
let pendingRows = [];

function myCourses() {
    if (!currentInstructor) return [];
    return ELIPS.getInstructorCourses(currentInstructor.id);
}

function initials(name) {
    return (name || 'P').substring(0, 2).toUpperCase();
}

document.addEventListener('DOMContentLoaded', function () {
    currentInstructor = ELIPS.requireRole('instruktur');
    if (!currentInstructor) return;

    const name = currentInstructor.name || 'Tentor';
    const nameEl = document.getElementById('instructorName');
    const avatarEl = document.getElementById('instructorAvatar');
    if (nameEl) nameEl.textContent = name;
    if (avatarEl) avatarEl.textContent = initials(name);

    const select = document.getElementById('certCourseFilter');
    select.innerHTML = '<option value="">Semua kursus</option>';
    myCourses().forEach(function (course) {
        const option = document.createElement('option');
        option.value = String(course.id);
        option.textContent = course.title;
        select.appendChild(option);
    });

    const params = new URLSearchParams(window.location.search);
    const requestedCourseId = parseInt(params.get('course'), 10);
    if (requestedCourseId && myCourses().some(function (course) { return course.id === requestedCourseId; })) {
        select.value = String(requestedCourseId);
    }

    select.addEventListener('change', renderAll);
    document.getElementById('certStatusFilter').addEventListener('change', renderAll);

    renderAll();
});

function selectedCourseId() {
    return parseInt(document.getElementById('certCourseFilter').value, 10) || null;
}

function personCell(student) {
    return '<div class="table-course">' +
        '<div class="dashboard-avatar tg-avatar-sm">' + ELIPS.escapeHtml(initials(student.name)) + '</div>' +
        '<div class="table-course-info">' +
        '<div class="table-course-title">' + ELIPS.escapeHtml(student.name || '-') + '</div>' +
        '<div class="table-course-meta">' + ELIPS.escapeHtml(student.email || '-') + '</div>' +
        '</div></div>';
}

function renderAll() {
    const courseId = selectedCourseId();
    const courseIds = myCourses().map(function (course) { return course.id; });
    const certificates = ELIPS.getCertificates().filter(function (cert) {
        return courseIds.indexOf(cert.courseId) !== -1 && (!courseId || cert.courseId === courseId);
    });

    document.getElementById('statDraft').textContent = certificates.filter(function (cert) { return cert.status === 'draft'; }).length;
    document.getElementById('statPublish').textContent = certificates.filter(function (cert) { return cert.status === 'publish'; }).length;
    document.getElementById('statTotal').textContent = certificates.length;

    renderCertificates(certificates);
    renderMissing(courseId);
}

function renderCertificates(certificates) {
    const tbody = document.getElementById('instructorCertsBody');
    const statusFilter = document.getElementById('certStatusFilter').value;
    const users = ELIPS.getUsers();
    const rows = certificates.filter(function (cert) {
        return statusFilter === 'all' || cert.status === statusFilter;
    }).sort(function (a, b) {
        return new Date(b.issuedByInstructorAt || b.issuedAt || 0) -
            new Date(a.issuedByInstructorAt || a.issuedAt || 0);
    });

    tbody.innerHTML = '';

    if (rows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7"><div class="tg-empty"><i class="bi bi-award"></i>' +
            '<strong>Belum ada e-sertifikat</strong>' +
            'Beri nilai peserta terlebih dahulu melalui halaman Peserta &amp; Penilaian.</div></td></tr>';
        return;
    }

    rows.forEach(function (cert) {
        const student = users.find(function (user) { return user.id === cert.studentId; }) || {};
        const isDraft = cert.status !== 'publish';
        const no = encodeURIComponent(cert.certificateNumber || '');
        const score = cert.score !== undefined && cert.score !== null ? ' (' + ELIPS.escapeHtml(cert.score) + ')' : '';
        const tr = document.createElement('tr');
        tr.innerHTML = [
            '<td><span class="tg-mono">' + ELIPS.escapeHtml(cert.certificateNumber || '-') + '</span></td>',
            '<td>' + personCell(student) + '</td>',
            '<td>' + ELIPS.escapeHtml((ELIPS.getCourseById(cert.courseId) || {}).title || '-') + '</td>',
            '<td>' + ELIPS.escapeHtml(cert.grade || '-') + score + '</td>',
            '<td class="tg-dim">' + ELIPS.formatDate(cert.issuedByInstructorAt || cert.issuedAt) + '</td>',
            '<td><span class="badge ' + (isDraft ? 'badge-warning' : 'badge-success') + '"><i class="bi ' + (isDraft ? 'bi-hourglass-split' : 'bi-patch-check-fill') + '"></i> ' + (isDraft ? 'Menunggu Admin' : 'Terbit') + '</span></td>',
            '<td>' + (isDraft
                ? '<span class="table-course-meta"><i class="bi bi-lock"></i> Menunggu persetujuan Admin</span>'
                : '<div class="tg-actions">' +
                  '<a href="../certificate-view.php?no=' + no + '" class="btn btn-ghost tg-btn-sm"><i class="bi bi-eye"></i> Lihat</a>' +
                  '<a href="../verify-certificate.php?no=' + no + '" class="btn btn-ghost tg-btn-sm" title="Verifikasi" aria-label="Verifikasi"><i class="bi bi-patch-check"></i></a>' +
                  '</div>') + '</td>'
        ].join('');
        tbody.appendChild(tr);
    });
}

function renderMissing(courseId) {
    const section = document.getElementById('missingSection');
    const tbody = document.getElementById('missingCertBody');
    pendingRows = ELIPS.getInstructorStudentRows(currentInstructor.id, courseId).filter(function (row) {
        return !!row.grade && !row.certificate;
    });

    tbody.innerHTML = '';
    if (pendingRows.length === 0) {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';
    pendingRows.forEach(function (row) {
        const pct = Math.max(0, Math.min(100, Number(row.progress.percentage) || 0));
        const tr = document.createElement('tr');
        tr.innerHTML = [
            '<td>' + personCell(row.student) + '</td>',
            '<td>' + ELIPS.escapeHtml(row.course.title) + '</td>',
            '<td>' + ELIPS.escapeHtml(row.grade.score) + ' (' + ELIPS.escapeHtml(row.grade.grade) + ')</td>',
            '<td><div class="tg-prog tg-prog-inline"><div class="tg-bar"><span style="width:' + pct + '%"></span></div><b>' + pct + '%</b></div></td>',
            '<td><button type="button" class="btn btn-primary tg-btn-sm" onclick="createDraftCertificate(' + Number(row.enrollment.id) + ')">' +
            '<i class="bi bi-file-earmark-plus"></i> Ajukan Sertifikat</button></td>'
        ].join('');
        tbody.appendChild(tr);
    });
}

function createDraftCertificate(enrollmentId) {
    const row = pendingRows.find(function (item) { return item.enrollment.id === enrollmentId; });
    if (!row) return;
    if (!confirm('Ajukan e-sertifikat Draft untuk ' + (row.student.name || 'peserta') + '?')) return;

    const result = ELIPS.createDraftCertificateForEnrollment(enrollmentId, currentInstructor.id);
    ELIPS.toast(result.message);
    renderAll();
}