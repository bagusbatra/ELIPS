// Direktori: assets/js/pages/student/profile.js
// ELIPS LMS - skrip halaman student/profile.php
// Kartu siswa, ubah data profil, ubah kata sandi, dan ringkasan aktivitas belajar
// (kursus, sertifikat, kehadiran, tagihan). URL relatif terhadap halaman.
let currentStudent = null;

document.addEventListener('DOMContentLoaded', function () {
    const sessionUser = ELIPS.getSessionUser();
    if (sessionUser && sessionUser.role !== 'peserta') {
        window.location.href = ELIPS.dashboardPathForRole(sessionUser.role);
        return;
    }

    currentStudent = ELIPS.getCurrentUser();
    if (!currentStudent) {
        window.location.href = '../login.php';
        return;
    }

    fillProfile(currentStudent);
    fillStats(currentStudent);
    renderCourses(currentStudent);
    renderCertificates(currentStudent);
    renderAttendance();
    renderBilling();

    document.getElementById('profileForm').addEventListener('submit', saveProfile);
    document.getElementById('resetProfileBtn').addEventListener('click', function () {
        fillProfile(currentStudent);
        ELIPS.toast('Perubahan dibatalkan');
    });

    const pwForm = document.getElementById('pfPasswordForm');
    if (ELIPS.passwordRules) {
        ELIPS.passwordRules.attach(document.getElementById('pfPwNew'), document.getElementById('pfPwRules'));
        ELIPS.passwordRules.bindToggles(pwForm);
    }
    pwForm.addEventListener('submit', savePassword);
});

// ---------- Kartu siswa & formulir ----------

function fillProfile(student) {
    const initials = (student.name || 'S').substring(0, 2).toUpperCase();
    document.getElementById('studentName').textContent = student.name;
    document.getElementById('studentAvatar').textContent = initials;
    document.getElementById('profileAvatar').textContent = initials;
    document.getElementById('profileName').textContent = student.name;
    document.getElementById('profileEmail').textContent = student.email || '-';
    document.getElementById('profileId').textContent = '#' + student.id;
    document.getElementById('profileCreatedAt').textContent = student.createdAt ? ELIPS.formatDate(student.createdAt) : '-';
    document.getElementById('profileStatus').textContent = student.status === 'aktif' ? 'Aktif' : 'Nonaktif';

    document.getElementById('profileNameInput').value = student.name || '';
    document.getElementById('profileEmailInput').value = student.email || '';
    document.getElementById('profilePhoneInput').value = student.phone || '';
}

function saveProfile(event) {
    event.preventDefault();
    if (!currentStudent) return;

    const name = document.getElementById('profileNameInput').value.trim();
    const phone = document.getElementById('profilePhoneInput').value.trim();

    if (name.length < 2) {
        ELIPS.toast('Nama lengkap minimal 2 karakter');
        return;
    }

    const result = ELIPS.updateUser(currentStudent.id, { name: name, phone: phone });
    if (!result.ok) {
        ELIPS.toast(result.message);
        return;
    }

    currentStudent = result.data;
    fillProfile(currentStudent);
    ELIPS.toast('Profil berhasil diperbarui');
}

function savePassword(event) {
    event.preventDefault();
    if (!(ELIPS.api && ELIPS.api.enabled)) {
        ELIPS.toast('Ubah sandi memerlukan koneksi ke server.');
        return;
    }
    const cur = document.getElementById('pfPwCurrent');
    const next = document.getElementById('pfPwNew');
    const conf = document.getElementById('pfPwConfirm');
    if (!cur.value) { ELIPS.toast('Isi sandi lama.'); cur.focus(); return; }
    if (!ELIPS.passwordRules.allValid(next.value)) { ELIPS.toast('Sandi baru belum memenuhi semua aturan.'); next.focus(); return; }
    if (next.value !== conf.value) { ELIPS.toast('Konfirmasi sandi tidak sama.'); conf.focus(); return; }
    const result = ELIPS.api.call('account.password', { currentPassword: cur.value, newPassword: next.value });
    if (!result.ok) { ELIPS.toast(result.message); return; }
    cur.value = '';
    next.value = '';
    conf.value = '';
    next.dispatchEvent(new Event('input'));
    ELIPS.toast(result.message || 'Sandi berhasil diubah');
}

// ---------- Ringkasan aktivitas ----------

const SPF_STATE = {
    'locked': { label: 'Belum Dibuka', className: 'badge-warning', icon: 'bi-lock-fill' },
    'certified': { label: 'Sertifikat Terbit', className: 'badge-success', icon: 'bi-patch-check-fill' },
    'completed': { label: 'Selesai', className: 'badge-success', icon: 'bi-check-circle-fill' },
    'awaiting-grade': { label: 'Menunggu Penilaian', className: 'badge-warning', icon: 'bi-hourglass-split' },
    'learning': { label: 'Sedang Belajar', className: 'badge-warning', icon: 'bi-play-circle' },
    'not-started': { label: 'Belum Dimulai', className: 'badge-primary', icon: 'bi-circle' }
};

function spfEmpty(text) {
    return '<p class="spf-empty">' + ELIPS.escapeHtml(text) + '</p>';
}

function spfBar(percent, done) {
    const pct = Math.max(0, Math.min(100, Number(percent) || 0));
    return '<div class="spf-bar' + (done ? ' spf-bar--done' : '') + '"><span style="width:' + pct + '%"></span></div>';
}

function fillStats(student) {
    const overview = ELIPS.getStudentCourseOverview(student.id).filter(function (item) {
        return item.enrollment.status === 'active';
    });
    const completedLessons = overview.reduce(function (sum, item) { return sum + item.progress.completed; }, 0);

    document.getElementById('statCourses').textContent = overview.length;
    document.getElementById('statLessons').textContent = completedLessons;
    document.getElementById('statCertificates').textContent = ELIPS.getPublishedCertificatesByStudent(student.id).length;
}

function renderCourses(student) {
    const esc = ELIPS.escapeHtml;
    const box = document.getElementById('spfCourses');
    const overview = ELIPS.getStudentCourseOverview(student.id).filter(function (item) {
        return item.enrollment.status === 'active';
    });
    if (!overview.length) {
        box.innerHTML = spfEmpty('Belum ada kursus yang ditugaskan. Hubungi Admin untuk mendapatkan penugasan kursus.');
        return;
    }
    box.innerHTML = overview.map(function (item) {
        const course = item.course;
        const progress = item.progress;
        const state = SPF_STATE[item.state] || SPF_STATE['not-started'];
        const title = course.status === 'published'
            ? '<a href="../learning.php?id=' + Number(course.id) + '" class="spf-item-title">' + esc(course.title) + '</a>'
            : '<span class="spf-item-title">' + esc(course.title) + '</span>';
        return '<article class="spf-item">'
            + '<div class="spf-item-main">' + title
            + '<div class="spf-sub">' + progress.percentage + '% · ' + progress.completed + '/' + progress.total + ' pelajaran</div>'
            + spfBar(progress.percentage, progress.percentage >= 100) + '</div>'
            + '<span class="badge ' + state.className + '"><i class="bi ' + state.icon + '"></i> ' + state.label + '</span>'
            + '</article>';
    }).join('');
}

function renderCertificates(student) {
    const esc = ELIPS.escapeHtml;
    const box = document.getElementById('spfCerts');
    let certificates = [];
    if (ELIPS.api && ELIPS.api.enabled) {
        const result = ELIPS.api.call('cert.mine', {});
        if (result.ok && result.data) certificates = result.data.certificates || [];
    }
    if (certificates.length) {
        document.getElementById('statCertificates').textContent = certificates.length;
    }
    if (!certificates.length) {
        box.innerHTML = spfEmpty('Belum ada sertifikat terbit. Sertifikat muncul setelah instruktur memberi nilai dan Admin menyetujui penerbitannya.');
        return;
    }
    box.innerHTML = certificates.slice(0, 3).map(function (cert) {
        return '<article class="spf-item">'
            + '<div class="spf-item-main"><span class="spf-item-title">' + esc(cert.course || '-') + '</span>'
            + '<div class="spf-sub spf-mono">' + esc(cert.number || '-') + '</div></div>'
            + '<a href="../certificate-view.php?id=' + Number(cert.id) + '" class="btn btn-ghost spf-small"><i class="bi bi-eye"></i> Lihat</a>'
            + '</article>';
    }).join('');
}

function renderAttendance() {
    const esc = ELIPS.escapeHtml;
    const box = document.getElementById('spfAttendance');
    const result = ELIPS.getMyAttendanceRecap();
    if (!result || !result.ok) {
        box.innerHTML = spfEmpty((result && result.message) || 'Rekap kehadiran belum tersedia.');
        return;
    }
    const classes = (result.data && result.data.classes) || [];
    const rows = classes.map(function (recap) {
        const student = recap.students && recap.students[0];
        if (!student) return '';
        const pct = Number(student.percentage) || 0;
        const badgeClass = pct >= 75 ? 'badge-success' : (pct >= 50 ? 'badge-warning' : 'badge-danger');
        return '<article class="spf-item">'
            + '<div class="spf-item-main"><span class="spf-item-title">' + esc(recap.className) + '</span>'
            + '<div class="spf-sub">' + (Number(student.presentJp) || 0) + ' / ' + (Number(student.requiredJp) || 0) + ' JP wajib</div>'
            + spfBar(pct, pct >= 75) + '</div>'
            + '<span class="badge ' + badgeClass + '">' + pct + '% kehadiran</span>'
            + '</article>';
    }).filter(Boolean);
    box.innerHTML = rows.length ? rows.join('') : spfEmpty('Belum ada kelas dengan jadwal presensi untuk akun Anda.');
}

function renderBilling() {
    const esc = ELIPS.escapeHtml;
    const box = document.getElementById('spfBilling');
    if (!(ELIPS.api && ELIPS.api.enabled)) {
        box.innerHTML = spfEmpty('Tagihan memerlukan koneksi ke server.');
        return;
    }
    const result = ELIPS.api.call('payment.mine', {});
    const invoices = result.ok && result.data ? (result.data.invoices || []) : [];
    if (!invoices.length) {
        box.innerHTML = spfEmpty('Belum ada tagihan.');
        return;
    }
    const rp = function (n) { return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID'); };
    box.innerHTML = invoices.slice(0, 3).map(function (inv) {
        const paid = inv.status === 'paid';
        const pct = inv.amountDue > 0 ? Math.round(inv.amountPaid / inv.amountDue * 100) : 0;
        return '<article class="spf-item">'
            + '<div class="spf-item-main"><span class="spf-item-title">' + esc(inv.courseTitle) + '</span>'
            + '<div class="spf-sub">Total ' + rp(inv.amountDue) + ' · Terbayar ' + rp(inv.amountPaid) + '</div>'
            + (inv.pendingCount > 0 ? '<div class="spf-sub">' + Number(inv.pendingCount) + ' bukti pembayaran sedang diverifikasi admin.</div>' : '')
            + spfBar(pct, paid) + '</div>'
            + '<span class="badge ' + (paid ? 'badge-success' : 'badge-warning') + '">' + (paid ? 'Lunas' : 'Belum lunas') + '</span>'
            + '</article>';
    }).join('');
}