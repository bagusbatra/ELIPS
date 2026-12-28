// Direktori: assets/js/pages/student/explore.js
// ELIPS LMS - skrip halaman student/explore.php (katalog kursus + panel detail, tetap di area siswa)
let exploreCourses = [];
let exploreEnrollments = [];
let exploreStudent = null;
let exploreCategory = '';
let exploreSelectedId = null;
let exploreRegisterOpen = false;
const exploreClassCache = {};
const exploreSent = {};

const exploreRupiah = function (n) { return 'Rp ' + Number(n).toLocaleString('id-ID'); };
const exploreEsc = function (v) { return ELIPS.escapeHtml(v); };

function exploreStartStamp(course) {
    const raw = course && course.startDate ? String(course.startDate).slice(0, 10) : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
    const stamp = new Date(raw + 'T00:00:00').getTime();
    return isNaN(stamp) ? null : stamp;
}

function exploreEffectivePrice(course) {
    const price = Number(course.price) || 0;
    const discount = Number(course.discountPrice) || 0;
    return discount > 0 && discount < price ? discount : price;
}

function exploreDateText(course) {
    if (!course.startDate) return '';
    const d = new Date(course.startDate);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function explorePriceHtml(course) {
    const price = Number(course.price) || 0;
    const discount = Number(course.discountPrice) || 0;
    if (price > 0 && discount > 0 && discount < price) {
        return '<div class="sx-price"><s>' + exploreRupiah(price) + '</s><b>' + exploreRupiah(discount) + '</b>' +
            '<span class="sx-off">-' + Math.round((1 - discount / price) * 100) + '%</span></div>';
    }
    if (price > 0) return '<div class="sx-price"><b>' + exploreRupiah(price) + '</b></div>';
    return '<div class="sx-price"><b>Gratis</b></div>';
}

/** Status siswa untuk kursus: assigned | closed | sent | open | noclass */
function exploreStatus(course) {
    const enr = exploreEnrollments.filter(function (e) { return Number(e.courseId) === Number(course.id); })[0];
    if (enr) return enr.status === 'active' ? 'assigned' : 'closed';
    if (exploreSent[course.id]) return 'sent';
    if (course.openClasses === 0) return 'noclass';
    return 'open';
}

function exploreBadge(status) {
    if (status === 'assigned') return '<span class="badge badge-success">Ditugaskan</span>';
    if (status === 'closed') return '<span class="badge badge-danger">Akses ditutup</span>';
    if (status === 'sent') return '<span class="badge badge-primary">Pendaftaran dikirim</span>';
    if (status === 'noclass') return '<span class="badge badge-muted">Belum ada kelas</span>';
    return '';
}

document.addEventListener('DOMContentLoaded', function () {
    const sessionUser = ELIPS.getSessionUser();
    if (sessionUser && sessionUser.role !== 'peserta') {
        window.location.href = ELIPS.dashboardPathForRole(sessionUser.role);
        return;
    }
    exploreStudent = ELIPS.getCurrentUser();
    if (!exploreStudent) {
        window.location.href = '../login';
        return;
    }
    document.getElementById('studentName').textContent = exploreStudent.name;
    document.getElementById('studentAvatar').textContent = (exploreStudent.name || 'S').substring(0, 2).toUpperCase();

    exploreCourses = ELIPS.getCourses().filter(function (c) { return c.status === 'published'; });
    exploreEnrollments = ELIPS.getEnrollmentsByStudent(exploreStudent.id);

    buildLocationOptions();
    renderTabs();
    renderGrid();

    document.getElementById('exploreLocation').addEventListener('change', renderGrid);
    document.getElementById('exploreSort').addEventListener('change', renderGrid);
    document.getElementById('exploreSearch').addEventListener('input', renderGrid);
    document.getElementById('exploreGrid').addEventListener('click', onGridClick);
    document.getElementById('exploreDetail').addEventListener('click', onPanelClick);
    document.getElementById('exploreDetail').addEventListener('submit', onRegisterSubmit);
    document.getElementById('exploreBackdrop').addEventListener('click', closePanel);
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && exploreSelectedId !== null) closePanel();
    });

    const wanted = parseInt(new URLSearchParams(window.location.search).get('id'), 10);
    if (wanted && exploreCourses.some(function (c) { return c.id === wanted; })) openPanel(wanted);
});

function buildLocationOptions() {
    const sel = document.getElementById('exploreLocation');
    const seen = [];
    exploreCourses.forEach(function (c) {
        if (c.location && seen.indexOf(c.location) === -1) seen.push(c.location);
    });
    seen.sort(function (a, b) { return a.localeCompare(b, 'id'); });
    seen.forEach(function (loc) {
        const o = document.createElement('option');
        o.value = loc;
        o.textContent = loc;
        sel.appendChild(o);
    });
}

function renderTabs() {
    const counts = {};
    exploreCourses.forEach(function (c) {
        const key = c.category || 'Lainnya';
        counts[key] = (counts[key] || 0) + 1;
    });
    const keys = Object.keys(counts).sort(function (a, b) { return a.localeCompare(b, 'id'); });
    const box = document.getElementById('exploreTabs');
    box.innerHTML = '<button type="button" class="us-tab' + (exploreCategory === '' ? ' is-active' : '') + '" role="tab" data-cat="">Semua <span class="us-chip-n">' + exploreCourses.length + '</span></button>' +
        keys.map(function (k) {
            return '<button type="button" class="us-tab' + (exploreCategory === k ? ' is-active' : '') + '" role="tab" data-cat="' + exploreEsc(k) + '">' + exploreEsc(k) + ' <span class="us-chip-n">' + counts[k] + '</span></button>';
        }).join('');
    box.onclick = function (e) {
        const tab = e.target.closest('.us-tab');
        if (!tab) return;
        exploreCategory = tab.getAttribute('data-cat') || '';
        renderTabs();
        renderGrid();
    };
}

function filteredCourses() {
    const loc = document.getElementById('exploreLocation').value;
    const search = document.getElementById('exploreSearch').value.trim().toLowerCase();
    const sort = document.getElementById('exploreSort').value;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStamp = today.getTime();

    const list = exploreCourses.filter(function (c) {
        if (exploreCategory && (c.category || 'Lainnya') !== exploreCategory) return false;
        if (loc && c.location !== loc) return false;
        if (search && (c.title + ' ' + (c.instructorName || '') + ' ' + (c.category || '')).toLowerCase().indexOf(search) === -1) return false;
        return true;
    });

    if (sort === 'price') {
        list.sort(function (a, b) { return exploreEffectivePrice(a) - exploreEffectivePrice(b); });
    } else if (sort === 'title') {
        list.sort(function (a, b) { return String(a.title).localeCompare(String(b.title), 'id'); });
    } else {
        // Mulai terdekat: yang akan datang dulu, lalu yang sudah lewat (terbaru), tanpa tanggal di akhir.
        const group = function (c) {
            const s = exploreStartStamp(c);
            if (s === null) return 2;
            return s >= todayStamp ? 0 : 1;
        };
        list.sort(function (a, b) {
            const ga = group(a);
            const gb = group(b);
            if (ga !== gb) return ga - gb;
            if (ga === 2) return 0;
            const sa = exploreStartStamp(a);
            const sb = exploreStartStamp(b);
            return ga === 1 ? sb - sa : sa - sb;
        });
    }
    return list;
}

var explorePage = 1;
var exploreSig = '';

function renderGrid() {
    const grid = document.getElementById('exploreGrid');
    const list = filteredCourses();
    document.getElementById('exploreCount').textContent = list.length + ' kursus ditemukan';
    const sig = [
        exploreCategory, document.getElementById('exploreLocation').value,
        document.getElementById('exploreSearch').value.trim(),
        document.getElementById('exploreSort').value, list.length
    ].join('|');
    if (sig !== exploreSig) { exploreSig = sig; explorePage = 1; }
    const ids = list.map(function (c) { return c.id; });
    const paged = ELIPS.pagination ? ELIPS.pagination.dataList('courses', {
        ids: ids, orderIds: ids, page: explorePage, pageSize: 20, localItems: list
    }) : { items: list.slice((explorePage - 1) * 20, explorePage * 20), pagination: { page: explorePage, pageSize: 20, total: list.length, totalPages: Math.max(1, Math.ceil(list.length / 20)) } };
    const visible = paged.items || [];
    explorePage = (paged.pagination && paged.pagination.page) || explorePage;
    if (ELIPS.pagination) ELIPS.pagination.render('explorePager', paged.pagination, function (next) {
        explorePage = next;
        renderGrid();
    });

    if (visible.length === 0) {
        grid.innerHTML = '<div class="sx-empty"><i class="bi bi-search" aria-hidden="true"></i><strong>' +
            (exploreCourses.length === 0 ? 'Belum ada kursus yang dipublikasikan' : 'Tidak ada kursus yang sesuai') + '</strong>' +
            '<span>' + (exploreCourses.length === 0 ? 'Silakan cek lagi nanti.' : 'Ubah filter atau kata pencarian.') + '</span></div>';
        return;
    }

    grid.innerHTML = visible.map(function (course) {
        const status = exploreStatus(course);
        const date = exploreDateText(course);
        const meta = [course.category || 'Kursus'];
        if (date) meta.push('mulai ' + date);
        if (course.meetings) meta.push(Number(course.meetings) + ' pertemuan');
        const cover = course.image
            ? '<img src="' + exploreEsc(/^(https?:|data:|\/)/i.test(course.image) ? course.image : ELIPS.basePathPrefix() + course.image) + '" alt="" loading="lazy" onerror="this.remove()">'
            : '';
        const tone = Math.abs(Number(course.id) || 0) % 4;
        return '<article class="sx-card' + (course.id === exploreSelectedId ? ' is-selected' : '') + '">' +
            '<div class="sx-cover sx-tone-' + tone + '">' + cover +
            (course.location ? '<span class="sx-chip">' + exploreEsc(course.location) + '</span>' : '') +
            '<span class="sx-state">' + exploreBadge(status) + '</span></div>' +
            '<div class="sx-body"><div class="sx-title">' + exploreEsc(course.title) + '</div>' +
            '<div class="sx-meta">' + exploreEsc(meta.join(' • ')) + '</div>' +
            explorePriceHtml(course) +
            '<div class="sx-actions">' + (status === 'assigned'
                ? '<a class="btn btn-primary" href="../learning?id=' + course.id + '"><i class="bi bi-play-fill"></i> Lanjutkan belajar</a>'
                : '') +
            '<button type="button" class="btn ' + (status === 'assigned' ? 'btn-ghost' : 'btn-primary') + '" data-open="' + course.id + '">' +
            (status === 'open' ? 'Lihat dan daftar' : 'Detail') + '</button></div></div></article>';
    }).join('');
}

function onGridClick(e) {
    const btn = e.target.closest('[data-open]');
    if (!btn) return;
    exploreRegisterOpen = false;
    openPanel(Number(btn.getAttribute('data-open')));
}

function openPanel(id) {
    exploreSelectedId = id;
    renderGrid();
    renderPanel();
    const panel = document.getElementById('exploreDetail');
    panel.hidden = false;
    document.getElementById('exploreBackdrop').hidden = false;
    document.querySelector('.sx-layout').classList.add('has-panel');
    panel.scrollTop = 0;
    const closeBtn = panel.querySelector('[data-close]');
    if (closeBtn) closeBtn.focus();
}

function closePanel() {
    exploreSelectedId = null;
    exploreRegisterOpen = false;
    document.getElementById('exploreDetail').hidden = true;
    document.getElementById('exploreBackdrop').hidden = true;
    document.querySelector('.sx-layout').classList.remove('has-panel');
    renderGrid();
}

/** Kelas yang dibuka untuk kursus (hanya mode server); hasil disimpan agar tidak dipanggil berulang. */
function loadClasses(courseId) {
    if (exploreClassCache[courseId]) return exploreClassCache[courseId];
    let result = { supported: false, items: [], message: '' };
    if (ELIPS.api && ELIPS.api.enabled) {
        const res = ELIPS.api.call('course.classes', { courseId: courseId });
        result = { supported: true, items: res && res.ok ? (res.data || []) : [], message: res && !res.ok ? (res.message || 'Daftar kelas tidak dapat dimuat.') : '' };
    }
    exploreClassCache[courseId] = result;
    return result;
}

function fmtPeriod(item) {
    const start = item.periodStart ? ELIPS.formatDate(item.periodStart) : '';
    const end = item.periodEnd ? ELIPS.formatDate(item.periodEnd) : '';
    if (start && end) return start + ' – ' + end;
    return start || end || 'Jadwal menyusul';
}

function renderPanel() {
    const panel = document.getElementById('exploreDetail');
    const course = exploreCourses.filter(function (c) { return c.id === exploreSelectedId; })[0];
    if (!course) { panel.innerHTML = ''; return; }
    const status = exploreStatus(course);
    const structure = ELIPS.getCourseStructure(course.id);
    const classes = loadClasses(course.id);
    const date = exploreDateText(course);
    const facts = [];
    if (course.instructorName) facts.push('Instruktur ' + course.instructorName);
    if (course.location) facts.push(course.location);
    if (date) facts.push('mulai ' + date);
    if (course.meetings) facts.push(Number(course.meetings) + ' pertemuan');

    const modules = structure.length === 0
        ? '<p class="sx-dim">Modul untuk kursus ini belum ditambahkan.</p>'
        : structure.map(function (item) {
            return '<div class="sx-mod"><b>' + exploreEsc(item.module.title) + '</b><span>' + item.lessons.length + ' pelajaran</span></div>';
        }).join('');

    let classesHtml = '';
    if (status === 'open' || status === 'sent') {
        if (classes.supported && classes.items.length === 0) {
            classesHtml = '<p class="sx-dim">' + exploreEsc(classes.message || 'Belum ada kelas yang dibuka untuk program ini.') + '</p>';
        } else if (classes.items.length) {
            classesHtml = classes.items.map(function (item) {
                const seats = item.full ? 'Penuh' : (item.seatsLeft === null ? 'Kuota terbuka' : 'Sisa ' + item.seatsLeft + ' kursi');
                const place = item.branchName || item.location || '';
                return '<div class="sx-class"><div><b>' + exploreEsc(item.name) + '</b><div class="sx-dim">' + exploreEsc(fmtPeriod(item)) + (place ? ' • ' + exploreEsc(place) : '') + '</div>' +
                    (item.scheduleNote ? '<div class="sx-dim">' + exploreEsc(item.scheduleNote) + '</div>' : '') + '</div>' +
                    '<span class="badge ' + (item.full ? 'badge-danger' : 'badge-success') + '">' + exploreEsc(seats) + '</span></div>';
            }).join('');
        }
    }

    let cta = '';
    if (status === 'assigned') {
        cta = '<a class="btn btn-primary" href="../learning?id=' + course.id + '"><i class="bi bi-play-fill"></i> Lanjutkan belajar</a>';
    } else if (status === 'closed') {
        cta = '<p class="sx-dim">Akses kursus ini ditutup oleh Admin.</p>';
    } else if (status === 'sent') {
        cta = '<div class="sx-note"><i class="bi bi-check-circle-fill" aria-hidden="true"></i> Pendaftaran terkirim. Admin akan menghubungimu; setelah dikonfirmasi, kursus muncul di Kursus Saya.</div>';
    } else if (status === 'noclass') {
        cta = '<p class="sx-dim">Belum ada kelas yang dibuka untuk program ini. Hubungi Admin untuk informasi.</p>';
    } else if (!exploreRegisterOpen) {
        cta = '<button type="button" class="btn btn-primary" data-register><i class="bi bi-pencil-square"></i> Daftar program ini</button>' +
            '<p class="sx-dim">Pendaftaran dikonfirmasi Admin. Setelah itu kursus muncul di Kursus Saya.</p>';
    } else {
        cta = registerFormHtml(course, classes);
    }

    panel.innerHTML = '<div class="sx-panel-top"><span class="badge badge-warning">' + exploreEsc(course.category || 'Kursus') + '</span> ' + exploreBadge(status) +
        '<button type="button" class="btn btn-ghost sx-close" data-close aria-label="Tutup detail">Tutup</button></div>' +
        '<h2 class="sx-panel-title">' + exploreEsc(course.title) + '</h2>' +
        '<p class="sx-dim">' + exploreEsc(facts.join(' • ')) + '</p>' +
        (course.description ? '<p class="sx-desc">' + exploreEsc(course.description) + '</p>' : '') +
        explorePriceHtml(course) +
        '<h3 class="sx-sub">Materi</h3><div class="sx-mods">' + modules + '</div>' +
        (classesHtml ? '<h3 class="sx-sub">Kelas yang dibuka</h3><div class="sx-classes">' + classesHtml + '</div>' : '') +
        '<div class="sx-cta">' + cta + '</div>';
}

function registerFormHtml(course, classes) {
    const s = exploreStudent || {};
    const radios = classes.items.map(function (item, idx) {
        const seats = item.full ? 'Penuh' : (item.seatsLeft === null ? 'Kuota terbuka' : 'Sisa ' + item.seatsLeft + ' kursi');
        return '<label class="sx-radio' + (item.full ? ' is-full' : '') + '"><input type="radio" name="classId" value="' + Number(item.id) + '"' + (item.full ? ' disabled' : '') + '>' +
            '<span><b>' + exploreEsc(item.name) + '</b><small>' + exploreEsc(fmtPeriod(item)) + ' • ' + exploreEsc(seats) + '</small></span></label>';
    }).join('');
    return '<form class="sx-form" id="exploreRegForm" novalidate>' +
        '<h3 class="sx-sub">Data pendaftaran</h3>' +
        (radios ? '<div class="sx-field"><span class="sx-label">Pilih kelas</span>' + radios + '</div>' : '') +
        field('Nama lengkap', 'sxNama', 'text', s.name || '', true) +
        field('Email aktif', 'sxEmail', 'email', s.email || '', true) +
        field('No WhatsApp', 'sxPhone', 'tel', s.phone || '', true, '08xxxxxxxxxx') +
        field('Tempat lahir', 'sxTempat', 'text', '', true, 'Contoh: Jakarta') +
        field('Tanggal lahir', 'sxTanggal', 'date', '', true) +
        '<label class="sx-field" for="sxAlamat"><span class="sx-label">Alamat lengkap</span><textarea class="form-input" id="sxAlamat" rows="3" required placeholder="Alamat sesuai identitas"></textarea></label>' +
        '<input class="sx-hp" type="text" id="sxWebsite" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<p class="sx-error" id="sxError" role="alert" hidden></p>' +
        '<div class="sx-actions"><button type="submit" class="btn btn-primary">Kirim pendaftaran</button>' +
        '<button type="button" class="btn btn-ghost" data-cancel-register>Batal</button></div></form>';
    function field(label, id, type, value, required, placeholder) {
        return '<label class="sx-field" for="' + id + '"><span class="sx-label">' + label + '</span><input class="form-input" id="' + id + '" type="' + type + '" value="' + exploreEsc(value) + '"' +
            (required ? ' required' : '') + (placeholder ? ' placeholder="' + placeholder + '"' : '') + '></label>';
    }
}

function onPanelClick(e) {
    if (e.target.closest('[data-close]')) { closePanel(); return; }
    if (e.target.closest('[data-register]')) { exploreRegisterOpen = true; renderPanel(); const f = document.getElementById('sxNama'); if (f) f.focus(); return; }
    if (e.target.closest('[data-cancel-register]')) { exploreRegisterOpen = false; renderPanel(); }
}

function onRegisterSubmit(e) {
    const form = e.target.closest('#exploreRegForm');
    if (!form) return;
    e.preventDefault();
    const err = document.getElementById('sxError');
    err.hidden = true;
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    const course = exploreCourses.filter(function (c) { return c.id === exploreSelectedId; })[0];
    if (!course) return;
    const classes = loadClasses(course.id);
    const chosen = form.querySelector('input[name="classId"]:checked');
    if (classes.items.length && !chosen) {
        err.textContent = 'Pilih salah satu kelas yang masih tersedia.';
        err.hidden = false;
        return;
    }
    const data = {
        classId: chosen ? Number(chosen.value) : 0,
        courseId: course.id,
        courseTitle: course.title,
        name: document.getElementById('sxNama').value.trim(),
        birthPlace: document.getElementById('sxTempat').value.trim(),
        birthDate: document.getElementById('sxTanggal').value,
        address: document.getElementById('sxAlamat').value.trim(),
        phone: document.getElementById('sxPhone').value.trim(),
        email: document.getElementById('sxEmail').value.trim().toLowerCase(),
        website: document.getElementById('sxWebsite').value
    };
    const result = typeof ELIPS.addCourseRegistration === 'function' ? ELIPS.addCourseRegistration(data) : null;
    if (result && result.ok === false) {
        err.textContent = result.message || 'Pendaftaran gagal disimpan.';
        err.hidden = false;
        return;
    }
    exploreSent[course.id] = true;
    exploreRegisterOpen = false;
    ELIPS.toast((result && result.message) || 'Data pendaftaran berhasil dikirim. Kami akan menghubungimu.');
    renderGrid();
    renderPanel();
}