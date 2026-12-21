// ============================================================
// ELIPS LMS - ui.js
// Perilaku UI bersama: navigasi mobile, sidebar dashboard,
// katalog beranda, login, logout, dan style toast.
// ============================================================

(function (ELIPS) {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        // Mobile navigation
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', function () {
                navMenu.classList.toggle('active');
            });
        }

        // Session-aware navigation (public pages & mobile menu)
        const sessionUser = ELIPS.getSessionUser();
        if (sessionUser) {
            const dashboardPath = ELIPS.dashboardPathForRole(sessionUser.role);
            const authActions = document.querySelector('.nav-actions, .lp-nav-actions');
            if (authActions && authActions.querySelector('a[href$="login.php"]')) {
                authActions.innerHTML = [
                    '<a href="' + dashboardPath + '" class="btn btn-ghost"><i class="bi bi-speedometer2"></i> Dashboard</a>',
                    '<a href="' + ELIPS.basePathPrefix() + 'index.php" class="btn btn-outline" data-logout>Keluar</a>'
                ].join('');
            }

            if (navMenu && !navMenu.querySelector('[data-session-link]')) {
                const dashboardLink = document.createElement('a');
                dashboardLink.href = dashboardPath;
                dashboardLink.className = 'nav-link mobile-session-link';
                dashboardLink.setAttribute('data-session-link', '1');
                dashboardLink.textContent = 'Dashboard';

                const logoutLink = document.createElement('a');
                logoutLink.href = ELIPS.basePathPrefix() + 'index.php';
                logoutLink.className = 'nav-link mobile-session-link';
                logoutLink.setAttribute('data-session-link', '1');
                logoutLink.setAttribute('data-logout', '1');
                logoutLink.textContent = 'Keluar';

                navMenu.appendChild(dashboardLink);
                navMenu.appendChild(logoutLink);
            }
        }

        // Dashboard sidebar (mobile drawer)
        const dashboardLayout = document.querySelector('.dashboard-layout');
        const dashboardSidebar = dashboardLayout ? dashboardLayout.querySelector('.dashboard-sidebar') : null;
        if (dashboardLayout && dashboardSidebar && !document.getElementById('dashboardSidebarToggle')) {
            const sidebarButton = document.createElement('button');
            sidebarButton.type = 'button';
            sidebarButton.id = 'dashboardSidebarToggle';
            sidebarButton.className = 'dashboard-sidebar-toggle';
            sidebarButton.setAttribute('aria-label', 'Buka menu navigasi');
            sidebarButton.setAttribute('aria-expanded', 'false');
            sidebarButton.innerHTML = '<i class="bi bi-list"></i>';

            const backdrop = document.createElement('div');
            backdrop.className = 'dashboard-sidebar-backdrop';

            dashboardLayout.appendChild(sidebarButton);
            dashboardLayout.appendChild(backdrop);

            function setSidebarOpen(open) {
                dashboardSidebar.classList.toggle('active', open);
                backdrop.classList.toggle('active', open);
                sidebarButton.setAttribute('aria-expanded', open ? 'true' : 'false');
                sidebarButton.innerHTML = '<i class="bi ' + (open ? 'bi-x-lg' : 'bi-list') + '"></i>';
            }

            sidebarButton.addEventListener('click', function () {
                setSidebarOpen(!dashboardSidebar.classList.contains('active'));
            });
            backdrop.addEventListener('click', function () {
                setSidebarOpen(false);
            });
            dashboardSidebar.querySelectorAll('a').forEach(function (link) {
                link.addEventListener('click', function () {
                    if (window.innerWidth <= 968) setSidebarOpen(false);
                });
            });
            window.addEventListener('resize', function () {
                if (window.innerWidth > 968) setSidebarOpen(false);
            });
        }

        // Learning sidebar
        const sidebarToggle = document.getElementById('sidebarToggle');
        const learningSidebar = document.getElementById('learningSidebar');
        if (sidebarToggle && learningSidebar) {
            sidebarToggle.addEventListener('click', function () {
                learningSidebar.classList.toggle('active');
            });
            document.addEventListener('click', function (e) {
                if (window.innerWidth <= 968 && !learningSidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
                    learningSidebar.classList.remove('active');
                }
            });
        }

        // Homepage course catalog (published only)
        const coursesGrid = document.getElementById('coursesGrid');
        if (coursesGrid) {
            const user = ELIPS.getCurrentUser();
            const enrollments = user ? ELIPS.getEnrollmentsByStudent(user.id) : [];
            coursesGrid.innerHTML = '';
            // Urutkan kartu dari tanggal mulai terdekat; tanpa tanggal diletakkan di akhir.
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const todayStamp = today.getTime();

            function startDateStamp(course) {
                const raw = course && course.startDate ? String(course.startDate).trim() : '';
                if (!raw) return null;
                // Terima YYYY-MM-DD (dengan atau tanpa waktu) dan format Date yang valid.
                const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
                let d;
                if (m) {
                    d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
                } else {
                    d = new Date(raw);
                    if (!isNaN(d.getTime())) d = new Date(d.getFullYear(), d.getMonth(), d.getDate());
                }
                if (isNaN(d.getTime())) return null;
                return d.getTime();
            }

            const published = ELIPS.getCourses()
                .filter(function (c) {
                    if (c.status !== 'published') return false;
                    // Kuota semua kelas yang dibuka sudah penuh: kartu tidak ditampilkan.
                    // Pengecualian: siswa yang sudah ditugaskan ke kursus itu tetap melihatnya.
                    if (c.seatsFull === true && !enrollments.some(function (e) { return e.courseId === c.id; })) return false;
                    // Pengunjung belum login: kursus tanpa kelas yang dibuka tidak ditampilkan.
                    if (!user && c.openClasses === 0) return false;
                    // Sembunyikan kursus yang sudah berjalan (tanggal mulai sudah lewat).
                    const stamp = startDateStamp(c);
                    if (stamp !== null && stamp < todayStamp) return false;
                    return true;
                })
                .map(function (course) { return { course: course, stamp: startDateStamp(course) }; })
                .sort(function (a, b) {
                    function group(item) {
                        if (item.stamp === null) return 2;
                        return item.stamp >= todayStamp ? 0 : 1;
                    }
                    const groupA = group(a);
                    const groupB = group(b);
                    if (groupA !== groupB) return groupA - groupB;
                    if (groupA === 2) return 0;
                    // Yang sudah lewat diurutkan dari paling baru, tanpa tanggal di akhir.
                    return groupA === 1 ? b.stamp - a.stamp : a.stamp - b.stamp;
                })
                .map(function (item) { return item.course; });

            if (published.length === 0) {
                coursesGrid.innerHTML = '<p style="color: var(--text-secondary);">Belum ada kursus yang dipublikasikan.</p>';
            }

            // Gambar kartu: pakai course.image bila ada, jika tidak gunakan
            // foto sementara dari internet (sama dengan data seeder PHP).
            const dummyImages = [
                'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&h=400&q=80',
                'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=600&h=400&q=80',
                'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=600&h=400&q=80',
                'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&h=400&q=80'
            ];
            const calendarIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Tanggal mulai"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M3 10h18M8 3v4M16 3v4"></path></svg>';
            const boardIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Jumlah pertemuan"><path d="M3 4h18v12H3z"></path><path d="M12 16v4M8 20h8"></path></svg>';
            const pinIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Lokasi"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
            const quotaIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Kuota"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
            const rupiah = function (n) { return 'Rp ' + Number(n).toLocaleString('id-ID'); };
            // Cadangan bila server belum mengirim locationShort (nama kecamatan cabang): satu kata terakhir nama.
            // "Elips Academy Candi, Elips Academy Gubeng" -> "Candi, Gubeng".
            function shortLocationName(raw) {
                var out = [];
                String(raw || '').split(',').forEach(function (part) {
                    var words = part.trim().split(/\s+/).filter(Boolean);
                    var last = words.length ? words[words.length - 1] : '';
                    if (last && out.indexOf(last) === -1) out.push(last);
                });
                return out.join(', ');
            }
            // "2026-12-20" dibaca sebagai tanggal LOKAL (bukan UTC) agar tidak bergeser sehari.
            function parseLocalDate(value) {
                if (!value) return null;
                var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));
                if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
                var d = new Date(value);
                return isNaN(d.getTime()) ? null : d;
            }
            function daysLeftText(startDate) {
                var start = parseLocalDate(startDate);
                if (!start) return '';
                var now = new Date(); now.setHours(0, 0, 0, 0);
                var diff = Math.round((start.getTime() - now.getTime()) / 86400000);
                if (diff > 0) return diff + ' hari lagi';
                if (diff === 0) return 'Mulai hari ini';
                return 'Sudah berjalan';
            }

            published.forEach(function (course, index) {
                const modules = ELIPS.getModulesByCourse(course.id).length;
                const lessons = ELIPS.getLessonsByCourse(course.id).length;
                const isEnrolled = enrollments.some(function (e) { return e.courseId === course.id; });

                // Data kartu dari server: locationShort (nama kecamatan cabang), startDate,
                // quota, meetings/sessionCount, price, discountPrice, image.
                const locationShort = course.locationShort || shortLocationName(course.location);
                const image = course.image || dummyImages[index % dummyImages.length];

                const metaParts = [];
                if (locationShort) {
                    metaParts.push('<span class="lp-meta-lokasi">' + pinIcon + ELIPS.escapeHtml(locationShort) + '</span>');
                }
                const startDate = parseLocalDate(course.startDate);
                if (startDate) {
                    const sisa = daysLeftText(course.startDate);
                    metaParts.push('<span class="lp-meta-start">' + calendarIcon + '<span class="lp-meta-start-txt"><span>' + startDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + '</span>' + (sisa ? '<small class="lp-meta-sisa">' + ELIPS.escapeHtml(sisa) + '</small>' : '') + '</span></span>');
                }
                const meetings = Number(course.meetings) || Number(course.sessionCount) || 0;
                if (meetings > 0) {
                    metaParts.push('<span>' + boardIcon + meetings + ' pertemuan</span>');
                } else if (!startDate && modules > 0) {
                    // Tanpa jadwal: tampilkan jumlah modul dan pelajaran sebagai gantinya.
                    metaParts.push('<span>' + boardIcon + modules + ' modul, ' + lessons + ' pelajaran</span>');
                }
                const quota = Number(course.quota || course.classQuota || 0);
                if (quota > 0) {
                    metaParts.push('<span>' + quotaIcon + 'Kuota ' + quota + '</span>');
                }

                let priceHtml = '';
                const price = Number(course.price) || 0;
                const discountPrice = Number(course.discountPrice) || 0;
                if (price > 0 && discountPrice > 0 && discountPrice < price) {
                    const percent = Math.round((1 - discountPrice / price) * 100);
                    priceHtml = '<div class="lp-price"><div class="lp-price-col"><span class="lp-price-old">' + rupiah(price) +
                        '</span><span class="lp-price-now">' + rupiah(discountPrice) + '</span></div><span class="lp-badge">-' + percent + '%</span></div>';
                } else if (price > 0) {
                    priceHtml = '<div class="lp-price"><div class="lp-price-col"><span class="lp-price-now">' + rupiah(price) + '</span></div></div>';
                }

                const card = document.createElement('article');
                card.className = 'lp-card';
                // Filter lokasi di landing.js memakai nilai ini, jadi pilihannya "Candi", "Buduran", "Gubeng".
                if (locationShort) card.setAttribute('data-lokasi', locationShort);
                card.innerHTML = [
                    '<div class="lp-card-media">',
                    '  <img src="' + ELIPS.escapeHtml(image) + '" alt="" loading="lazy" width="600" height="400">',
                    course.category ? '  <span class="lp-chip">' + ELIPS.escapeHtml(course.category) + '</span>' : '',
                    '</div>',
                    '<div class="lp-card-body">',
                    '  <h3 class="lp-card-title">' + ELIPS.escapeHtml(course.title) + '</h3>',
                    metaParts.length ? '  <div class="lp-card-meta">' + metaParts.join('') + '</div>' : '',
                    priceHtml,
                    isEnrolled ? '  <span class="badge badge-success" style="align-self: flex-start;">Ditugaskan</span>' : '',
                    '  <a class="lp-btn lp-btn-slide" href="course-detail.php?id=' + course.id + '" aria-label="Lihat detail ' + ELIPS.escapeHtml(course.title) + '">',
                    '    <span class="lp-slide-txt"><span class="lp-slide-in"><span>Lihat Detail</span><span aria-hidden="true">Selengkapnya</span></span></span>',
                    '  </a>',
                    '</div>'
                ].join('');
                coursesGrid.appendChild(card);
            });
        }

        // Login handler: email + password diverifikasi melalui API CRUD.
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            const emailInput = document.getElementById('email');
            const passwordInput = document.getElementById('password');
            const rememberInput = document.getElementById('remember');
            const loginError = document.getElementById('loginError');

            function clearLoginError() {
                if (!loginError) return;
                loginError.textContent = '';
                loginError.hidden = true;
            }

            loginForm.addEventListener('submit', function (e) {
                e.preventDefault();
                clearLoginError();

                const email = (emailInput ? emailInput.value : '').trim().toLowerCase();
                const password = passwordInput ? passwordInput.value : '';

                const result = ELIPS.authenticateUser(email, password, {
                    remember: rememberInput ? rememberInput.checked : false
                });
                if (!result.ok) {
                    if (loginError) {
                        loginError.textContent = result.message;
                        loginError.hidden = false;
                        if (emailInput) emailInput.focus();
                    } else {
                        ELIPS.toast(result.message);
                    }
                    return;
                }

                const user = result.data;
                ELIPS.setCurrentUser(user.id);
                ELIPS.toast('Berhasil masuk sebagai ' + user.name);
                if (user.role === 'admin') {
                    window.location.href = 'admin/dashboard.php';
                } else if (user.role === 'instruktur') {
                    window.location.href = 'instructor/dashboard.php';
                } else if (user.role === 'karyawan') {
                    window.location.href = 'employee/shared/dashboard.php';
                } else {
                    window.location.href = 'student/dashboard.php';
                }
            });

            [emailInput, passwordInput].forEach(function (input) {
                if (input) input.addEventListener('input', clearLoginError);
            });

            // Tampilkan/sembunyikan password.
            const togglePassword = loginForm.querySelector('[data-toggle-password]');
            if (togglePassword && passwordInput) {
                togglePassword.addEventListener('click', function () {
                    const show = passwordInput.type === 'password';
                    passwordInput.type = show ? 'text' : 'password';
                    togglePassword.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
                    togglePassword.setAttribute('aria-pressed', show ? 'true' : 'false');
                    togglePassword.innerHTML = '<i class="bi bi-' + (show ? 'eye-slash' : 'eye') + '" aria-hidden="true"></i>';
                });
            }

            // Klik akun demo mengisi kredensial secara otomatis.
            document.querySelectorAll('[data-demo-email]').forEach(function (button) {
                button.addEventListener('click', function () {
                    if (emailInput) emailInput.value = button.getAttribute('data-demo-email') || '';
                    if (passwordInput) passwordInput.value = 'elips123';
                    clearLoginError();
                    if (passwordInput) passwordInput.focus();
                });
            });
        }

        // Logout links
        document.querySelectorAll('[data-logout]').forEach(function (link) {
            link.addEventListener('click', function () {
                ELIPS.logout();
                window.location.href = link.getAttribute('href') || 'index.php';
            });
        });

        // Toast keyframes (once)
        if (!document.getElementById('elipsToastStyles')) {
            const style = document.createElement('style');
            style.id = 'elipsToastStyles';
            style.textContent = [
                '@keyframes elipsSlideUp { from { opacity: 0; transform: translateX(-50%) translateY(1rem); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }',
                '@keyframes elipsSlideDown { from { opacity: 1; transform: translateX(-50%) translateY(0); } to { opacity: 0; transform: translateX(-50%) translateY(1rem); } }',
                '.learning-lesson.locked { opacity: .55; cursor: not-allowed; }',
                '.learning-lesson.locked:hover { background: transparent; color: var(--text-secondary); }',
                '.form-hint { color: var(--text-secondary); font-size: 0.8125rem; }'
            ].join('\n');
            document.head.appendChild(style);
        }
    });
})(window.ELIPS);