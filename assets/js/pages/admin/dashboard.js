// Direktori: assets/js/pages/admin/dashboard.js
// ELIPS LMS - skrip halaman admin/dashboard.php
// Diekstrak dari inline <script>; URL relatif terhadap halaman.

// ---------- Kalender mini dan jadwal kemarin / hari ini / besok ----------
const DASH_MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DASH_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const DASH_STATUS = {
    scheduled: 'Terjadwal',
    confirmed: 'Terkonfirmasi',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
    no_show: 'Tidak Hadir'
};
const DASH_MAX_PER_DAY = 4;
let dashCalMonth = null;

function dashPad(n) { return String(n).padStart(2, '0'); }
function dashKey(y, m, d) { return y + '-' + dashPad(m + 1) + '-' + dashPad(d); }

/** Tanggal hari ini menurut WIB (sama dengan aturan absensi), format YYYY-MM-DD. */
function dashTodayKey() {
    try {
        return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
    } catch (e) {
        const n = new Date();
        return dashKey(n.getFullYear(), n.getMonth(), n.getDate());
    }
}
function dashShift(key, days) {
    const p = key.split('-').map(Number);
    const d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + days));
    return dashKey(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}
function dashLabel(key) {
    const p = key.split('-').map(Number);
    const d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return DASH_DAYS[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + DASH_MONTHS[d.getUTCMonth()].slice(0, 3);
}
function dashEsc(v) { return ELIPS.escapeHtml(String(v == null ? '' : v)); }

/** Sesi yang tampil: sesi yang sudah diganti jadwal barunya disembunyikan. */
function dashVisible(sessions) {
    return (sessions || []).filter(function (s) { return s && s.status !== 'rescheduled'; });
}

function dashBadge(status) {
    const cls = status === 'completed' ? 'badge-success'
        : (status === 'cancelled' || status === 'no_show') ? 'badge-warning'
        : 'badge-primary';
    return '<span class="badge ' + cls + '">' + dashEsc(DASH_STATUS[status] || status) + '</span>';
}

function renderDashboardMiniCal(sessions, todayKey) {
    const grid = document.getElementById('miniCalGrid');
    const title = document.getElementById('miniCalTitle');
    if (!grid || !title) return;
    const y = dashCalMonth.getFullYear();
    const m = dashCalMonth.getMonth();
    title.textContent = DASH_MONTHS[m] + ' ' + y;

    const counts = {};
    dashVisible(sessions).forEach(function (s) {
        if (s.status === 'cancelled') return;
        counts[s.sessionDate] = (counts[s.sessionDate] || 0) + 1;
    });
    const yesterday = dashShift(todayKey, -1);
    const tomorrow = dashShift(todayKey, 1);

    let html = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (n) {
        return '<span class="mini-cal-dow" role="columnheader">' + n + '</span>';
    }).join('');
    const offset = (new Date(y, m, 1).getDay() + 6) % 7;
    for (let i = 0; i < offset; i++) html += '<span class="mini-cal-day is-empty" aria-hidden="true"></span>';
    const total = new Date(y, m + 1, 0).getDate();
    for (let d = 1; d <= total; d++) {
        const key = dashKey(y, m, d);
        const cls = ['mini-cal-day'];
        if (key === todayKey) cls.push('is-today');
        else if (key === yesterday || key === tomorrow) cls.push('is-near');
        if (counts[key]) cls.push('has-sessions');
        const label = d + ' ' + DASH_MONTHS[m] + (counts[key] ? ', ' + counts[key] + ' sesi' : '');
        html += '<span class="' + cls.join(' ') + '" role="gridcell" aria-label="' + dashEsc(label) + '">' + d + '</span>';
    }
    grid.innerHTML = html;
}

var dashAgendaPage = 1;
var dashAgendaPagination = { page: 1, pageSize: 20, total: 0, totalPages: 1 };
var dashAgendaSig = '';

function renderDashboardAgenda(sessions, todayKey) {
    const box = document.getElementById('schedAgenda');
    if (!box) return;
    const keys = [dashShift(todayKey, -1), todayKey, dashShift(todayKey, 1)];
    const all = dashVisible(sessions).filter(function (s) { return keys.indexOf(s.sessionDate) !== -1; })
        .sort(function (a, b) {
            return String(a.sessionDate || '').localeCompare(String(b.sessionDate || '')) ||
                String(a.startTime || '').localeCompare(String(b.startTime || '')) ||
                Number(a.id || 0) - Number(b.id || 0);
        });
    const sig = [todayKey, all.length, all[0] ? all[0].id : '', all[all.length - 1] ? all[all.length - 1].id : ''].join('|');
    if (sig !== dashAgendaSig) { dashAgendaSig = sig; dashAgendaPage = 1; }
    const ids = all.map(function (s) { return s.id; });
    const paged = ELIPS.pagination ? ELIPS.pagination.dataList('classSessions', {
        ids: ids, orderIds: ids, page: dashAgendaPage, pageSize: 20
    }) : { items: all.slice((dashAgendaPage - 1) * 20, dashAgendaPage * 20), pagination: { page: dashAgendaPage, pageSize: 20, total: all.length, totalPages: Math.max(1, Math.ceil(all.length / 20)) } };
    const visible = paged.items || [];
    dashAgendaPagination = paged.pagination || dashAgendaPagination;
    dashAgendaPage = dashAgendaPagination.page || 1;
    if (ELIPS.pagination) ELIPS.pagination.render('schedAgendaPager', dashAgendaPagination, function (next) {
        dashAgendaPage = next;
        renderDashboardSchedule(sessions);
    });
    const groups = [
        { name: 'Kemarin', key: dashShift(todayKey, -1), cls: 'is-past' },
        { name: 'Hari ini', key: todayKey, cls: 'is-today' },
        { name: 'Besok', key: dashShift(todayKey, 1), cls: 'is-next' }
    ];
    const sessionUser = ELIPS.getSessionUser ? ELIPS.getSessionUser() : (ELIPS.getCurrentUser ? ELIPS.getCurrentUser() : null);
    const base = ELIPS.basePathPrefix() + 'admin/schedule';
    box.innerHTML = groups.map(function (g) {
        const list = visible.filter(function (s) { return s.sessionDate === g.key; })
            .sort(function (a, b) { return String(a.startTime || '').localeCompare(String(b.startTime || '')); });
        const shown = list.slice(0, DASH_MAX_PER_DAY);
        const extra = list.length - shown.length;
        const href = base + '?date=' + g.key + '&month=' + g.key.slice(0, 7);
        let body;
        if (!list.length) {
            body = '<p class="sched-empty">Tidak ada sesi.</p>';
        } else {
            body = '<ul class="sched-list">' + shown.map(function (s) {
                const cls = classFor(s);
                const start = s.startTime ? String(s.startTime).slice(0, 5) : '--:--';
                const end = s.endTime ? String(s.endTime).slice(0, 5) : '';
                const meta = [cls, s.instructorName || 'Tentor belum ditetapkan'].filter(Boolean).join(' • ');
                const place = [s.location, s.room].filter(Boolean).join(' / ');
                return '<li class="sched-item' + (s.status === 'cancelled' ? ' is-cancelled' : '') + '">' +
                    '<a class="sched-link" href="' + href + '">' +
                    '<span class="sched-time">' + dashEsc(start) + (end ? '<small>' + dashEsc(end) + '</small>' : '') + '</span>' +
                    '<span class="sched-info"><strong>' + dashEsc(s.title || ('Pertemuan ' + s.sessionNumber)) + '</strong>' +
                    '<span class="sched-meta">' + dashEsc(meta) + '</span>' +
                    (place ? '<span class="sched-meta">' + dashEsc(place) + '</span>' : '') +
                    '<span class="sched-status">' + dashBadge(s.status) + '</span></span></a></li>';
            }).join('') + '</ul>' +
                (extra > 0 ? '<a class="sched-more" href="' + href + '">+' + extra + ' sesi lainnya</a>' : '');
        }
        return '<section class="sched-group ' + g.cls + '" aria-label="' + g.name + '">' +
            '<header class="sched-group-head"><span class="sched-group-name">' + g.name + '</span>' +
            '<span class="sched-group-date">' + dashEsc(dashLabel(g.key)) + '</span>' +
            '<span class="sched-group-count">' + list.length + ' sesi</span></header>' + body + '</section>';
    }).join('');

    function classFor(s) {
        if (s.className) return s.className;
        const item = typeof ELIPS.getClassById === 'function' ? ELIPS.getClassById(s.classId) : null;
        return item ? item.name : '';
    }
}

/** Menggambar ulang kalender mini dan agenda dari daftar sesi. */
function renderDashboardSchedule(sessions) {
    const today = dashTodayKey();
    if (!dashCalMonth) {
        const p = today.split('-').map(Number);
        dashCalMonth = new Date(p[0], p[1] - 1, 1);
    }
    const label = document.getElementById('schedToday');
    if (label) label.textContent = dashLabel(today) + ' ' + today.slice(0, 4);
    renderDashboardMiniCal(sessions, today);
    renderDashboardAgenda(sessions, today);
}

function initDashboardSchedule() {
    let sessions = [];
    try { sessions = ELIPS.getClassSessions() || []; } catch (e) { sessions = []; }
    const shift = function (delta) {
        dashCalMonth = new Date(dashCalMonth.getFullYear(), dashCalMonth.getMonth() + delta, 1);
        sessions = ELIPS.getClassSessions() || [];
        renderDashboardMiniCal(sessions, dashTodayKey());
    };
    renderDashboardSchedule(sessions);
    const prev = document.getElementById('miniCalPrev');
    const next = document.getElementById('miniCalNext');
    if (prev) prev.addEventListener('click', function () { shift(-1); });
    if (next) next.addEventListener('click', function () { shift(1); });
}

document.addEventListener('DOMContentLoaded', function () {
    const sessionUser = ELIPS.getSessionUser ? ELIPS.getSessionUser() : (ELIPS.getCurrentUser ? ELIPS.getCurrentUser() : null);
    const role = (sessionUser && sessionUser.role === 'karyawan') ? 'karyawan' : 'admin';
    const user = ELIPS.attendance.init({ role: role });
    if (!user) return;
    initDashboardSchedule();
    if (window.DashAnalytics) window.DashAnalytics.init();
    const nameEl = document.querySelector('.dashboard-user-name');
    if (nameEl) nameEl.textContent = user.name;
    const avatar = document.querySelector('.dashboard-avatar');
    if (avatar) {
        const parts = String(user.name || 'A').trim().split(/\s+/).filter(Boolean);
        const initials = parts.length > 1
            ? parts[0].charAt(0) + parts[1].charAt(0)
            : (parts[0] || 'A').slice(0, 2);
        avatar.textContent = initials.toUpperCase();
    }
});