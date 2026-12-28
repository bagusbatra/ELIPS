// Direktori: assets/js/pages/student/certificates.js
// ELIPS LMS - skrip halaman student/certificates.php
// Sertifikat terbaru tampil besar (tab Depan/Belakang), sisanya sebagai kartu.
// URL relatif terhadap halaman.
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

    const heroEl = document.getElementById('certHero');
    const othersSection = document.getElementById('certOthersSection');
    const othersEl = document.getElementById('certOthers');
    const emptySection = document.getElementById('certificatesEmpty');
    const accountInfo = document.getElementById('studentAccountInfo');
    const esc = ELIPS.escapeHtml;

    function fileUrl(id, format, side) {
        return ELIPS.api.base + '?action=certificate.file&id=' + Number(id) + '&format=' + format + (side ? '&side=' + side : '');
    }

    function fmtNum(n) {
        return String(Math.round(n * 10) / 10).replace('.', ',');
    }

    function gradeText(cert) {
        const label = cert.predicateLabel || '-';
        return cert.averageLetter ? label + ' · ' + cert.averageLetter : label;
    }

    // Program yang tagihannya belum lunas: sertifikat dikunci (server juga menolak
    // penerbitannya selama belum lunas). Mengembalikan daftar judul kursus.
    function lockedCourses() {
        if (!(ELIPS.api && ELIPS.api.enabled)) return [];
        const result = ELIPS.api.call('payment.mine', {});
        if (!result.ok || !result.data) return [];
        const ids = (result.data.certificateLockedCourseIds || []).map(Number);
        const titles = {};
        (result.data.invoices || []).forEach(function (inv) {
            if (inv.status !== 'paid' && ids.indexOf(Number(inv.courseId)) !== -1) {
                titles[Number(inv.courseId)] = inv.courseTitle || 'Kursus #' + inv.courseId;
            }
        });
        return ids.map(function (id) { return titles[id] || 'Kursus #' + id; });
    }

    // Pratinjau memakai JPG dari endpoint berkas; bila gagal dimuat, tampilkan pesan.
    function bindFrame(frame, src) {
        const img = frame.querySelector('img');
        frame.classList.remove('is-error');
        frame.classList.add('is-loading');
        img.onload = function () { frame.classList.remove('is-loading'); };
        img.onerror = function () { frame.classList.remove('is-loading'); frame.classList.add('is-error'); };
        img.src = src;
    }

    function frameHtml(cert, side, lazy) {
        const alt = (side === 'back' ? 'Transkrip nilai ' : 'Sertifikat ') + (cert.course || '');
        return '<div class="sct-frame is-loading"><img alt="' + esc(alt) + '"' + (lazy ? ' loading="lazy"' : '') + '>' +
            '<span class="sct-frame-msg">Pratinjau belum dapat dimuat. Gunakan tombol Lihat atau PDF.</span></div>';
    }

    function actionsHtml(cert) {
        return [
            '<div class="sct-actions-top">',
            '  <a href="../certificate-view?id=' + Number(cert.id) + '" class="btn btn-primary"><i class="bi bi-eye"></i> Lihat</a>',
            '  <a href="../verify-certificate?c=' + encodeURIComponent(cert.token) + '" class="btn btn-ghost sct-icon-btn" title="Verifikasi" aria-label="Verifikasi sertifikat ' + esc(cert.course || '') + '"><i class="bi bi-patch-check"></i></a>',
            '</div>',
            '<div class="sct-actions-dl">',
            '  <a href="' + fileUrl(cert.id, 'pdf') + '" class="btn btn-ghost"><i class="bi bi-file-earmark-pdf"></i> PDF</a>',
            '  <a href="' + fileUrl(cert.id, 'jpg', 'front') + '" class="btn btn-ghost"><i class="bi bi-file-earmark-image"></i> JPG</a>',
            '  <a href="' + fileUrl(cert.id, 'png', 'front') + '" class="btn btn-ghost"><i class="bi bi-file-earmark-image"></i> PNG</a>',
            '</div>'
        ].join('');
    }

    function renderHero(cert) {
        const issued = cert.issuedAt ? ELIPS.formatDate(cert.issuedAt) : '-';
        const avg = Math.round(cert.average || 0);
        const pct = Math.max(0, Math.min(100, avg));
        heroEl.innerHTML = [
            '<div class="sct-hero-media">',
            '  <div class="sct-seg" role="group" aria-label="Sisi sertifikat">',
            '    <button type="button" class="sct-seg-btn is-on" data-side="front" aria-pressed="true">Depan</button>',
            '    <button type="button" class="sct-seg-btn" data-side="back" aria-pressed="false">Belakang (transkrip)</button>',
            '  </div>',
            frameHtml(cert, 'front', false),
            '</div>',
            '<div class="sct-hero-info">',
            '  <div class="sct-eyebrow"><span class="badge badge-success"><i class="bi bi-patch-check-fill"></i> Terbit</span><span>SERTIFIKAT TERBARU</span></div>',
            '  <h2 class="sct-hero-title">' + esc(cert.course || '-') + '</h2>',
            '  <div class="sct-number">' + esc(cert.number || '-') + '</div>',
            '  <div class="sct-score">',
            '    <div class="sct-ring" style="--p:' + pct + '"><b>' + avg + '</b></div>',
            '    <div class="sct-score-text">',
            '      <div class="sct-pred">' + esc(gradeText(cert)) + '</div>',
            '      <div class="sct-sub">' + esc(fmtNum(Number(cert.totalJp) || 0)) + ' JP · terbit ' + esc(issued) + '</div>',
            '      <div class="sct-sub">Berlaku s/d ' + esc(cert.validText || '-') + '</div>',
            '    </div>',
            '  </div>',
            '  <div class="sct-actions">' + actionsHtml(cert) + '</div>',
            '  <p class="sct-note">Setiap sertifikat memuat kode QR. Siapa pun dapat memeriksa keasliannya lewat halaman verifikasi.</p>',
            '</div>'
        ].join('');

        const frame = heroEl.querySelector('.sct-frame');
        bindFrame(frame, fileUrl(cert.id, 'jpg', 'front'));
        heroEl.querySelectorAll('.sct-seg-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const side = btn.getAttribute('data-side');
                heroEl.querySelectorAll('.sct-seg-btn').forEach(function (b) {
                    const on = b === btn;
                    b.classList.toggle('is-on', on);
                    b.setAttribute('aria-pressed', on ? 'true' : 'false');
                });
                const img = frame.querySelector('img');
                img.alt = (side === 'back' ? 'Transkrip nilai ' : 'Sertifikat ') + (cert.course || '');
                bindFrame(frame, fileUrl(cert.id, 'jpg', side));
            });
        });
    }

    function miniHtml(cert) {
        const issued = cert.issuedAt ? ELIPS.formatDate(cert.issuedAt) : '-';
        return [
            '<article class="sct-mini">',
            '  <div class="sct-mini-thumb">' + frameHtml(cert, 'front', true) + '</div>',
            '  <div class="sct-mini-body">',
            '    <span class="badge badge-success"><i class="bi bi-patch-check-fill"></i> Terbit</span>',
            '    <h3 class="sct-mini-title">' + esc(cert.course || '-') + '</h3>',
            '    <div class="sct-number">' + esc(cert.number || '-') + '</div>',
            '    <div class="sct-sub">' + esc(gradeText(cert)) + ' · ' + Math.round(cert.average || 0) + ' · ' + esc(issued) + '</div>',
            '    <div class="sct-mini-actions">',
            '      <a href="../certificate-view?id=' + Number(cert.id) + '" class="btn btn-primary"><i class="bi bi-eye"></i> Lihat</a>',
            '      <a href="' + fileUrl(cert.id, 'pdf') + '" class="btn btn-ghost"><i class="bi bi-file-earmark-pdf"></i> PDF</a>',
            '      <a href="' + fileUrl(cert.id, 'jpg', 'front') + '" class="btn btn-ghost" title="Unduh JPG" aria-label="Unduh JPG ' + esc(cert.course || '') + '"><i class="bi bi-file-earmark-image"></i></a>',
            '      <a href="../verify-certificate?c=' + encodeURIComponent(cert.token) + '" class="btn btn-ghost sct-icon-btn" title="Verifikasi" aria-label="Verifikasi sertifikat ' + esc(cert.course || '') + '"><i class="bi bi-patch-check"></i></a>',
            '    </div>',
            '  </div>',
            '</article>'
        ].join('');
    }

    function renderStats(certificates, lockedCount) {
        const n = certificates.length;
        document.getElementById('statPublished').textContent = n;
        document.getElementById('statLocked').textContent = lockedCount;
        if (n === 0) {
            document.getElementById('statAverage').textContent = '-';
            document.getElementById('statJp').textContent = '0';
            return;
        }
        const sum = certificates.reduce(function (acc, c) { return acc + (Number(c.average) || 0); }, 0);
        const jp = certificates.reduce(function (acc, c) { return acc + (Number(c.totalJp) || 0); }, 0);
        document.getElementById('statAverage').textContent = Math.round(sum / n);
        document.getElementById('statJp').textContent = fmtNum(jp);
    }

    let certOthersPage = 1;

    function renderCertificates() {
        const locked = lockedCourses();
        const result = ELIPS.api && ELIPS.api.enabled ? ELIPS.api.call('cert.mine', {}) : { ok: false };
        const certificates = result.ok && result.data ? (result.data.certificates || []) : [];

        const lockNotice = document.getElementById('certLockNotice');
        if (lockNotice) {
            lockNotice.style.display = locked.length ? 'flex' : 'none';
            document.getElementById('certLockCourses').textContent = locked.join(', ');
        }

        renderStats(certificates, locked.length);

        heroEl.style.display = 'none';
        othersSection.style.display = 'none';
        emptySection.style.display = 'none';
        heroEl.innerHTML = '';
        othersEl.innerHTML = '';

        if (certificates.length === 0) {
            accountInfo.textContent = 'Masuk sebagai: ' + (student.name || '-') +
                (student.email ? ' (' + student.email + ')' : '') + '.';
            emptySection.style.display = 'block';
            return;
        }

        // cert.mine mengurutkan dari yang terbaru: yang pertama jadi sorotan.
        renderHero(certificates[0]);
        heroEl.style.display = 'grid';

        const rest = certificates.slice(1);
        const ids = rest.map(function (c) { return c.id; });
        const paged = ELIPS.pagination ? ELIPS.pagination.dataList('certificates', {
            ids: ids, orderIds: ids, page: certOthersPage, pageSize: 20, localItems: rest
        }) : { items: rest.slice((certOthersPage - 1) * 20, certOthersPage * 20), pagination: { page: certOthersPage, pageSize: 20, total: rest.length, totalPages: Math.max(1, Math.ceil(rest.length / 20)) } };
        const pageRest = paged.items || [];
        certOthersPage = (paged.pagination && paged.pagination.page) || certOthersPage;
        if (ELIPS.pagination) ELIPS.pagination.render('certOthersPager', paged.pagination, function (next) {
            certOthersPage = next;
            renderCertificates();
        });
        if (pageRest.length) {
            othersEl.innerHTML = pageRest.map(miniHtml).join('');
            othersEl.querySelectorAll('.sct-frame').forEach(function (frame, idx) {
                bindFrame(frame, fileUrl(pageRest[idx].id, 'jpg', 'front'));
            });
            othersSection.style.display = 'block';
        } else {
            othersSection.style.display = 'none';
        }
    }

    renderCertificates();

    // Segarkan otomatis ketika Admin menyetujui sertifikat dari tab lain
    // atau ketika halaman dipulihkan dari cache (tombol Back).
    window.addEventListener('storage', function (event) {
        if (!event.key || event.key === ELIPS.KEYS.session) {
            window.location.reload();
            return;
        }
        if (event.key.indexOf('elips_') === 0) renderCertificates();
    });
    window.addEventListener('pageshow', function (event) {
        if (event.persisted) renderCertificates();
    });
    document.addEventListener('visibilitychange', function () {
        if (!document.hidden) renderCertificates();
    });
});