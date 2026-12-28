// Direktori: assets/js/pages/admin/schedule.js
// ELIPS LMS - skrip halaman admin/schedule.php
// Diekstrak dari inline <script>; URL relatif terhadap halaman.
const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const SESSION_STATUS_LABELS = {
    scheduled: 'Terjadwal',
    confirmed: 'Terkonfirmasi',
    completed: 'Selesai',
    rescheduled: 'Dijadwalkan Ulang',
    cancelled: 'Dibatalkan',
    no_show: 'Tidak Hadir'
};

const SESSION_STATUS_ORDER = ['scheduled', 'confirmed', 'completed', 'rescheduled', 'cancelled', 'no_show'];
const ALL_STATUS_VALUE = 'all';

let selectedDate = dateKey(new Date());
let currentDetailId = null;
let sessionFormMode = 'create';
let sessionFormId = null;
let rescheduleSourceId = null;

function pad(value) {
    return String(value).padStart(2, '0');
}

function dateKey(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

function parseDateKey(value) {
    const parts = String(value || '').split('-');
    if (parts.length !== 3) return null;
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

function formatDate(value) {
    const date = parseDateKey(value);
    if (!date) return value || '-';
    return DAY_NAMES[date.getDay()] + ', ' + date.getDate() + ' ' + MONTH_NAMES[date.getMonth()] + ' ' + date.getFullYear();
}

function formatTime(start, end) {
    if (!start) return '-';
    return String(start).slice(0, 5) + (end ? ' - ' + String(end).slice(0, 5) : '');
}

function sessionStatusBadge(status) {
    const className = status === 'completed' ? 'badge-success'
        : (status === 'scheduled' || status === 'confirmed') ? 'badge-primary'
        : (status === 'cancelled' || status === 'no_show') ? 'badge-warning'
        : 'badge';
    return '<span class="badge ' + className + '">' + ELIPS.escapeHtml(SESSION_STATUS_LABELS[status] || status) + '</span>';
}

function sessionStatusColor(status) {
    if (status === 'completed') return 'completed';
    if (status === 'confirmed') return 'confirmed';
    if (status === 'cancelled' || status === 'no_show') return 'cancelled';
    return 'scheduled';
}

function getBranchId() {
    const value = document.getElementById('branchFilter').value;
    return value === 'all' || value === '' ? null : Number(value);
}

function getClassId() {
    const value = document.getElementById('classFilter').value;
    return value === 'all' || value === '' ? null : Number(value);
}

function getInstructorFilter() {
    const select = document.getElementById('instructorFilter');
    if (!select) return null;
    return select.value === 'all' || select.value === '' ? null : Number(select.value);
}

function getLocationFilter() {
    const select = document.getElementById('locationFilter');
    if (!select) return null;
    return select.value === 'all' || select.value === '' ? null : select.value;
}

function selectedStatuses() {
    const select = document.getElementById('statusFilter');
    if (!select) return [];
    return Array.from(select.options)
        .filter(function (option) { return option.selected; })
        .map(function (option) { return option.value; })
        .filter(function (value) { return value && value !== ALL_STATUS_VALUE; });
}

function setStatusFilter(statuses) {
    const select = document.getElementById('statusFilter');
    if (!select) return;
    const wanted = Array.isArray(statuses) ? statuses.filter(function (value) {
        return SESSION_STATUS_ORDER.indexOf(value) !== -1;
    }) : [];
    Array.from(select.options).forEach(function (option) {
        option.selected = wanted.length === 0
            ? option.value === ALL_STATUS_VALUE
            : wanted.indexOf(option.value) !== -1;
    });
    renderStatusChips();
}

function toggleStatusFilter(status) {
    if (status === ALL_STATUS_VALUE) {
        setStatusFilter([]);
        renderAllViews();
        return;
    }
    const current = selectedStatuses();
    const index = current.indexOf(status);
    if (index === -1) current.push(status);
    else current.splice(index, 1);
    setStatusFilter(current);
    renderAllViews();
}

function optionExists(selectId, value) {
    const select = document.getElementById(selectId);
    if (!select) return false;
    return Array.from(select.options).some(function (option) {
        return option.value === String(value);
    });
}

function branchClasses() {
    const branchId = getBranchId();
    return ELIPS.getClasses().filter(function (item) {
        if (branchId !== null && Number(item.branchId) !== branchId) return false;
        if (item.status === 'archived' || item.status === 'cancelled') return false;
        return true;
    });
}

function contextClasses() {
    const classId = getClassId();
    return branchClasses().filter(function (item) {
        return classId === null || Number(item.id) === classId;
    });
}

function contextSessions() {
    const classIds = {};
    contextClasses().forEach(function (item) { classIds[item.id] = true; });
    return ELIPS.getClassSessions().filter(function (session) {
        return !!classIds[Number(session.classId)];
    });
}

function sessionMatchesInstructor(session) {
    const instructorId = getInstructorFilter();
    if (instructorId === null) return true;
    return Number(session.instructorId) === instructorId;
}

function sessionMatchesLocation(session) {
    const location = getLocationFilter();
    if (location === null) return true;
    const value = String(session.location || '').trim();
    if (location === '__none__') return value === '';
    return value === location;
}

function sessionMatchesStatus(session) {
    const statuses = selectedStatuses();
    return statuses.length === 0 || statuses.indexOf(session.status) !== -1;
}

function sessionsInContext() {
    return contextSessions().filter(function (session) {
        return sessionMatchesInstructor(session) &&
            sessionMatchesLocation(session) &&
            sessionMatchesStatus(session);
    });
}

function changeBranch() {
    fillClassFilter();
    fillInstructorFilter(null);
    fillLocationFilter(null);
    renderAllViews();
}

function changeClass() {
    fillInstructorFilter(null);
    fillLocationFilter(null);
    renderAllViews();
}

function resetScheduleFilters() {
    document.getElementById('branchFilter').value = 'all';
    fillClassFilter();
    fillInstructorFilter(null);
    fillLocationFilter(null);
    setStatusFilter([]);
    renderAllViews();
}

function fillBranchFilter() {
    const select = document.getElementById('branchFilter');
    const branches = ELIPS.getBranches().slice().sort(function (a, b) {
        return String(a.name || '').localeCompare(String(b.name || ''));
    });
    select.innerHTML = '<option value="all">Semua Cabang</option>' + branches.map(function (branch) {
        return '<option value="' + branch.id + '">' + ELIPS.escapeHtml(branch.name) + '</option>';
    }).join('');
    select.value = 'all';
}

function fillClassFilter(preferred) {
    const select = document.getElementById('classFilter');
    const classes = branchClasses().slice().sort(function (a, b) {
        return String(a.name || '').localeCompare(String(b.name || ''));
    });
    select.innerHTML = '<option value="all">Semua Kelas</option>' + classes.map(function (item) {
        return '<option value="' + item.id + '">' + ELIPS.escapeHtml(item.name) + '</option>';
    }).join('');
    select.value = preferred !== undefined && optionExists('classFilter', preferred)
        ? String(preferred)
        : 'all';
}

function fillInstructorFilter(preferred) {
    const select = document.getElementById('instructorFilter');
    const current = preferred !== undefined ? preferred : select.value;
    const ids = {};
    contextClasses().forEach(function (item) {
        if (item.instructorId) ids[item.instructorId] = true;
    });
    contextSessions().forEach(function (session) {
        if (session.instructorId) ids[session.instructorId] = true;
    });
    const instructors = Object.keys(ids).map(function (id) {
        return ELIPS.getUserById(id);
    }).filter(Boolean).sort(function (a, b) {
        return String(a.name || '').localeCompare(String(b.name || ''));
    });
    select.innerHTML = '<option value="all">Semua Tentor</option>' + instructors.map(function (user) {
        return '<option value="' + user.id + '">' + ELIPS.escapeHtml(user.name) + '</option>';
    }).join('');
    select.value = current && optionExists('instructorFilter', current) ? String(current) : 'all';
}

function fillLocationFilter(preferred) {
    const select = document.getElementById('locationFilter');
    const current = preferred !== undefined ? preferred : select.value;
    const values = {};
    contextSessions().forEach(function (session) {
        values[String(session.location || '').trim()] = true;
    });
    const locations = Object.keys(values).sort(function (a, b) {
        if (a === '') return 1;
        if (b === '') return -1;
        return a.localeCompare(b);
    });
    select.innerHTML = '<option value="all">Semua Lokasi</option>' + locations.map(function (location) {
        if (location === '') return '<option value="__none__">Tanpa lokasi</option>';
        return '<option value="' + ELIPS.escapeHtml(location) + '">' + ELIPS.escapeHtml(location) + '</option>';
    }).join('');
    select.value = current && optionExists('locationFilter', current) ? String(current) : 'all';
}

function renderBranchInfo() {
    const branchId = getBranchId();
    const classes = branchClasses();
    const branch = branchId !== null ? ELIPS.getBranchById(branchId) : null;
    if (branch) {
        document.getElementById('branchInfo').innerHTML =
            '<div class="schedule-branch-name">' + ELIPS.escapeHtml(branch.name) + '</div>' +
            '<div class="schedule-branch-meta">' +
            '<span><i class="bi bi-geo-alt"></i> ' + ELIPS.escapeHtml(branch.city || 'Kota belum diisi') + '</span>' +
            '<span><i class="bi bi-person-badge"></i> ' + ELIPS.escapeHtml(branch.manager || 'Manajer belum diisi') + '</span>' +
            '<span><i class="bi bi-collection"></i> ' + classes.length + ' kelas</span>' +
            '</div>';
    } else {
        const activeBranches = ELIPS.getBranches().filter(function (item) { return item.status === 'active'; }).length;
        document.getElementById('branchInfo').innerHTML =
            '<div class="schedule-branch-name">Semua Cabang</div>' +
            '<div class="schedule-branch-meta">' +
            '<span><i class="bi bi-building"></i> ' + activeBranches + ' cabang aktif</span>' +
            '<span><i class="bi bi-collection"></i> ' + classes.length + ' kelas</span>' +
            '</div>';
    }
}

// ---------- Grid pekan per jam ----------

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const SHORT_DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const HOUR_PX = 52;
const TONE = {
    scheduled: 'sch', confirmed: 'con', completed: 'done', cancelled: 'can', no_show: 'can', rescheduled: 're'
};
let weekStart = startOfWeek(new Date());
let selectedSessionId = null;
let formPreset = null;

function startOfWeek(date) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d;
}

function addDays(date, count) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);
}

function toHours(value, fallback) {
    const match = /^(\d{1,2}):(\d{2})/.exec(String(value || ''));
    return match ? Number(match[1]) + Number(match[2]) / 60 : fallback;
}

function shortDate(key) {
    const date = parseDateKey(key);
    return date ? date.getDate() + ' ' + SHORT_MONTHS[date.getMonth()] : '-';
}

function toneOf(session) {
    return TONE[session.status] || 'sch';
}

function isActiveSession(session) {
    return session.status === 'scheduled' || session.status === 'confirmed';
}

function isOverdue(session) {
    return isActiveSession(session) && String(session.sessionDate || '') < dateKey(new Date());
}

function sessionsForWeek() {
    const from = dateKey(weekStart);
    const to = dateKey(addDays(weekStart, 6));
    return sessionsInContext().filter(function (session) {
        return session.sessionDate >= from && session.sessionDate <= to;
    });
}

function sortSessions(list) {
    return list.slice().sort(function (a, b) {
        const byDate = String(a.sessionDate || '').localeCompare(String(b.sessionDate || ''));
        if (byDate !== 0) return byDate;
        return String(a.startTime || '').localeCompare(String(b.startTime || ''));
    });
}

function renderStats() {
    const week = sessionsForWeek();
    document.getElementById('statWeekSessions').textContent = week.length;
    document.getElementById('statCompleted').textContent = week.filter(function (s) { return s.status === 'completed'; }).length;
    document.getElementById('statUpcoming').textContent = week.filter(isActiveSession).length;
    document.getElementById('statClasses').textContent = contextClasses().filter(function (item) {
        return item.status === 'ready' || item.status === 'ongoing' || item.status === 'open';
    }).length;
}

function layoutDay(sessions) {
    // Sesi yang jamnya bertumpuk dibagi ke beberapa lajur agar semuanya terbaca.
    const items = sessions.map(function (session) {
        const start = toHours(session.startTime, 9);
        const end = Math.max(toHours(session.endTime, start + 1), start + 0.5);
        return { session: session, start: start, end: end, lane: 0, lanes: 1 };
    }).sort(function (a, b) { return a.start - b.start || a.end - b.end; });
    let cluster = [];
    let clusterEnd = -1;
    function close() {
        const lanes = cluster.reduce(function (max, it) { return Math.max(max, it.lane + 1); }, 1);
        cluster.forEach(function (it) { it.lanes = lanes; });
        cluster = [];
    }
    items.forEach(function (it) {
        if (cluster.length && it.start >= clusterEnd) close();
        const used = cluster.filter(function (other) { return other.end > it.start; }).map(function (other) { return other.lane; });
        while (used.indexOf(it.lane) !== -1) it.lane++;
        cluster.push(it);
        clusterEnd = Math.max(clusterEnd < 0 ? 0 : clusterEnd, it.end);
    });
    if (cluster.length) close();
    return items;
}

function eventHtml(item, startHour) {
    const session = item.session;
    const classItem = ELIPS.getClassById(session.classId);
    const label = session.classCode || (classItem ? classItem.name : session.className) || '';
    const flag = isOverdue(session) ? 'Lewat tanggal' : (isActiveSession(session) && !session.instructorId ? 'Tanpa tentor' : '');
    const tutor = session.instructorName ? String(session.instructorName).split(' ')[0] : '';
    const place = [session.room, session.location].filter(Boolean)[0] || '';
    const top = (item.start - startHour) * HOUR_PX + 1;
    const height = Math.max((item.end - item.start) * HOUR_PX - 3, 30);
    const width = 100 / item.lanes;
    const classes = ['wk-ev', 'is-' + toneOf(session)];
    if (Number(session.id) === Number(selectedSessionId)) classes.push('is-sel');
    if (flag) classes.push('is-flag');
    const title = (session.title || ('Pertemuan ' + session.sessionNumber)) + ' · ' + (classItem ? classItem.name : '') + ' · ' +
        formatTime(session.startTime, session.endTime) + ' · ' + (SESSION_STATUS_LABELS[session.status] || session.status);
    return '<button type="button" class="' + classes.join(' ') + '" data-id="' + session.id + '"' +
        ' style="top:' + top + 'px;height:' + height + 'px;left:calc(' + (item.lane * width) + '% + 2px);width:calc(' + width + '% - 4px)"' +
        ' title="' + ELIPS.escapeHtml(title) + '">' +
        '<span class="wk-ev-t">' + ELIPS.escapeHtml(label) + ' · P' + (Number(session.sessionNumber) || '-') + '</span>' +
        '<span class="wk-ev-s">' + ELIPS.escapeHtml([tutor, place].filter(Boolean).join(' · ')) + '</span>' +
        (flag ? '<span class="wk-ev-f">' + flag + '</span>' : '') + '</button>';
}

// ---------- Paginasi server-side (20/halaman) ----------

var weekPage = 1;
var jalurPage = 1;
var scheduleSig = '';

function schedulePageData(rows, page, size) {
    var sorted = rows.slice().sort(function (a, b) {
        var d = String(a.sessionDate || '').localeCompare(String(b.sessionDate || ''));
        if (d !== 0) return d;
        return String(a.startTime || '').localeCompare(String(b.startTime || ''));
    });
    var ids = sorted.map(function (s) { return s.id; });
    var res = ELIPS.pagination ? ELIPS.pagination.dataList('classSessions', {
        ids: ids, orderIds: ids, page: page, pageSize: size || 20
    }) : { items: sorted.slice((page - 1) * 20, page * 20), pagination: { page: page, pageSize: 20, total: sorted.length, totalPages: Math.max(1, Math.ceil(sorted.length / 20)) } };
    return res;
}

function renderSchedulePager(container, pagination, onPage) {
    if (ELIPS.pagination) ELIPS.pagination.render(container, pagination, onPage);
}

function renderWeek() {
    const end = addDays(weekStart, 6);
    document.getElementById('wkRange').textContent = weekStart.getDate() + ' ' + SHORT_MONTHS[weekStart.getMonth()] +
        (weekStart.getFullYear() !== end.getFullYear() ? ' ' + weekStart.getFullYear() : '') + ' – ' +
        end.getDate() + ' ' + SHORT_MONTHS[end.getMonth()] + ' ' + end.getFullYear();
    document.getElementById('wkJump').value = dateKey(weekStart);

    const weekPaged = schedulePageData(sessionsForWeek(), weekPage, 20);
    const week = weekPaged.items || [];
    weekPage = (weekPaged.pagination && weekPaged.pagination.page) || weekPage;
    let startHour = 8;
    let endHour = 18;
    week.forEach(function (session) {
        const s = toHours(session.startTime, 9);
        const e = toHours(session.endTime, s + 1);
        startHour = Math.min(startHour, Math.floor(s));
        endHour = Math.max(endHour, Math.ceil(e));
    });
    const hours = endHour - startHour;
    const todayKey = dateKey(new Date());
    const now = new Date();
    const nowHour = now.getHours() + now.getMinutes() / 60;

    let head = '<div class="wk-gutter"></div>';
    let cols = '';
    for (let i = 0; i < 7; i++) {
        const day = addDays(weekStart, i);
        const key = dateKey(day);
        const daySessions = week.filter(function (s) { return s.sessionDate === key; });
        const today = key === todayKey;
        head += '<div class="wk-day' + (today ? ' is-today' : '') + '"><span>' + SHORT_DAYS[day.getDay()] + '</span><b>' + day.getDate() + '</b>' +
            '<small>' + (daySessions.length ? daySessions.length + ' sesi' : '&nbsp;') + '</small></div>';
        cols += '<div class="wk-col' + (today ? ' is-today' : '') + '" data-date="' + key + '" style="height:' + (hours * HOUR_PX) + 'px">' +
            layoutDay(daySessions).map(function (item) { return eventHtml(item, startHour); }).join('') +
            (today && nowHour >= startHour && nowHour <= endHour ? '<i class="wk-now" style="top:' + ((nowHour - startHour) * HOUR_PX) + 'px"></i>' : '') +
            '</div>';
    }
    let labels = '';
    for (let h = 1; h < hours; h++) {
        labels += '<span style="top:' + (h * HOUR_PX - 7) + 'px">' + String(startHour + h).padStart(2, '0') + '.00</span>';
    }
    document.getElementById('wkGrid').innerHTML =
        '<div class="wk-head">' + head + '</div>' +
        '<div class="wk-body"><div class="wk-hours" style="height:' + (hours * HOUR_PX) + 'px">' + labels + '</div>' +
        '<div class="wk-cols" data-start="' + startHour + '">' + cols + '</div></div>' +
        (week.length === 0 ? '<div class="wk-empty">Tidak ada sesi pada pekan ini dengan filter yang dipilih.</div>' : '');
    renderSchedulePager('wkWeekPager', weekPaged.pagination, function (next) {
        weekPage = next;
        renderWeek();
    });
}

// Klik pada grid: blok sesi memilih sesi, area kosong membuka form tambah sesi.
function onGridClick(event) {
    const block = event.target.closest('.wk-ev');
    if (block) {
        selectSession(Number(block.getAttribute('data-id')), false);
        return;
    }
    const col = event.target.closest('.wk-col');
    if (!col) return;
    const wrap = col.closest('.wk-cols');
    const startHour = Number(wrap.getAttribute('data-start')) || 8;
    const offset = event.clientY - col.getBoundingClientRect().top;
    const hour = Math.max(0, Math.min(22, startHour + Math.floor(offset / HOUR_PX)));
    formPreset = {
        start: String(hour).padStart(2, '0') + ':00',
        end: String(Math.min(hour + 2, 23)).padStart(2, '0') + ':00'
    };
    openSessionForm(null, col.getAttribute('data-date'));
}

function selectSession(id, jump) {
    const session = ELIPS.getClassSessionById(id);
    if (!session) return;
    selectedSessionId = Number(session.id);
    selectedDate = session.sessionDate || selectedDate;
    if (jump) {
        const date = parseDateKey(session.sessionDate);
        if (date) weekStart = startOfWeek(date);
    }
    renderAllViews();
    const card = document.getElementById('wkJalurCard');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function shiftWeek(delta) {
    weekStart = addDays(weekStart, delta * 7);
    renderAllViews();
}

function goToday() {
    weekStart = startOfWeek(new Date());
    selectedDate = dateKey(new Date());
    renderAllViews();
}

function jumpToDate(value) {
    const date = parseDateKey(value);
    if (!date) return;
    weekStart = startOfWeek(date);
    selectedDate = value;
    renderAllViews();
}

// ---------- Perlu dicek ----------

function renderQueue() {
    const today = dateKey(new Date());
    const pool = contextSessions().filter(function (session) {
        return sessionMatchesInstructor(session) && sessionMatchesLocation(session);
    });
    const items = [];
    sortSessions(pool).forEach(function (session) {
        const classItem = ELIPS.getClassById(session.classId);
        const name = (session.classCode || (classItem ? classItem.name : '')) + ' P' + (Number(session.sessionNumber) || '-');
        if (isOverdue(session)) {
            items.push({ id: session.id, tone: 'alert', text: shortDate(session.sessionDate) + ' · ' + name + ' lewat tanggal, belum ditutup' });
        } else if (session.sessionDate === today && session.status === 'scheduled') {
            items.push({ id: session.id, tone: 'warn', text: 'Hari ini · ' + name + ' belum dikonfirmasi' });
        } else if (isActiveSession(session) && session.sessionDate >= today && !session.instructorId) {
            items.push({ id: session.id, tone: 'alert', text: shortDate(session.sessionDate) + ' · ' + name + ' belum punya tentor' });
        }
    });
    const box = document.getElementById('wkQueue');
    if (!items.length) {
        box.innerHTML = '<span class="wk-ok"><i class="bi bi-check2-circle" aria-hidden="true"></i> Tidak ada yang perlu ditindaklanjuti.</span>';
        return;
    }
    box.innerHTML = items.slice(0, 6).map(function (it) {
        return '<button type="button" class="wk-q is-' + it.tone + '" data-id="' + it.id + '">' + ELIPS.escapeHtml(it.text) + '</button>';
    }).join('') + (items.length > 6 ? '<span class="wk-more">+' + (items.length - 6) + ' lainnya</span>' : '');
}

function renderStatusChips() {
    const wrap = document.getElementById('statusFilterChips');
    if (!wrap) return;
    const selected = selectedStatuses();
    const week = sessionsInContextIgnoringStatus().filter(function (s) {
        return s.sessionDate >= dateKey(weekStart) && s.sessionDate <= dateKey(addDays(weekStart, 6));
    });
    const values = [ALL_STATUS_VALUE].concat(SESSION_STATUS_ORDER);
    wrap.innerHTML = values.map(function (status) {
        const active = status === ALL_STATUS_VALUE ? selected.length === 0 : selected.indexOf(status) !== -1;
        const label = status === ALL_STATUS_VALUE ? 'Semua status' : SESSION_STATUS_LABELS[status];
        const count = status === ALL_STATUS_VALUE ? week.length : week.filter(function (s) { return s.status === status; }).length;
        return '<button type="button" class="wk-st' + (active ? ' is-on' : '') + '" aria-pressed="' + (active ? 'true' : 'false') + '" onclick="toggleStatusFilter(\'' + status + '\')">' +
            '<i class="wk-sw is-' + (status === ALL_STATUS_VALUE ? 'all' : TONE[status]) + '" aria-hidden="true"></i><span>' + ELIPS.escapeHtml(label) + '</span><em>' + count + '</em></button>';
    }).join('');
}

function sessionsInContextIgnoringStatus() {
    return contextSessions().filter(function (session) {
        return sessionMatchesInstructor(session) && sessionMatchesLocation(session);
    });
}

// ---------- Jalur pertemuan kelas ----------

function classSessionsOrdered(classId) {
    return ELIPS.getClassSessions().filter(function (session) {
        return Number(session.classId) === Number(classId);
    }).sort(function (a, b) {
        const byNumber = (Number(a.sessionNumber) || 0) - (Number(b.sessionNumber) || 0);
        if (byNumber !== 0) return byNumber;
        const byDate = String(a.sessionDate || '').localeCompare(String(b.sessionDate || ''));
        if (byDate !== 0) return byDate;
        return String(a.startTime || '').localeCompare(String(b.startTime || ''));
    });
}

function renderJalur() {
    const jalur = document.getElementById('wkJalur');
    const detail = document.getElementById('wkDetail');
    const selected = selectedSessionId ? ELIPS.getClassSessionById(selectedSessionId) : null;
    if (!selected) {
        jalur.innerHTML = '<div class="crs-empty-note">Klik sebuah sesi di grid pekan untuk melihat jalur pertemuan kelasnya di sini.</div>';
        detail.innerHTML = '';
        return;
    }
    const classItem = ELIPS.getClassById(selected.classId);
    const all = classSessionsOrdered(selected.classId);
    const valid = all.filter(function (s) { return s.status !== 'cancelled' && s.status !== 'rescheduled'; });
    const done = valid.filter(function (s) { return s.status === 'completed'; }).length;
    const plannedJp = valid.reduce(function (sum, s) { return sum + (Number(s.plannedJp) || 0); }, 0);
    const actualJp = valid.reduce(function (sum, s) { return sum + (Number(s.actualJp) || 0); }, 0);
    const percent = valid.length ? Math.round(done / valid.length * 100) : 0;
    const today = dateKey(new Date());
    const tutor = classItem && classItem.instructorName ? classItem.instructorName : (selected.instructorName || '');
    const paged = schedulePageData(all, jalurPage, 20);
    const pageItems = paged.items || [];
    jalurPage = (paged.pagination && paged.pagination.page) || jalurPage;
    const chips = pageItems.map(function (s) {
        const cls = ['wk-chip', 'is-' + toneOf(s)];
        if (Number(s.id) === Number(selected.id)) cls.push('is-sel');
        if (isOverdue(s)) cls.push('is-flag');
        if (s.sessionDate === today) cls.push('is-today');
        return '<button type="button" class="' + cls.join(' ') + '" data-id="' + s.id + '" title="' + ELIPS.escapeHtml((s.title || '') + ' · ' + (SESSION_STATUS_LABELS[s.status] || s.status)) + '">' +
            '<b>' + (Number(s.sessionNumber) || '-') + '</b><span>' + ELIPS.escapeHtml(shortDate(s.sessionDate)) + '</span></button>';
    }).join('');
    const last = valid.length ? valid[valid.length - 1].sessionDate : selected.sessionDate;
    const lastDate = parseDateKey(last);
    const nextKey = lastDate ? dateKey(addDays(lastDate, 7)) : '';

    jalur.innerHTML =
        '<div class="wk-j-info"><b class="wk-j-name">' + ELIPS.escapeHtml(classItem ? classItem.name : (selected.className || '')) + '</b>' +
        '<span class="crs-meta">' + ELIPS.escapeHtml((selected.courseTitle || '') + (selected.classCode ? ' · ' + selected.classCode : '') + (selected.branchName ? ' · ' + selected.branchName : '')) + '</span>' +
        '<span class="wk-j-tutor">' + (tutor ? ELIPS.escapeHtml(tutor) : '<i class="wk-miss">Belum ada tentor</i>') + '</span>' +
        '<span class="wk-j-prog"><span class="wk-bar2"><i style="width:' + percent + '%"></i></span><b>' + done + ' / ' + valid.length + ' selesai</b></span>' +
        '<span class="crs-meta">JP aktual ' + actualJp + ' dari rencana ' + plannedJp + '</span></div>' +
        '<div class="wk-j-chips">' + chips +
        '<button type="button" class="wk-chip is-add" data-add="' + (classItem ? classItem.id : selected.classId) + '" data-date="' + nextKey + '" title="Tambah pertemuan"><b>+</b><span>Tambah</span></button></div>';
    renderSchedulePager('wkJalurPager', paged.pagination, function (next) {
        jalurPage = next;
        renderJalur();
    });

    const att = [
        ['Hadir', selected.presentCount], ['Terlambat', selected.lateCount], ['Izin', selected.permissionCount],
        ['Sakit', selected.sickCount], ['Alpa', selected.absentCount]
    ].map(function (row) { return row[0] + ' ' + (Number(row[1]) || 0); }).join(' · ');
    const acts = [];
    acts.push('<button type="button" class="btn btn-ghost" data-act="detail"><i class="bi bi-eye"></i> Detail lengkap</button>');
    acts.push('<button type="button" class="btn btn-ghost" data-act="edit"><i class="bi bi-pencil"></i> Edit</button>');
    if (selected.status !== 'completed') acts.push('<button type="button" class="btn btn-ghost" data-act="resched"><i class="bi bi-arrow-repeat"></i> Jadwalkan ulang</button>');
    if (selected.status !== 'completed' && selected.status !== 'cancelled') acts.push('<button type="button" class="btn btn-ghost" data-act="cancel"><i class="bi bi-x-circle"></i> Batalkan</button>');
    if (selected.status !== 'completed') acts.push('<button type="button" class="btn btn-primary" data-act="done"><i class="bi bi-check2-circle"></i> Tandai selesai</button>');
    if (selected.status !== 'completed' && (Number(selected.attendanceCount) || 0) === 0) acts.push('<button type="button" class="btn btn-ghost us-act-danger" data-act="delete"><i class="bi bi-trash"></i> Hapus</button>');
    detail.innerHTML =
        '<div class="wk-d-head"><div class="wk-d-titles"><h3 class="crs-d-title">' + ELIPS.escapeHtml(selected.title || ('Pertemuan ' + selected.sessionNumber)) + '</h3>' +
        '<p class="crs-d-sub">' + ELIPS.escapeHtml(formatDate(selected.sessionDate) + ' · ' + formatTime(selected.startTime, selected.endTime) + ' · ' +
            ((selected.room || selected.location) ? [selected.location, selected.room].filter(Boolean).join(' • ') : 'Lokasi belum diisi')) + '</p></div>' +
        sessionStatusBadge(selected.status) + '</div>' +
        (isOverdue(selected) ? '<div class="ac-flag">Tanggal sesi sudah lewat tetapi statusnya belum Selesai atau Dibatalkan.</div>' : '') +
        '<div class="crs-kvs">' +
        '<div class="crs-kv"><span class="crs-kv-label">Modul</span><span class="crs-kv-value">' + ELIPS.escapeHtml(selected.moduleTitle || '-') + '</span></div>' +
        '<div class="crs-kv"><span class="crs-kv-label">Tentor sesi</span><span class="crs-kv-value">' + (selected.instructorName ? ELIPS.escapeHtml(selected.instructorName) : '<span class="crs-meta">Belum ditetapkan</span>') + '</span></div>' +
        '<div class="crs-kv"><span class="crs-kv-label">JP rencana / aktual</span><span class="crs-kv-value">' + (Number(selected.plannedJp) || 0) + ' / ' + (Number(selected.actualJp) || 0) + '</span></div>' +
        '<div class="crs-kv"><span class="crs-kv-label">Presensi</span><span class="crs-kv-value">' + (Number(selected.attendanceCount) || 0) + ' peserta<s>' + ELIPS.escapeHtml(att) + '</s></span></div></div>' +
        '<div class="ac-sel-actions">' + acts.join('') + '</div>';
}

function onJalurClick(event) {
    const add = event.target.closest('[data-add]');
    if (add) {
        formPreset = { classId: Number(add.getAttribute('data-add')) };
        openSessionForm(null, add.getAttribute('data-date') || null);
        return;
    }
    const chip = event.target.closest('.wk-chip[data-id]');
    if (chip) selectSession(Number(chip.getAttribute('data-id')), true);
}

function onDetailClick(event) {
    const btn = event.target.closest('[data-act]');
    if (!btn || !selectedSessionId) return;
    const id = selectedSessionId;
    switch (btn.getAttribute('data-act')) {
        case 'detail': openSessionModal(id); break;
        case 'edit': openSessionForm(id); break;
        case 'resched': openRescheduleForm(id); break;
        case 'cancel': changeSelectedStatus(id, 'cancelled'); break;
        case 'done': changeSelectedStatus(id, 'completed'); break;
        case 'delete': deleteSelected(id); break;
    }
}

function changeSelectedStatus(id, status) {
    let result;
    if (status === 'cancelled') {
        if (!confirm('Batalkan sesi ini? Sesi batal tidak dihitung dalam JP aktual dan rekap wajib.')) return;
        const reason = window.prompt('Alasan pembatalan (opsional):') || '';
        result = ELIPS.setSessionStatus(id, 'cancelled', { reason: reason });
    } else {
        if (!confirm('Tandai sesi ini selesai? JP aktual diisi otomatis bila masih kosong.')) return;
        result = ELIPS.setSessionStatus(id, 'completed');
    }
    if (!result.ok) {
        alert(result.message);
        return;
    }
    ELIPS.toast(result.message);
    renderAllViews();
}

function deleteSelected(id) {
    if (!confirm('Hapus sesi ini? Sesi yang sudah berlangsung atau memiliki presensi tidak dapat dihapus.')) return;
    const result = ELIPS.deleteSession(id);
    if (!result.ok) {
        alert(result.message);
        return;
    }
    ELIPS.toast(result.message);
    selectedSessionId = null;
    renderAllViews();
}

function renderAllViews() {
    var sig = [
        document.getElementById('branchFilter') ? document.getElementById('branchFilter').value : '',
        document.getElementById('classFilter') ? document.getElementById('classFilter').value : '',
        document.getElementById('instructorFilter') ? document.getElementById('instructorFilter').value : '',
        document.getElementById('locationFilter') ? document.getElementById('locationFilter').value : '',
        selectedStatuses().join(','), dateKey(weekStart), selectedSessionId || ''
    ].join('|');
    if (sig !== scheduleSig) {
        scheduleSig = sig;
        weekPage = 1;
        jalurPage = 1;
    }
    renderBranchInfo();
    if (selectedSessionId && !ELIPS.getClassSessionById(selectedSessionId)) selectedSessionId = null;
    renderStatusChips();
    renderStats();
    renderWeek();
    renderQueue();
    renderJalur();
    syncUrlState();
}

function openSessionModal(id) {
    const session = ELIPS.getClassSessionById(id);
    if (!session) return;
    currentDetailId = Number(session.id);
    const classItem = ELIPS.getClassById(session.classId);
    const attendanceRows = [
        ['Hadir', session.presentCount, 'badge-success'],
        ['Terlambat', session.lateCount, 'badge-warning'],
        ['Izin', session.permissionCount, 'badge-warning'],
        ['Sakit', session.sickCount, 'badge-warning'],
        ['Alpa', session.absentCount, 'badge'],
        ['Dispensasi', session.excusedCount, 'badge']
    ].map(function (row) {
        return '<div class="detail-stat"><span>' + row[0] + '</span><strong>' + (Number(row[1]) || 0) + '</strong></div>';
    }).join('');

    document.getElementById('sessionModalTitle').textContent = session.title || ('Pertemuan ' + session.sessionNumber);
    document.getElementById('sessionModalBody').innerHTML =
        '<div class="detail-grid">' +
        '<div class="detail-item"><span>Kelas</span><strong>' + ELIPS.escapeHtml(classItem ? classItem.name : session.className || '-') + '</strong></div>' +
        '<div class="detail-item"><span>Kode Kelas</span><strong>' + ELIPS.escapeHtml(session.classCode || '-') + '</strong></div>' +
        '<div class="detail-item"><span>Nomor Pertemuan</span><strong>' + (Number(session.sessionNumber) || '-') + '</strong></div>' +
        '<div class="detail-item"><span>Cabang</span><strong>' + ELIPS.escapeHtml(session.branchName || 'Tanpa cabang') + (session.branchCity ? ' — ' + ELIPS.escapeHtml(session.branchCity) : '') + '</strong></div>' +
        '<div class="detail-item"><span>Kursus</span><strong>' + ELIPS.escapeHtml(session.courseTitle || '-') + '</strong></div>' +
        '<div class="detail-item"><span>Tanggal</span><strong>' + ELIPS.escapeHtml(formatDate(session.sessionDate)) + '</strong></div>' +
        '<div class="detail-item"><span>Waktu</span><strong>' + ELIPS.escapeHtml(formatTime(session.startTime, session.endTime)) + '</strong></div>' +
        '<div class="detail-item"><span>Modul</span><strong>' + ELIPS.escapeHtml(session.moduleTitle || '-') + '</strong></div>' +
        '<div class="detail-item"><span>Tentor</span><strong>' + ELIPS.escapeHtml(session.instructorName || '-') + '</strong></div>' +
        '<div class="detail-item"><span>JP Rencana / Aktual</span><strong>' + (Number(session.plannedJp) || 0) + ' / ' + (Number(session.actualJp) || 0) + '</strong></div>' +
        '<div class="detail-item"><span>Status</span><strong>' + sessionStatusBadge(session.status) + '</strong></div>' +
        '<div class="detail-item"><span>Lokasi</span><strong>' + ELIPS.escapeHtml((session.location || '-') + (session.room ? ' • ' + session.room : '')) + '</strong></div>' +
        '<div class="detail-item"><span>Presensi tercatat</span><strong>' + (Number(session.attendanceCount) || 0) + ' peserta</strong></div>' +
        '</div>' +
        '<div class="detail-attendance">' + attendanceRows + '</div>' +
        (session.notes ? '<div class="detail-note"><strong>Catatan</strong><p>' + ELIPS.escapeHtml(session.notes) + '</p></div>' : '');
    renderSessionModalActions(session);
    document.getElementById('sessionModal').style.display = 'flex';
}

function renderSessionModalActions(session) {
    const buttons = [];
    buttons.push('<button type="button" class="btn btn-ghost" onclick="openSessionForm(' + session.id + ')"><i class="bi bi-pencil"></i> Edit</button>');
    if (session.status !== 'completed') {
        buttons.push('<button type="button" class="btn btn-outline" onclick="openRescheduleForm(' + session.id + ')"><i class="bi bi-arrow-repeat"></i> Jadwalkan Ulang</button>');
    }
    if (session.status !== 'completed' && session.status !== 'cancelled') {
        buttons.push('<button type="button" class="btn btn-outline" onclick="cancelSessionFromDetail()"><i class="bi bi-x-circle"></i> Batalkan</button>');
    }
    if (session.status !== 'completed') {
        buttons.push('<button type="button" class="btn btn-outline" onclick="completeSessionFromDetail()"><i class="bi bi-check2-circle"></i> Tandai Selesai</button>');
    }
    if (session.status !== 'completed' && (Number(session.attendanceCount) || 0) === 0) {
        buttons.push('<button type="button" class="btn btn-danger" onclick="deleteSessionFromDetail()"><i class="bi bi-trash"></i> Hapus</button>');
    }
    document.getElementById('sessionModalActions').innerHTML = buttons.join('');
}

function closeSessionModal() {
    document.getElementById('sessionModal').style.display = 'none';
    currentDetailId = null;
}

// ---------- Form sesi (buat / edit / jadwalkan ulang) ----------

function openSessionForm(id, presetDate) {
    sessionFormMode = id ? 'edit' : 'create';
    sessionFormId = id ? Number(id) : null;
    rescheduleSourceId = null;
    const item = id ? ELIPS.getClassSessionById(id) : null;
    if (id && !item) {
        alert('Sesi tidak ditemukan.');
        return;
    }
    closeSessionModal();
    showSessionForm(item, presetDate || null);
}

function openRescheduleForm(id) {
    const item = ELIPS.getClassSessionById(id);
    if (!item) {
        alert('Sesi tidak ditemukan.');
        return;
    }
    if (item.status === 'completed') {
        alert('Sesi yang sudah selesai tidak dapat dijadwalkan ulang.');
        return;
    }
    sessionFormMode = 'reschedule';
    sessionFormId = null;
    rescheduleSourceId = Number(item.id);
    closeSessionModal();
    showSessionForm(item, item.sessionDate);
}

function showSessionForm(item, presetDate) {
    const isEdit = sessionFormMode === 'edit';
    const isReschedule = sessionFormMode === 'reschedule';
    const source = isEdit || isReschedule ? item : null;
    let classId = source ? Number(source.classId) : ((formPreset && formPreset.classId) || getClassId() || '');
    if (!classId) {
        const classes = branchClasses();
        if (classes.length === 1) classId = Number(classes[0].id);
    }
    const classItem = classId ? ELIPS.getClassById(classId) : null;

    document.getElementById('sessionFormTitle').textContent = isEdit
        ? 'Edit Sesi Pertemuan'
        : (isReschedule ? 'Jadwalkan Ulang Sesi' : 'Buat Sesi Pertemuan');
    document.getElementById('sessionFormId').value = isEdit ? sessionFormId : '';
    fillFormClassSelect(classId);
    document.getElementById('sessionFormClass').disabled = isEdit || isReschedule;
    document.getElementById('sessionFormNumber').value = isEdit ? (source.sessionNumber || '') : '';
    document.getElementById('sessionFormDate').value = source
        ? (source.sessionDate || '')
        : (presetDate || selectedDate || dateKey(new Date()));
    document.getElementById('sessionFormTitleInput').value = isEdit ? (source.title || '') : '';
    fillFormModuleSelect(classId, isEdit ? source.moduleId : null);
    document.getElementById('sessionFormStart').value = source ? (source.startTime || '09:00') : ((formPreset && formPreset.start) || '09:00');
    document.getElementById('sessionFormEnd').value = source ? (source.endTime || '11:00') : ((formPreset && formPreset.end) || '11:00');
    document.getElementById('sessionFormLocation').value = source
        ? (source.location || '')
        : (classItem ? (classItem.location || '') : '');
    document.getElementById('sessionFormRoom').value = source
        ? (source.room || '')
        : (classItem ? (classItem.room || '') : '');
    fillFormInstructorSelect(source ? source.instructorId : (classItem ? classItem.instructorId : null));
    document.getElementById('sessionFormPlannedJp').value = source
        ? (Number(source.plannedJp) || 0)
        : (classItem && Number(classItem.plannedJp) > 0 ? Number(classItem.plannedJp) : 4);
    document.getElementById('sessionFormActualJp').value = source ? (Number(source.actualJp) || 0) : 0;

    const statusSelect = document.getElementById('sessionFormStatus');
    statusSelect.innerHTML = SESSION_STATUS_ORDER.map(function (status) {
        return '<option value="' + status + '">' + ELIPS.escapeHtml(SESSION_STATUS_LABELS[status]) + '</option>';
    }).join('');
    statusSelect.value = isEdit ? source.status : 'scheduled';
    document.getElementById('sessionFormNotes').value = isEdit ? (source.notes || '') : '';

    const notice = document.getElementById('sessionFormNotice');
    if (isReschedule) {
        notice.style.display = '';
        notice.innerHTML = '<i class="bi bi-info-circle"></i> Sesi asal <strong>' +
            ELIPS.escapeHtml(source.title || ('Pertemuan ' + source.sessionNumber)) + '</strong> (' +
            ELIPS.escapeHtml(formatDate(source.sessionDate)) +
            ') akan ditandai <em>Dijadwalkan Ulang</em> dan sesi baru dibuat pada tanggal yang Anda pilih.';
    } else {
        notice.style.display = 'none';
        notice.innerHTML = '';
    }

    document.getElementById('sessionFormSubmit').textContent = isEdit
        ? 'Simpan Perubahan'
        : (isReschedule ? 'Jadwalkan Ulang' : 'Buat Sesi');
    document.getElementById('sessionFormModal').style.display = 'flex';
    formPreset = null;
}

function closeSessionForm() {
    document.getElementById('sessionFormModal').style.display = 'none';
    document.getElementById('sessionFormClass').disabled = false;
}

function fillFormClassSelect(selectedId) {
    const select = document.getElementById('sessionFormClass');
    const classes = branchClasses().slice().sort(function (a, b) {
        return String(a.name || '').localeCompare(String(b.name || ''));
    });
    select.innerHTML = '<option value="">-- Pilih Kelas --</option>' + classes.map(function (item) {
        return '<option value="' + item.id + '">' + ELIPS.escapeHtml(item.name + ' (' + item.code + ')') + '</option>';
    }).join('');
    if (selectedId) select.value = String(selectedId);
}

function fillFormModuleSelect(classId, selectedId) {
    const select = document.getElementById('sessionFormModule');
    const classItem = ELIPS.getClassById(classId);
    if (!classItem) {
        select.innerHTML = '<option value="">-- Tanpa modul --</option>';
        return;
    }
    const modules = ELIPS.getModules().filter(function (module) {
        return Number(module.curriculumVersionId) === Number(classItem.curriculumVersionId);
    }).sort(function (a, b) {
        return (Number(a.order) || 0) - (Number(b.order) || 0);
    });
    select.innerHTML = '<option value="">-- Tanpa modul --</option>' + modules.map(function (module) {
        return '<option value="' + module.id + '">' + ELIPS.escapeHtml(module.title) + '</option>';
    }).join('');
    if (selectedId) select.value = String(selectedId);
}

function fillFormInstructorSelect(selectedId) {
    const select = document.getElementById('sessionFormInstructor');
    const instructors = ELIPS.getUsersByRole('instruktur').filter(function (user) {
        return user.status === 'aktif';
    });
    select.innerHTML = '<option value="">-- Belum ditetapkan --</option>' + instructors.map(function (user) {
        return '<option value="' + user.id + '">' + ELIPS.escapeHtml(user.name) + '</option>';
    }).join('');
    if (selectedId) select.value = String(selectedId);
}

function refreshFormModules() {
    const classId = document.getElementById('sessionFormClass').value;
    fillFormModuleSelect(classId, null);
    if (sessionFormMode !== 'create') return;
    const classItem = ELIPS.getClassById(classId);
    if (!classItem) return;
    document.getElementById('sessionFormLocation').value = classItem.location || '';
    document.getElementById('sessionFormRoom').value = classItem.room || '';
    fillFormInstructorSelect(classItem.instructorId);
    if (Number(classItem.plannedJp) > 0) {
        document.getElementById('sessionFormPlannedJp').value = Number(classItem.plannedJp);
    }
}

function saveSessionForm() {
    const classId = Number(document.getElementById('sessionFormClass').value);
    if (!classId) {
        alert('Pilih kelas terlebih dahulu.');
        return;
    }
    const data = {
        classId: classId,
        sessionNumber: Number(document.getElementById('sessionFormNumber').value) || 0,
        title: document.getElementById('sessionFormTitleInput').value.trim(),
        moduleId: document.getElementById('sessionFormModule').value || null,
        sessionDate: document.getElementById('sessionFormDate').value,
        startTime: document.getElementById('sessionFormStart').value,
        endTime: document.getElementById('sessionFormEnd').value,
        location: document.getElementById('sessionFormLocation').value.trim(),
        room: document.getElementById('sessionFormRoom').value.trim(),
        instructorId: document.getElementById('sessionFormInstructor').value || null,
        plannedJp: document.getElementById('sessionFormPlannedJp').value,
        actualJp: document.getElementById('sessionFormActualJp').value,
        status: document.getElementById('sessionFormStatus').value,
        notes: document.getElementById('sessionFormNotes').value.trim()
    };

    let result;
    if (sessionFormMode === 'edit') {
        result = ELIPS.updateSession(sessionFormId, data);
    } else if (sessionFormMode === 'reschedule') {
        result = ELIPS.createSession(Object.assign({}, data, {
            rescheduledFromId: rescheduleSourceId
        }));
    } else {
        result = ELIPS.createSession(data);
    }
    if (!result.ok) {
        alert(result.message);
        return;
    }

    ELIPS.toast(result.message);
    closeSessionForm();
    ensureSessionVisible(classId);
    if (!sessionMatchesStatus({ status: data.status })) setStatusFilter([]);
    renderAllViews();
    const savedId = result.data && result.data.id ? Number(result.data.id) : sessionFormId;
    if (savedId) selectSession(savedId, true);
}

function ensureSessionVisible(classId) {
    const classItem = ELIPS.getClassById(classId);
    if (!classItem) return;
    const branchSelect = document.getElementById('branchFilter');
    const branchValue = classItem.branchId ? String(classItem.branchId) : 'all';
    if (branchSelect.value !== branchValue && optionExists('branchFilter', branchValue)) {
        branchSelect.value = branchValue;
        fillClassFilter();
    }
    if (optionExists('classFilter', classId)) {
        document.getElementById('classFilter').value = String(classId);
    }
    fillInstructorFilter(null);
    fillLocationFilter(null);
}

function cancelSessionFromDetail() {
    const id = currentDetailId;
    if (!id) return;
    if (!confirm('Batalkan sesi ini? Sesi batal tidak dihitung dalam JP aktual dan rekap wajib.')) return;
    const reason = window.prompt('Alasan pembatalan (opsional):') || '';
    const result = ELIPS.setSessionStatus(id, 'cancelled', { reason: reason });
    if (!result.ok) {
        alert(result.message);
        return;
    }
    ELIPS.toast(result.message);
    renderAllViews();
    openSessionModal(id);
}

function completeSessionFromDetail() {
    const id = currentDetailId;
    if (!id) return;
    if (!confirm('Tandai sesi ini selesai? JP aktual diisi otomatis bila masih kosong.')) return;
    const result = ELIPS.setSessionStatus(id, 'completed');
    if (!result.ok) {
        alert(result.message);
        return;
    }
    ELIPS.toast(result.message);
    renderAllViews();
    openSessionModal(id);
}

function deleteSessionFromDetail() {
    const id = currentDetailId;
    if (!id) return;
    if (!confirm('Hapus sesi ini? Sesi yang sudah berlangsung atau memiliki presensi tidak dapat dihapus.')) return;
    const result = ELIPS.deleteSession(id);
    if (!result.ok) {
        alert(result.message);
        return;
    }
    ELIPS.toast(result.message);
    closeSessionModal();
    renderAllViews();
}

// ---------- Filter di URL ----------

function readUrlState() {
    const params = new URLSearchParams(window.location.search);
    return {
        branch: params.get('branch') || 'all',
        classId: params.get('class') || 'all',
        instructor: params.get('instructor') || 'all',
        location: params.get('location') || 'all',
        statuses: (params.get('status') || '').split(',').filter(Boolean),
        month: params.get('month'),
        date: params.get('date'),
        week: params.get('week'),
        sel: params.get('sel')
    };
}

function applyUrlState() {
    const state = readUrlState();
    if (state.branch && optionExists('branchFilter', state.branch)) {
        document.getElementById('branchFilter').value = state.branch;
    }
    fillClassFilter(state.classId);
    fillInstructorFilter(state.instructor);
    fillLocationFilter(state.location);
    setStatusFilter(state.statuses);
    if (state.month && /^\d{4}-\d{2}$/.test(state.month)) {
        const parts = state.month.split('-');
        const monthDate = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
        if (!isNaN(monthDate.getTime())) weekStart = startOfWeek(monthDate);
    }
    const wanted = state.week || state.date;
    if (wanted && /^\d{4}-\d{2}-\d{2}$/.test(wanted)) {
        const date = parseDateKey(wanted);
        if (date) {
            selectedDate = wanted;
            weekStart = startOfWeek(date);
        }
    }
    if (state.sel && /^\d+$/.test(state.sel) && ELIPS.getClassSessionById(Number(state.sel))) {
        selectedSessionId = Number(state.sel);
    }
}

function syncUrlState() {
    const params = new URLSearchParams();
    const branchId = getBranchId();
    if (branchId !== null) params.set('branch', String(branchId));
    const classId = getClassId();
    if (classId !== null) params.set('class', String(classId));
    const instructorSelect = document.getElementById('instructorFilter');
    if (instructorSelect && instructorSelect.value !== 'all') {
        params.set('instructor', instructorSelect.value);
    }
    const locationSelect = document.getElementById('locationFilter');
    if (locationSelect && locationSelect.value !== 'all') {
        params.set('location', locationSelect.value);
    }
    const statuses = selectedStatuses();
    if (statuses.length) params.set('status', statuses.join(','));
    params.set('week', dateKey(weekStart));
    if (selectedSessionId) params.set('sel', String(selectedSessionId));
    const query = params.toString();
    try {
        window.history.replaceState(null, '', window.location.pathname + (query ? '?' + query : '') + window.location.hash);
    } catch (error) {
        // Mode file:// dapat menolak perubahan URL; filter tetap berjalan di halaman.
    }
}

document.addEventListener('DOMContentLoaded', function () {
    if (!ELIPS.requireRole('admin')) return;
    fillBranchFilter();
    applyUrlState();
    document.getElementById('wkGrid').addEventListener('click', onGridClick);
    document.getElementById('wkJalur').addEventListener('click', onJalurClick);
    document.getElementById('wkDetail').addEventListener('click', onDetailClick);
    document.getElementById('wkQueue').addEventListener('click', function (event) {
        const q = event.target.closest('.wk-q');
        if (q) selectSession(Number(q.getAttribute('data-id')), true);
    });
    renderAllViews();
});