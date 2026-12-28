// Direktori: assets/js/pages/admin/users.js
// ELIPS LMS - skrip halaman admin/users.php
// Diekstrak dari inline <script>; URL relatif terhadap halaman.
let editingUserId = null;
let assigningInstructorId = null;
let passwordRequests = {};
let currentResetRequest = null;
let userActivity = {};
const DORMANT_DAYS = 60;

function loadUserActivity() {
    userActivity = {};
    if (!(ELIPS.api && ELIPS.api.enabled)) return;
    const result = ELIPS.api.call('user.activity', {});
    if (result.ok && result.data) userActivity = result.data;
}

function daysSince(iso) {
    const t = Date.parse(iso);
    return isNaN(t) ? null : Math.floor((Date.now() - t) / 86400000);
}

function relativeLogin(iso) {
    const d = daysSince(iso);
    if (d === null) return '';
    if (d <= 0) return 'hari ini';
    if (d === 1) return 'kemarin';
    if (d < 30) return d + ' hari lalu';
    if (d < 365) return Math.floor(d / 30) + ' bulan lalu';
    return Math.floor(d / 365) + ' tahun lalu';
}

function formatLogin(iso) {
    try {
        return new Date(iso).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB';
    } catch (e) { return iso; }
}

/** Akun aktif yang catatan masuk terakhirnya lebih lama dari DORMANT_DAYS. */
function isDormant(user) {
    const act = userActivity[user.id];
    if (!act || user.status !== 'aktif') return false;
    const d = daysSince(act.lastLoginAt);
    return d !== null && d > DORMANT_DAYS;
}

function activityCell(user) {
    const act = userActivity[user.id];
    const created = '<span class="us-date">Daftar ' + ELIPS.escapeHtml(user.createdAt || '-') + '</span>';
    if (!act) return '<div class="us-login us-login-none">Belum ada catatan masuk</div>' + created;
    const warn = isDormant(user) ? ' us-login-warn' : '';
    return '<div class="us-login' + warn + '" title="' + ELIPS.escapeHtml(formatLogin(act.lastLoginAt)) + ' · ' + act.loginCount + 'x masuk">Masuk ' + ELIPS.escapeHtml(relativeLogin(act.lastLoginAt)) + '</div>' + created;
}

function loadPasswordRequests() {
    passwordRequests = {};
    if (!(ELIPS.api && ELIPS.api.enabled)) return;
    const result = ELIPS.api.call('password.requests', {});
    if (!result.ok) return;
    (result.data || []).forEach(function (item) { passwordRequests[item.userId] = item; });
}

function userStatusBadge(status) {
    if (status === 'aktif') return '<span class="badge badge-success">Aktif</span>';
    if (status === 'menunggu') return '<span class="badge badge-pending">Menunggu aktivasi</span>';
    return '<span class="badge badge-warning">Nonaktif</span>';
}

function roleBadge(role) {
    if (role === 'admin') return '<span class="badge badge-danger">Admin</span>';
    if (role === 'instruktur') return '<span class="badge badge-warning">Tentor</span>';
    if (role === 'karyawan') return '<span class="badge badge-indigo">Karyawan</span>';
    return '<span class="badge badge-primary">Peserta</span>';
}

function userRoleLabel(role) {
    if (role === 'admin') return 'Admin';
    if (role === 'instruktur') return 'Tentor';
    if (role === 'karyawan') return 'Karyawan';
    return 'Peserta';
}

function openUserTypeModal() {
    document.getElementById('userTypeModal').style.display = 'flex';
}

function closeUserTypeModal() {
    document.getElementById('userTypeModal').style.display = 'none';
}

function chooseUserRole(role) {
    if (['admin', 'instruktur', 'peserta', 'karyawan'].indexOf(role) === -1) role = 'peserta';
    if (!canAddRole(role)) return;
    closeUserTypeModal();
    if (role === 'instruktur') {
        openTentorModal();
        return;
    }
    if (role === 'karyawan') {
        openKaryawanModal();
        return;
    }
    openUserModal(null, role);
}

// Email sementara akun yang belum aktivasi tidak ditampilkan.
function displayEmail(user) {
    const email = user.email || '';
    if (/@pending\.invalid$/i.test(email)) return '<span class="us-dash">Belum diisi</span>';
    return '<span>' + ELIPS.escapeHtml(email) + '</span>';
}

function isPendingTentor(user) {
    return user.role === 'instruktur' && user.status === 'menunggu';
}

function isPendingKaryawan(user) {
    return user.role === 'karyawan' && user.status === 'menunggu';
}

let userPage = 1;
let userPagination = { page: 1, pageSize: 20, total: 0, totalPages: 1 };

/** Parameter server-side untuk daftar akun (filter Hak Akses, kategori, status, cari). */
function userListParams(all) {
    const p = {
        roles: ['admin', 'instruktur', 'peserta', 'karyawan'].filter(canSeeRole),
        fields: ['name', 'email'],
        page: all ? 1 : userPage,
        pageSize: 20,
        all: !!all
    };
    const filter = {};
    if (activeRole !== 'all') filter.role = activeRole;
    const statusEl = document.getElementById('filterUserStatus');
    const status = statusEl ? statusEl.value : 'all';
    if (['aktif', 'menunggu', 'nonaktif'].indexOf(status) >= 0) filter.status = status;
    if (Object.keys(filter).length) p.filter = filter;
    const qEl = document.getElementById('searchUser');
    const q = qEl ? qEl.value.trim() : '';
    if (q) p.q = q;
    if (status === 'reset') {
        p.ids = Object.keys(passwordRequests);
        if (!p.ids.length) p.ids = ['__none__'];
    } else if (status === 'dormant') {
        p.ids = ELIPS.getUsers().filter(isDormant).map(function (u) { return u.id; });
        if (!p.ids.length) p.ids = ['__none__'];
    }
    return p;
}

function renderUsers() {
    const courses = ELIPS.getCourses();
    const enrollments = ELIPS.getEnrollments();
    loadPasswordRequests();
    loadUserActivity();
    updateUserStats(ELIPS.getUsers());
    userPage = 1;
    loadUserPage(courses, enrollments);
    renderQueue();
}

function loadUserPage(courses, enrollments) {
    const res = ELIPS.pagination
        ? ELIPS.pagination.dataList('users', userListParams(false))
        : { items: [], pagination: { page: 1, pageSize: 20, total: 0, totalPages: 1 } };
    const users = res.items || [];
    userPagination = res.pagination || { page: userPage, pageSize: 20, total: users.length, totalPages: 1 };
    userPage = userPagination.page || userPage;
    renderUserRows(users, courses || ELIPS.getCourses(), enrollments || ELIPS.getEnrollments());
    updateUserCount(users.length, userPagination.total);
}

function renderUserRows(users, courses, enrollments) {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    visibleUserIds = [];

    users.forEach(function (user) {
        const assignedCourses = courses.filter(function (c) { return c.instructorId === user.id; });
        const tr = document.createElement('tr');
        tr.setAttribute('data-role', user.role);
        tr.setAttribute('data-status', user.status || 'aktif');
        tr.setAttribute('data-id', user.id);
        if (passwordRequests[user.id]) tr.setAttribute('data-reset', '1');
        if (isDormant(user)) tr.setAttribute('data-dormant', '1');
        const activeClasses = user.role === 'peserta'
            ? enrollments.filter(function (e) { return e.studentId === user.id && e.status === 'active'; }).length : 0;
        tr.innerHTML = [
            '<td>',
            '  <div class="table-course">',
            '    <div class="dashboard-avatar us-avatar">' + ELIPS.escapeHtml((user.name || 'U').substring(0, 2).toUpperCase()) + '</div>',
            '    <div class="table-course-info">',
            '      <div class="table-course-title">' + ELIPS.escapeHtml(user.name) + '</div>',
            user.role === 'instruktur' ? '      <div class="table-course-meta">' + (isPendingTentor(user) ? 'Belum melengkapi data' : assignedCourses.length + ' kursus diampu') + '</div>' : '',
            (user.role === 'karyawan' && isPendingKaryawan(user)) ? '      <div class="table-course-meta">Belum melengkapi data</div>' : '',
            '    </div>',
            '  </div>',
            '</td>',
            '<td>' + displayEmail(user) + '</td>',
            '<td>' + roleBadge(user.role) + '</td>',
            '<td class="us-col-div">' + (user.role === 'karyawan' && user.division
                ? '<span class="badge badge-lime">' + ELIPS.escapeHtml(ELIPS.divisionLabel(user.division)) + '</span>'
                : '<span class="us-dash">–</span>') + '</td>',
            '<td class="us-col-class">' + (user.role === 'peserta'
                ? '<span class="us-classes' + (activeClasses ? '' : ' is-zero') + '">' + activeClasses + ' kelas aktif</span>'
                : '<span class="us-dash">–</span>') + '</td>',
            '<td>' + userStatusBadge(user.status) + '</td>',
            '<td>' + activityCell(user) + '</td>',
            '<td>',
            '  <div class="us-actions">',
            user.role === 'peserta' && user.status === 'aktif' ? '    <button class="btn btn-ghost us-act" aria-label="Kelas dan penugasan" title="Kelas &amp; penugasan" onclick="openEnrollModal(' + user.id + ')"><i class="bi bi-journal-plus"></i></button>' : '',
            isPendingTentor(user) ? '    <button class="btn btn-primary us-act-text" title="Buat link aktivasi untuk tentor" data-act="tentor-link" onclick="openTentorLink(' + user.id + ')"><i class="bi bi-send"></i> Kirim link</button>' : '',
            isPendingKaryawan(user) ? '    <button class="btn btn-primary us-act-text" title="Buat link aktivasi untuk karyawan" data-act="employee-link" onclick="openKaryawanLink(' + user.id + ')"><i class="bi bi-send"></i> Kirim link</button>' : '',
            user.role === 'instruktur' && !isPendingTentor(user) ? '    <button class="btn btn-ghost us-act" aria-label="Lihat data dan berkas" title="Lihat data dan berkas" data-act="tentor-docs" onclick="openTentorDocs(' + user.id + ')"><i class="bi bi-folder2-open"></i></button>' : '',
            user.role === 'instruktur' && !isPendingTentor(user) ? '    <button class="btn btn-ghost us-act" aria-label="Tugaskan ke kursus" title="Tugaskan ke kursus" onclick="openAssignModal(' + user.id + ')"><i class="bi bi-journal-check"></i></button>' : '',
            (isPendingTentor(user) || isPendingKaryawan(user)) ? '' : '    <button class="btn btn-ghost us-act" aria-label="Ubah pengguna" title="Ubah" onclick="openUserModal(' + user.id + ')"><i class="bi bi-pencil"></i></button>',
            passwordRequests[user.id] ? '    <button class="btn btn-primary us-act-text" title="Siswa meminta reset sandi" onclick="openResetModal(' + user.id + ')"><i class="bi bi-key"></i> Reset Sandi</button>' : '',
            '    <button class="btn btn-ghost us-act" aria-label="Reset perangkat" title="Reset perangkat" onclick="resetUserDevice(' + user.id + ')"><i class="bi bi-phone"></i></button>',
            '    <button class="btn btn-ghost us-act us-act-danger" aria-label="Hapus pengguna" title="Hapus" onclick="deleteUser(' + user.id + ')"><i class="bi bi-trash"></i></button>',
            '  </div>',
            '</td>'
        ].join('');
        tbody.appendChild(tr);
        visibleUserIds.push(Number(user.id));
    });
}

function updateUserCount(shown, total) {
    const label = (CATEGORY_META[activeRole] || CATEGORY_META.all).title.toLowerCase();
    const countEl = document.getElementById('usCount');
    if (countEl) countEl.textContent = total ? total + ' akun' : '0 akun';
    const empty = document.getElementById('usEmpty');
    if (empty) {
        empty.hidden = shown !== 0;
        empty.textContent = total === 0 ? 'Belum ada akun ' + (activeRole === 'all' ? '' : label) + '.' : 'Tidak ada pengguna yang cocok dengan filter.';
    }
    if (window.ELIPS && ELIPS.pagination) {
        ELIPS.pagination.render('usUsersPager', userPagination, function (next) {
            userPage = next;
            loadUserPage();
        });
    }
}

function openUserModal(userId, presetRole) {
    editingUserId = userId || null;
    const title = document.getElementById('userModalTitle');
    document.getElementById('userPassword').value = '';

    if (editingUserId) {
        const user = ELIPS.getUserById(editingUserId);
        title.textContent = 'Edit Pengguna';
        document.getElementById('userName').value = user.name || '';
        document.getElementById('userEmail').value = user.email || '';
        document.getElementById('userPhone').value = user.phone || '';
        document.getElementById('userRole').value = user.role || 'peserta';
        document.getElementById('userDivision').value = user.division || '';
        document.getElementById('userStatus').value = user.status || 'aktif';
    } else {
        const role = presetRole || 'peserta';
        title.textContent = 'Tambah ' + userRoleLabel(role);
        document.getElementById('userName').value = '';
        document.getElementById('userEmail').value = '';
        document.getElementById('userPhone').value = '';
        document.getElementById('userRole').value = role;
        document.getElementById('userDivision').value = '';
        document.getElementById('userStatus').value = 'aktif';
    }
    const me = ELIPS.getSessionUser ? ELIPS.getSessionUser() : null;
    document.getElementById('userRole').disabled = !!(me && me.role === 'karyawan');
    syncDivisionField();
    document.getElementById('userModal').style.display = 'flex';
}

function syncDivisionField() {
    const role = document.getElementById('userRole').value;
    const group = document.getElementById('divisionGroup');
    if (!group) return;
    const show = role === 'karyawan';
    group.style.display = show ? '' : 'none';
    if (!show) document.getElementById('userDivision').value = '';
}

function closeUserModal() {
    document.getElementById('userModal').style.display = 'none';
    editingUserId = null;
}

function saveUser() {
    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim().toLowerCase();
    const phone = document.getElementById('userPhone').value.trim();
    const role = document.getElementById('userRole').value;
    const division = role === 'karyawan' ? document.getElementById('userDivision').value : '';
    const status = document.getElementById('userStatus').value;
    const password = document.getElementById('userPassword').value;

    if (!editingUserId && !password) {
        ELIPS.toast('Password wajib diisi untuk pengguna baru.');
        return;
    }
    if (password && password.length < 8) {
        ELIPS.toast('Password minimal 8 karakter.');
        return;
    }

    const payload = {
        name: name,
        email: email,
        phone: phone,
        role: role,
        division: division,
        status: status,
        password: password || undefined
    };
    const result = editingUserId
        ? ELIPS.updateUser(editingUserId, payload)
        : ELIPS.createUser(payload);

    if (!result.ok) {
        ELIPS.toast(result.message);
        return;
    }

    ELIPS.toast(result.message);
    closeUserModal();
    renderUsers();
}

function deleteUser(id) {
    const user = ELIPS.getUserById(id);
    if (!user) return;
    if (!confirm('Hapus pengguna "' + user.name + '"? Data penugasan terkait juga akan dihapus.')) return;

    const result = ELIPS.deleteUser(id);
    if (!result.ok) {
        ELIPS.toast(result.message);
        return;
    }

    ELIPS.toast(result.message);
    renderUsers();
}

function resetUserDevice(id) {
    const user = ELIPS.getUserById(id);
    if (!user) return;
    if (!confirm('Reset perangkat untuk "' + user.name + '"? Pengguna harus masuk kembali di perangkatnya.')) return;

    const result = ELIPS.resetUserDevice(id);
    ELIPS.toast(result.message);
}

function openAssignModal(instructorId) {
    assigningInstructorId = instructorId;
    const instructor = ELIPS.getUserById(instructorId);
    document.getElementById('assignInstructorName').textContent = instructor ? instructor.name : '-';
    const courses = ELIPS.getCourses();
    const container = document.getElementById('assignCourseList');

    if (courses.length === 0) {
        container.innerHTML = '<span class="us-dash">Belum ada kursus.</span>';
    } else {
        container.innerHTML = courses.map(function (course) {
            const checked = course.instructorId === instructorId ? 'checked' : '';
            const owner = course.instructorId && course.instructorId !== instructorId
                ? '<small class="us-warn"> (saat ini: ' + ELIPS.escapeHtml(course.instructorName || '-') + ')</small>'
                : '';
            return '<label class="us-assign-item">' +
                '<input type="checkbox" value="' + course.id + '" ' + checked + '>' +
                '<span>' + ELIPS.escapeHtml(course.title) + ' <span class="badge ' + (course.status === 'published' ? 'badge-success' : 'badge-warning') + '">' + (course.status === 'published' ? 'Published' : 'Draft') + '</span>' + owner + '</span>' +
                '</label>';
        }).join('');
    }
    document.getElementById('assignModal').style.display = 'flex';
}

function closeAssignModal() {
    document.getElementById('assignModal').style.display = 'none';
    assigningInstructorId = null;
}

function saveAssignment() {
    if (!assigningInstructorId) return;
    const selectedIds = Array.from(document.querySelectorAll('#assignCourseList input[type="checkbox"]:checked'))
        .map(function (input) { return parseInt(input.value, 10); });

    const result = ELIPS.assignInstructorToCourses(assigningInstructorId, selectedIds);
    if (!result.ok) {
        ELIPS.toast(result.message);
        return;
    }

    ELIPS.toast(result.message);
    closeAssignModal();
    renderUsers();
}

let activeRole = 'all';
let visibleUserIds = [];

// Karyawan hanya melihat kategori akun yang diizinkan Hak Akses (admin: semua).
function canSeeRole(role) { return ELIPS.canRole(role, 'view'); }
function canAddRole(role) { return ELIPS.canRole(role, 'create'); }
const CATEGORY_META = {
    all: { title: 'Semua Pengguna', add: 'Tambah Pengguna', role: null, slug: 'semua' },
    admin: { title: 'Admin', add: 'Tambah Admin', role: 'admin', slug: 'admin' },
    instruktur: { title: 'Tentor', add: 'Tambah Tentor', role: 'instruktur', slug: 'tentor' },
    peserta: { title: 'Siswa', add: 'Tambah Siswa', role: 'peserta', slug: 'siswa' },
    karyawan: { title: 'Karyawan', add: 'Tambah Karyawan', role: 'karyawan', slug: 'karyawan' },
    pendaftar: { title: 'Pendaftar Siswa', add: '', role: null, slug: 'pendaftar' }
};

/** Hitung jumlah akun per role beserta rincian status untuk kartu ringkasan. */
function updateUserStats(users) {
    const stats = {};
    ['admin', 'instruktur', 'peserta', 'karyawan'].forEach(function (role) {
        stats[role] = { total: 0, aktif: 0, menunggu: 0, nonaktif: 0 };
    });
    users.forEach(function (user) {
        const bucket = stats[user.role];
        if (!bucket) return;
        bucket.total += 1;
        const key = user.status === 'menunggu' ? 'menunggu' : (user.status === 'nonaktif' ? 'nonaktif' : 'aktif');
        bucket[key] += 1;
    });
    Object.keys(stats).forEach(function (role) {
        const b = stats[role];
        const value = document.querySelector('[data-stat="' + role + '"]');
        const sub = document.querySelector('[data-stat-sub="' + role + '"]');
        if (value) value.textContent = b.total;
        if (sub) {
            const parts = [b.aktif + ' aktif'];
            if (b.menunggu) parts.push(b.menunggu + ' belum aktivasi');
            if (b.nonaktif) parts.push(b.nonaktif + ' nonaktif');
            sub.textContent = parts.join(' · ');
        }
        const tab = document.querySelector('.us-tab [data-count="' + role + '"]');
        if (tab) tab.textContent = b.total;
    });
    const all = document.querySelector('.us-tab [data-count="all"]');
    if (all) {
        all.textContent = users.filter(function (u) { return canSeeRole(u.role); }).length;
    }
}

/** Muat ulang halaman pertama saat kategori, status, atau pencarian berubah. */
function applyUserFilters() {
    userPage = 1;
    loadUserPage();
}

/** Pindah kategori: Semua, Admin, Tentor, Siswa, Karyawan, atau Pendaftar. */
function showCategory(cat) {
    if (!CATEGORY_META[cat]) cat = 'all';
    if (CATEGORY_META[cat].role && !canSeeRole(cat)) cat = 'all';
    if (cat === 'pendaftar' && !ELIPS.can('users_peserta')) cat = 'all';
    const isReg = cat === 'pendaftar';
    if (!isReg) activeRole = cat;
    document.querySelectorAll('.us-tab').forEach(function (tab) {
        const on = tab.getAttribute('data-cat') === cat;
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll('.us-stat').forEach(function (card) {
        card.classList.toggle('is-active', card.getAttribute('data-cat') === cat);
    });
    document.getElementById('usUsersPanel').hidden = isReg;
    document.getElementById('usRegPanel').hidden = !isReg;
    const meta = CATEGORY_META[cat];
    const title = document.getElementById('usTitle');
    if (title) title.textContent = cat === 'all' ? 'Semua Pengguna' : 'Daftar ' + meta.title;
    const addBtn = document.getElementById('usAddBtn');
    if (addBtn) {
        const addable = meta.role ? canAddRole(meta.role)
            : ['admin', 'instruktur', 'peserta', 'karyawan'].some(canAddRole);
        addBtn.hidden = isReg || !addable;
        document.getElementById('usAddLabel').textContent = meta.add;
    }
    const table = document.getElementById('usUsersTable');
    if (table) table.setAttribute('data-cat', cat);
    if (!isReg) {
        const statusSel = document.getElementById('filterUserStatus');
        if (statusSel) statusSel.value = 'all';
        applyUserFilters();
    }
    try {
        window.history.replaceState(null, '', window.location.pathname + (cat === 'all' ? '' : '?kategori=' + meta.slug));
    } catch (e) { /* abaikan */ }
}

/** Tombol tambah mengikuti kategori: langsung ke formulir role bila kategori spesifik. */
function openAddForCategory() {
    const meta = CATEGORY_META[activeRole] || CATEGORY_META.all;
    if (meta.role) chooseUserRole(meta.role);
    else openUserTypeModal();
}

// Kompatibilitas pemanggil lama.
function filterUsers(role) { showCategory(role); }

function searchUsers() {
    applyUserFilters();
}

function initialCategory() {
    const slug = new URLSearchParams(window.location.search).get('kategori') || '';
    const found = Object.keys(CATEGORY_META).filter(function (key) { return CATEGORY_META[key].slug === slug; })[0];
    return found || 'all';
}

/** Kategori + status sekaligus, dipakai antrean "Perlu tindakan". */
function jumpToUsers(cat, status) {
    showCategory(cat);
    const sel = document.getElementById('filterUserStatus');
    if (sel) sel.value = status || 'all';
    document.getElementById('searchUser').value = '';
    applyUserFilters();
    const panel = document.getElementById('usUsersPanel');
    if (panel && panel.scrollIntoView) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function jumpToRegistrations(status) {
    showCategory('pendaftar');
    if (window.ElipsRegistrations) window.ElipsRegistrations.setStatus(status || 'all');
    const panel = document.getElementById('usRegPanel');
    if (panel && panel.scrollIntoView) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Susun daftar hal yang perlu ditindak dari data akun dan pendaftar. */
function renderQueue() {
    const box = document.getElementById('usQueue');
    const list = document.getElementById('usQueueList');
    if (!box || !list) return;
    const users = ELIPS.getUsers();
    const reg = window.ElipsRegistrations ? window.ElipsRegistrations.summary() : { baru: 0, stale: 0 };
    const items = [
        { n: users.filter(isPendingTentor).length, icon: 'person-exclamation', tone: 'warn', label: 'Tentor belum aktivasi', hint: 'Kirim link', go: function () { jumpToUsers('instruktur', 'menunggu'); } },
        { n: Object.keys(passwordRequests).length, icon: 'key', tone: 'alert', label: 'Permintaan reset sandi', hint: 'Buat link reset', go: function () { jumpToUsers('all', 'reset'); } },
        { n: reg.baru, icon: 'person-plus', tone: 'alert', label: 'Pendaftar baru', hint: 'Kirim link aktivasi', go: function () { jumpToRegistrations('baru'); } },
        { n: reg.stale, icon: 'hourglass-split', tone: 'warn', label: 'Link aktivasi kedaluwarsa', hint: 'Kirim ulang', go: function () { jumpToRegistrations('menunggu'); } },
        { n: users.filter(isDormant).length, icon: 'moon', tone: 'muted', label: 'Akun lama tidak masuk (>' + DORMANT_DAYS + ' hari)', hint: 'Tinjau', go: function () { jumpToUsers('all', 'dormant'); } }
    ].filter(function (item) { return item.n > 0; });
    box.hidden = items.length === 0;
    list.innerHTML = '';
    items.forEach(function (item) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'us-queue-item is-' + item.tone;
        btn.innerHTML = '<span class="us-queue-icon"><i class="bi bi-' + item.icon + '" aria-hidden="true"></i></span>'
            + '<span class="us-queue-n">' + item.n + '</span>'
            + '<span class="us-queue-text"><span class="us-queue-label">' + ELIPS.escapeHtml(item.label) + '</span>'
            + '<span class="us-queue-hint">' + ELIPS.escapeHtml(item.hint) + ' <i class="bi bi-arrow-right" aria-hidden="true"></i></span></span>';
        btn.addEventListener('click', item.go);
        list.appendChild(btn);
    });
}
document.addEventListener('registrations:updated', renderQueue);

/** Ekspor CSV akun sesuai kategori, status, dan pencarian yang sedang tampil. */
function exportUsersCsv() {
    const roleLabel = { admin: 'Admin', instruktur: 'Tentor', peserta: 'Siswa', karyawan: 'Karyawan' };
    const statusLabel = { aktif: 'Aktif', menunggu: 'Menunggu aktivasi', nonaktif: 'Nonaktif' };
    const res = ELIPS.pagination.dataList('users', userListParams(true));
    const rows = (res.items || []).map(function (u) {
        const act = userActivity[u.id];
        const email = /@pending\.invalid$/i.test(u.email || '') ? '' : (u.email || '');
        return [
            u.name, email, u.phone || '', roleLabel[u.role] || u.role,
            u.role === 'karyawan' && u.division ? ELIPS.divisionLabel(u.division) : '',
            u.role === 'peserta' ? enrollments.filter(function (e) { return e.studentId === u.id && e.status === 'active'; }).length : '',
            statusLabel[u.status] || u.status, u.createdAt || '',
            act ? formatLogin(act.lastLoginAt) : '', act ? act.loginCount : ''
        ];
    });
    if (!rows.length) { ELIPS.toast('Tidak ada data untuk diekspor.'); return; }
    const meta = CATEGORY_META[activeRole] || CATEGORY_META.all;
    ElipsCsv.download('pengguna-' + meta.slug + '-' + ElipsCsv.today() + '.csv',
        ['Nama', 'Email', 'Telepon', 'Role', 'Divisi', 'Kelas aktif', 'Status', 'Tanggal daftar', 'Terakhir masuk', 'Jumlah masuk'], rows);
    ELIPS.toast(rows.length + ' akun diekspor.');
}

// ---------- Kelas & penugasan siswa (menggantikan halaman Penugasan Siswa) ----------
let enrollStudentId = null;

function enrollActiveCount(classId) {
    return ELIPS.getEnrollments().filter(function (e) { return e.classId === classId && e.status === 'active'; }).length;
}

function renderEnrollModal() {
    const student = ELIPS.getUserById(enrollStudentId);
    if (!student) return;
    document.getElementById('enrollTitle').textContent = 'Kelas & Penugasan';
    document.getElementById('enrollSubtitle').textContent = student.name + ' · ' + (student.email || '');
    const mine = ELIPS.getEnrollments().filter(function (e) { return e.studentId === student.id; })
        .sort(function (a, b) { return Number(b.id) - Number(a.id); });
    const list = document.getElementById('enrollList');
    if (!mine.length) {
        list.innerHTML = '<li class="en-empty">Siswa ini belum mengikuti kelas apa pun.</li>';
    } else {
        list.innerHTML = mine.map(function (e) {
            const cls = e.classId ? ELIPS.getClassById(e.classId) : null;
            const course = ELIPS.getCourses().filter(function (c) { return c.id === e.courseId; })[0];
            const active = e.status === 'active';
            const stopped = e.status === 'dihentikan';
            const badge = active ? '<span class="badge badge-success">Aktif</span>'
                : stopped ? '<span class="badge badge-warning">Dihentikan</span>'
                    : '<span class="badge badge-muted">' + ELIPS.escapeHtml(e.status) + '</span>';
            const toggle = (active || stopped)
                ? '<button type="button" class="btn btn-ghost us-act" aria-label="' + (active ? 'Hentikan' : 'Aktifkan') + '" title="' + (active ? 'Hentikan' : 'Aktifkan') + '" onclick="toggleEnrollment(' + e.id + ')"><i class="bi ' + (active ? 'bi-pause-circle' : 'bi-play-circle') + '"></i></button>' : '';
            return '<li class="en-item"><div class="en-info"><div class="en-class">' + ELIPS.escapeHtml(cls ? cls.name : '(tanpa kelas)') + '</div>'
                + '<div class="en-meta">' + ELIPS.escapeHtml(course ? course.title : '-') + ' · sejak ' + ELIPS.escapeHtml(e.enrolledAt || '-') + '</div></div>'
                + badge + '<div class="en-actions">' + toggle
                + '<button type="button" class="btn btn-ghost us-act us-act-danger" aria-label="Hapus penugasan" title="Hapus" onclick="removeEnrollment(' + e.id + ')"><i class="bi bi-trash"></i></button></div></li>';
        }).join('');
    }
    const taken = {};
    mine.forEach(function (e) { if (e.classId) taken[e.classId] = true; });
    const courses = {};
    ELIPS.getCourses().forEach(function (c) { courses[c.id] = c.title; });
    const options = ELIPS.getClasses().filter(function (c) { return ['cancelled', 'archived'].indexOf(c.status) === -1; }).map(function (c) {
        const quota = Number(c.quota) || 0;
        const used = enrollActiveCount(c.id);
        const full = quota > 0 && used >= quota;
        const already = !!taken[c.id];
        const note = already ? ' (sudah diikuti)' : (full ? ' (penuh)' : (quota > 0 ? ' (sisa ' + (quota - used) + ')' : ''));
        return '<option value="' + c.id + '"' + (already || full ? ' disabled' : '') + '>' + ELIPS.escapeHtml((courses[c.courseId] || 'Kursus') + ' — ' + c.name + note) + '</option>';
    });
    const select = document.getElementById('enrollClass');
    select.innerHTML = '<option value="">-- Pilih kelas --</option>' + options.join('');
    document.getElementById('enrollSave').disabled = options.length === 0;
    document.getElementById('enrollHint').textContent = options.length ? 'Kelas penuh atau yang sudah diikuti tidak bisa dipilih.' : 'Belum ada kelas yang menerima peserta. Buat kelas di menu Kurikulum & Kelas.';
}

function openEnrollModal(studentId) {
    enrollStudentId = studentId;
    document.getElementById('enrollDate').value = ElipsCsv.today();
    renderEnrollModal();
    document.getElementById('enrollModal').style.display = 'flex';
}

function closeEnrollModal() {
    document.getElementById('enrollModal').style.display = 'none';
    enrollStudentId = null;
}

function saveEnrollment() {
    const classId = parseInt(document.getElementById('enrollClass').value, 10);
    if (!classId) { ELIPS.toast('Pilih kelas terlebih dahulu.'); return; }
    const date = document.getElementById('enrollDate').value || ElipsCsv.today();
    const result = ELIPS.assignStudentsToClass(classId, [enrollStudentId], date);
    ELIPS.toast(result.message || (result.ok ? 'Siswa didaftarkan.' : 'Gagal mendaftarkan siswa.'));
    if (!result.ok) return;
    renderEnrollModal();
    renderUsers();
}

function toggleEnrollment(id) {
    const enrollment = ELIPS.getEnrollments().filter(function (e) { return e.id === id; })[0];
    if (!enrollment) return;
    const result = ELIPS.setEnrollmentStatus(id, enrollment.status === 'active' ? 'dihentikan' : 'active');
    ELIPS.toast(result.message);
    renderEnrollModal();
    renderUsers();
}

function removeEnrollment(id) {
    if (!window.confirm('Hapus penugasan ini? Progres, nilai, dan sertifikat siswa pada kursus tersebut juga akan dihapus.')) return;
    const result = ELIPS.deleteEnrollment(id);
    ELIPS.toast(result.message);
    renderEnrollModal();
    renderUsers();
}

document.addEventListener('DOMContentLoaded', function () {
    if (!ELIPS.requireRole('admin')) return;
    renderUsers();
    showCategory(initialCategory());
    const enrollModal = document.getElementById('enrollModal');
    enrollModal.addEventListener('click', function (event) { if (event.target === enrollModal) closeEnrollModal(); });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && enrollModal.style.display === 'flex') closeEnrollModal();
    });
    const tabs = Array.prototype.slice.call(document.querySelectorAll('.us-tab'));
    tabs.forEach(function (tab, i) {
        tab.addEventListener('keydown', function (event) {
            const dir = event.key === 'ArrowRight' ? 1 : (event.key === 'ArrowLeft' ? -1 : 0);
            if (!dir) return;
            event.preventDefault();
            const next = tabs[(i + dir + tabs.length) % tabs.length];
            showCategory(next.getAttribute('data-cat'));
            next.focus();
        });
    });
});



// ---------- Reset sandi (hanya untuk siswa yang menekan "Lupa sandi") ----------

function openResetModal(userId) {
    const request = passwordRequests[userId];
    if (!request) {
        ELIPS.toast('Tidak ada permintaan reset sandi untuk pengguna ini.');
        return;
    }
    currentResetRequest = request;
    document.getElementById('resetModalInfo').innerHTML = '<strong>' + ELIPS.escapeHtml(request.name) + '</strong> ('
        + ELIPS.escapeHtml(request.email) + ') meminta reset sandi pada ' + ELIPS.escapeHtml(ELIPS.formatDate(request.requestedAt)) + '.';
    document.getElementById('resetLinkGroup').hidden = true;
    document.getElementById('resetLinkInput').value = '';
    document.getElementById('resetIssueBtn').hidden = false;
    document.getElementById('resetCopyBtn').hidden = true;
    const wa = document.getElementById('resetWaBtn');
    wa.hidden = true;
    wa.href = '#';
    document.getElementById('resetModal').style.display = 'flex';
}

function closeResetModal() {
    document.getElementById('resetModal').style.display = 'none';
    document.getElementById('resetLinkInput').value = '';
    currentResetRequest = null;
    renderUsers();
}

function issueResetLink() {
    if (!currentResetRequest) return;
    const result = ELIPS.api.call('password.reset.issue', { requestId: currentResetRequest.id });
    if (!result.ok) {
        ELIPS.toast(result.message || 'Gagal membuat link reset.');
        return;
    }
    const data = result.data || {};
    document.getElementById('resetLinkGroup').hidden = false;
    document.getElementById('resetLinkInput').value = data.link || '';
    document.getElementById('resetIssueBtn').hidden = true;
    document.getElementById('resetCopyBtn').hidden = false;
    const wa = document.getElementById('resetWaBtn');
    wa.hidden = !data.waUrl;
    wa.href = data.waUrl || '#';
    ELIPS.toast('Link reset dibuat. Kirim lewat WhatsApp.');
}

function copyResetLink() {
    const input = document.getElementById('resetLinkInput');
    if (!input.value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(input.value).then(function () { ELIPS.toast('Link disalin.'); });
    } else {
        input.select();
        try { document.execCommand('copy'); } catch (err) { /* abaikan */ }
        ELIPS.toast('Link disalin.');
    }
}

function dismissResetRequest() {
    if (!currentResetRequest) return;
    if (!window.confirm('Tutup permintaan reset sandi ini tanpa mengirim link?')) return;
    const result = ELIPS.api.call('password.request.dismiss', { requestId: currentResetRequest.id });
    if (!result.ok) {
        ELIPS.toast(result.message || 'Gagal menutup permintaan.');
        return;
    }
    ELIPS.toast('Permintaan ditutup.');
    closeResetModal();
}


// ---------- Akun tentor: dibuat admin (nama saja), dilengkapi tentor lewat link ----------

let currentTentorId = null;

function openTentorModal() {
    document.getElementById('tentorName').value = '';
    document.getElementById('tentorModal').style.display = 'flex';
    document.getElementById('tentorName').focus();
}

function closeTentorModal() {
    document.getElementById('tentorModal').style.display = 'none';
}

function saveTentor(event) {
    if (event) event.preventDefault();
    const name = document.getElementById('tentorName').value.trim();
    if (!name) {
        ELIPS.toast('Nama tentor wajib diisi.');
        return;
    }
    const btn = document.getElementById('tentorSaveBtn');
    btn.disabled = true;
    const result = ELIPS.api.call('tutor.create', { name: name });
    btn.disabled = false;
    if (!result.ok) {
        ELIPS.toast(result.message || 'Gagal menyimpan tentor.');
        return;
    }
    closeTentorModal();
    renderUsers();
    ELIPS.toast('Akun tentor dibuat (belum aktif). Kirim link aktivasi agar tentor melengkapi data.');
}

function openTentorLink(userId) {
    const user = ELIPS.getUserById(userId);
    if (!user) return;
    const result = ELIPS.api.call('tutor.sendActivation', { userId: userId });
    if (!result.ok) {
        ELIPS.toast(result.message || 'Gagal membuat link aktivasi.');
        return;
    }
    const data = result.data || {};
    currentTentorId = userId;
    document.getElementById('tentorLinkInfo').innerHTML = 'Kirim link ini ke <strong>' + ELIPS.escapeHtml(user.name)
        + '</strong>. Link sekali pakai' + (data.expiresAt ? ' dan berlaku sampai ' + ELIPS.escapeHtml(ELIPS.formatDate(data.expiresAt)) : '')
        + '. Membuat link baru akan membatalkan link sebelumnya.';
    document.getElementById('tentorLinkInput').value = data.link || '';
    const wa = document.getElementById('tentorWaBtn');
    wa.href = data.waUrl || '#';
    wa.hidden = !data.waUrl;
    document.getElementById('tentorLinkModal').style.display = 'flex';
}

function closeTentorLinkModal() {
    document.getElementById('tentorLinkModal').style.display = 'none';
    document.getElementById('tentorLinkInput').value = '';
    currentTentorId = null;
}

function copyTentorLink() {
    const input = document.getElementById('tentorLinkInput');
    if (!input.value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(input.value).then(function () { ELIPS.toast('Link disalin.'); });
    } else {
        input.select();
        try { document.execCommand('copy'); } catch (err) { /* abaikan */ }
        ELIPS.toast('Link disalin.');
    }
}

// ---------- Akun karyawan: dibuat admin (nama + divisi), dilengkapi karyawan lewat link ----------

let currentKaryawanId = null;

function openKaryawanModal() {
    document.getElementById('karyawanName').value = '';
    document.getElementById('karyawanDivision').value = 'marketing';
    document.getElementById('karyawanModal').style.display = 'flex';
    document.getElementById('karyawanName').focus();
}

function closeKaryawanModal() {
    document.getElementById('karyawanModal').style.display = 'none';
}

function saveKaryawan(event) {
    if (event) event.preventDefault();
    const name = document.getElementById('karyawanName').value.trim();
    const division = document.getElementById('karyawanDivision').value;
    if (!name) {
        ELIPS.toast('Nama karyawan wajib diisi.');
        return;
    }
    if (!division) {
        ELIPS.toast('Divisi karyawan wajib dipilih.');
        return;
    }
    const btn = document.getElementById('karyawanSaveBtn');
    btn.disabled = true;
    const result = ELIPS.api.call('employee.create', { name: name, division: division });
    btn.disabled = false;
    if (!result.ok) {
        ELIPS.toast(result.message || 'Gagal menyimpan karyawan.');
        return;
    }
    closeKaryawanModal();
    renderUsers();
    ELIPS.toast('Akun karyawan dibuat (belum aktif). Kirim link aktivasi agar karyawan melengkapi data.');
}

function openKaryawanLink(userId) {
    const user = ELIPS.getUserById(userId);
    if (!user) return;
    const result = ELIPS.api.call('employee.sendActivation', { userId: userId });
    if (!result.ok) {
        ELIPS.toast(result.message || 'Gagal membuat link aktivasi.');
        return;
    }
    const data = result.data || {};
    currentKaryawanId = userId;
    document.getElementById('karyawanLinkInfo').innerHTML = 'Kirim link ini ke <strong>' + ELIPS.escapeHtml(user.name)
        + '</strong> (' + ELIPS.escapeHtml(ELIPS.divisionLabel(user.division || '')) + '). Link sekali pakai'
        + (data.expiresAt ? ' dan berlaku sampai ' + ELIPS.escapeHtml(ELIPS.formatDate(data.expiresAt)) : '')
        + '. Membuat link baru akan membatalkan link sebelumnya.';
    document.getElementById('karyawanLinkInput').value = data.link || '';
    const wa = document.getElementById('karyawanWaBtn');
    wa.href = data.waUrl || '#';
    wa.hidden = !data.waUrl;
    document.getElementById('karyawanLinkModal').style.display = 'flex';
}

function closeKaryawanLinkModal() {
    document.getElementById('karyawanLinkModal').style.display = 'none';
    document.getElementById('karyawanLinkInput').value = '';
    currentKaryawanId = null;
}

function copyKaryawanLink() {
    const input = document.getElementById('karyawanLinkInput');
    if (!input.value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(input.value).then(function () { ELIPS.toast('Link disalin.'); });
    } else {
        input.select();
        try { document.execCommand('copy'); } catch (err) { /* abaikan */ }
        ELIPS.toast('Link disalin.');
    }
}

function tentorField(label, value) {
    return '<div style="display: flex; flex-direction: column; gap: 0.125rem;"><span style="font-size: 0.75rem; color: var(--text-secondary);">'
        + ELIPS.escapeHtml(label) + '</span><span>' + (value ? ELIPS.escapeHtml(value) : '-') + '</span></div>';
}

function openTentorDocs(userId) {
    const result = ELIPS.api.call('tutor.profile', { userId: userId });
    if (!result.ok) {
        ELIPS.toast(result.message || 'Gagal memuat data tentor.');
        return;
    }
    const data = result.data || {};
    const p = data.profile;
    const base = ELIPS.basePathPrefix();
    document.getElementById('tentorDocsTitle').textContent = 'Data ' + ((data.user && data.user.name) || 'Tentor');
    let html = '';
    if (p) {
        html += '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">'
            + tentorField('Nama lengkap', p.fullName) + tentorField('Tempat lahir', p.birthPlace)
            + tentorField('Tanggal lahir', p.birthDate) + tentorField('No. telepon / WhatsApp', p.phone)
            + tentorField('Email aktif', p.email) + tentorField('Alamat lengkap', p.address) + '</div>';
    } else {
        html += '<p style="color: var(--text-secondary);">Tentor belum melengkapi data.</p>';
    }
    const docs = data.documents || [];
    html += '<h4 style="font-size: 1rem; font-weight: 600; margin: 0 0 0.75rem;">Berkas</h4>';
    if (!docs.length) {
        html += '<p style="color: var(--text-secondary);">Belum ada berkas.</p>';
    } else {
        html += '<div style="display: flex; flex-direction: column; gap: 0.5rem;">' + docs.map(function (d) {
            return '<a class="tutor-doc-link" href="' + base + 'api/index.php?action=tutor.document&id=' + encodeURIComponent(d.id) + '" target="_blank" rel="noopener noreferrer">'
                + '<i class="bi bi-file-earmark-text"></i><span><strong>' + ELIPS.escapeHtml(d.label || d.kindLabel) + '</strong>'
                + '<small>' + ELIPS.escapeHtml(d.fileName) + '</small></span><i class="bi bi-box-arrow-up-right"></i></a>';
        }).join('') + '</div>';
    }
    document.getElementById('tentorDocsBody').innerHTML = html;
    document.getElementById('tentorDocsModal').style.display = 'flex';
}

function closeTentorDocsModal() {
    document.getElementById('tentorDocsModal').style.display = 'none';
}