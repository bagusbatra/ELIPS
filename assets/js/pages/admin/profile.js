// Direktori: assets/js/pages/admin/profile.js
// ELIPS LMS - skrip halaman admin/profile.php
// Tab: Kelola Akun, Riwayat Absen, Pengajuan Cuti, Pengajuan Lembur.

const PF_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const PF_DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const PF_STATUS = {
    pending: { label: 'Menunggu', cls: 'badge-warning', icon: 'hourglass-split' },
    approved: { label: 'Disetujui', cls: 'badge-success', icon: 'check-circle' },
    rejected: { label: 'Ditolak', cls: 'badge-danger', icon: 'x-circle' },
    cancelled: { label: 'Dibatalkan', cls: 'badge-muted', icon: 'slash-circle' }
};
const PF_TABS = ['akun', 'absen', 'cuti', 'lembur'];

let pfUser = null;
const pfData = { leave: null, overtime: null };
const pfFilter = { leave: 'all', overtime: 'all' };

function pfEsc(v) { return ELIPS.escapeHtml(String(v == null ? '' : v)); }
function pfPad(n) { return String(n).padStart(2, '0'); }
function pfKey(d) { return d.getFullYear() + '-' + pfPad(d.getMonth() + 1) + '-' + pfPad(d.getDate()); }

/** Tanggal hari ini menurut WIB (YYYY-MM-DD), sama dengan aturan absensi. */
function pfToday() {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }); } catch (e) { return pfKey(new Date()); }
}
function pfShift(key, days) {
    const p = key.split('-').map(Number);
    const d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + days));
    return d.getUTCFullYear() + '-' + pfPad(d.getUTCMonth() + 1) + '-' + pfPad(d.getUTCDate());
}
function pfDate(key) {
    if (!key) return '-';
    const p = String(key).slice(0, 10).split('-').map(Number);
    const d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return PF_DAYS[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + PF_MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
}
function pfApiReady() { return !!(ELIPS.api && ELIPS.api.enabled); }

// ---------- Tab ----------
function pfShowTab(name, focus) {
    if (PF_TABS.indexOf(name) === -1) name = 'akun';
    PF_TABS.forEach(function (t) {
        const tab = document.getElementById('tab-' + t);
        const panel = document.getElementById('pf-' + t);
        const on = t === name;
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        panel.hidden = !on;
        if (on && focus) tab.focus();
    });
    if (name === 'cuti') pfLoadRequests('leave');
    if (name === 'lembur') pfLoadRequests('overtime');
    if (name === 'absen' && ELIPS.attendance && !ELIPS.attendance.state.loaded) ELIPS.attendance.refresh();
    try { history.replaceState(null, '', '#' + name); } catch (e) { /* abaikan */ }
}

function pfInitTabs() {
    PF_TABS.forEach(function (t, i) {
        const tab = document.getElementById('tab-' + t);
        tab.addEventListener('click', function () { pfShowTab(t, false); });
        tab.addEventListener('keydown', function (e) {
            let next = null;
            if (e.key === 'ArrowRight') next = PF_TABS[(i + 1) % PF_TABS.length];
            else if (e.key === 'ArrowLeft') next = PF_TABS[(i + PF_TABS.length - 1) % PF_TABS.length];
            else if (e.key === 'Home') next = PF_TABS[0];
            else if (e.key === 'End') next = PF_TABS[PF_TABS.length - 1];
            if (next) { e.preventDefault(); pfShowTab(next, true); }
        });
    });
    window.addEventListener('hashchange', function () { pfShowTab(location.hash.replace('#', ''), false); });
}

// ---------- Kelola akun ----------
function pfFillAccount(user) {
    const name = user.name || 'Admin';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const initials = (parts.length > 1 ? parts[0].charAt(0) + parts[1].charAt(0) : name.slice(0, 2)).toUpperCase();
    document.getElementById('pfAvatar').textContent = initials;
    document.getElementById('pfName').textContent = name;
    document.getElementById('pfEmail').textContent = user.email || '-';
    document.getElementById('pfId').textContent = '#' + user.id;
    document.getElementById('pfPhone').textContent = user.phone || '-';
    document.getElementById('pfSince').textContent = user.createdAt ? pfDate(user.createdAt) : '-';
    document.getElementById('pfStatus').innerHTML = user.status === 'aktif'
        ? '<i class="bi bi-check-circle"></i> Aktif' : '<i class="bi bi-slash-circle"></i> Nonaktif';
    var rb = document.getElementById('pfRoleBadge');
    if (rb) {
        var role = user.role || '';
        var div = user.division || '';
        if (role === 'admin') rb.innerHTML = '<i class="bi bi-shield-check"></i> Admin';
        else if (role === 'karyawan') rb.innerHTML = '<i class="bi bi-person-badge"></i> ' + (div ? ('Karyawan ' + div.charAt(0).toUpperCase() + div.slice(1)) : 'Karyawan');
        else if (role === 'instruktur') rb.innerHTML = '<i class="bi bi-easel"></i> Tentor';
        else if (role === 'peserta') rb.innerHTML = '<i class="bi bi-mortarboard"></i> Peserta';
        else rb.innerHTML = '<i class="bi bi-person"></i> ' + (role || 'Pengguna');
    }
    document.getElementById('pfNameInput').value = user.name || '';
    document.getElementById('pfEmailInput').value = user.email || '';
    document.getElementById('pfPhoneInput').value = user.phone || '';
    const side = document.querySelector('.dashboard-user-name');
    if (side) side.textContent = name;
    const sideAvatar = document.querySelector('.dashboard-avatar');
    if (sideAvatar) sideAvatar.textContent = initials;
}

function pfSaveProfile(event) {
    event.preventDefault();
    const name = document.getElementById('pfNameInput').value.trim();
    const phone = document.getElementById('pfPhoneInput').value.trim();
    if (name.length < 2) { ELIPS.toast('Nama lengkap minimal 2 karakter'); return; }
    const result = ELIPS.updateUser(pfUser.id, { name: name, phone: phone });
    if (!result.ok) { ELIPS.toast(result.message); return; }
    pfUser = result.data || ELIPS.getCurrentUser() || pfUser;
    pfFillAccount(pfUser);
    ELIPS.toast('Profil berhasil diperbarui');
}

function pfSavePassword(event) {
    event.preventDefault();
    if (!pfApiReady()) { ELIPS.toast('Ubah sandi memerlukan koneksi ke server.'); return; }
    const cur = document.getElementById('pfPwCurrent');
    const next = document.getElementById('pfPwNew');
    const conf = document.getElementById('pfPwConfirm');
    if (!cur.value) { ELIPS.toast('Isi sandi lama.'); cur.focus(); return; }
    if (!ELIPS.passwordRules.allValid(next.value)) { ELIPS.toast('Sandi baru belum memenuhi semua aturan.'); next.focus(); return; }
    if (next.value !== conf.value) { ELIPS.toast('Konfirmasi sandi tidak sama.'); conf.focus(); return; }
    const result = ELIPS.api.call('account.password', { currentPassword: cur.value, newPassword: next.value });
    if (!result.ok) { ELIPS.toast(result.message); return; }
    cur.value = ''; next.value = ''; conf.value = '';
    next.dispatchEvent(new Event('input'));
    ELIPS.toast(result.message || 'Sandi berhasil diubah');
}

// ---------- Pengajuan ----------
const PF_KIND = {
    leave: { load: 'request.leave.list', create: 'request.leave.create', cancel: 'request.leave.cancel', list: 'leaveList', summary: 'leaveSummary', noun: 'cuti' },
    overtime: { load: 'request.overtime.list', create: 'request.overtime.create', cancel: 'request.overtime.cancel', list: 'otList', summary: 'otSummary', noun: 'lembur' }
};

function pfLoadRequests(kind, force) {
    if (pfData[kind] && !force) { pfRenderRequests(kind); return; }
    const cfg = PF_KIND[kind];
    if (!pfApiReady()) {
        document.getElementById(cfg.list).innerHTML = '<li class="pf-empty">Fitur ini memerlukan koneksi ke server.</li>';
        document.getElementById(cfg.summary).textContent = 'Server tidak tersambung';
        return;
    }
    const result = ELIPS.api.call(cfg.load, {});
    if (!result.ok) {
        document.getElementById(cfg.list).innerHTML = '<li class="pf-empty">' + pfEsc(result.message) + '</li>';
        document.getElementById(cfg.summary).textContent = 'Gagal memuat';
        return;
    }
    pfData[kind] = Array.isArray(result.data) ? result.data : [];
    pfRenderRequests(kind);
}

function pfRenderChips(kind) {
    const box = document.querySelector('[data-filter-for="' + kind + '"]');
    const items = pfData[kind] || [];
    const counts = { all: items.length };
    Object.keys(PF_STATUS).forEach(function (k) { counts[k] = items.filter(function (r) { return r.status === k; }).length; });
    const order = ['all', 'pending', 'approved', 'rejected', 'cancelled'];
    box.innerHTML = order.map(function (k) {
        const on = pfFilter[kind] === k;
        const label = k === 'all' ? 'Semua' : PF_STATUS[k].label;
        return '<button type="button" class="pf-chip' + (on ? ' is-active' : '') + '" data-status="' + k + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
            pfEsc(label) + ' <span>' + counts[k] + '</span></button>';
    }).join('');
    box.querySelectorAll('.pf-chip').forEach(function (b) {
        b.addEventListener('click', function () { pfFilter[kind] = b.getAttribute('data-status'); pfRenderRequests(kind); });
    });
}

function pfRenderRequests(kind) {
    const cfg = PF_KIND[kind];
    const all = pfData[kind] || [];
    const pending = all.filter(function (r) { return r.status === 'pending'; }).length;
    document.getElementById(cfg.summary).textContent = all.length
        ? all.length + ' pengajuan, ' + pending + ' menunggu'
        : 'Belum ada pengajuan';
    pfRenderChips(kind);
    const shown = all.filter(function (r) { return pfFilter[kind] === 'all' || r.status === pfFilter[kind]; });
    const ul = document.getElementById(cfg.list);
    if (!shown.length) {
        ul.innerHTML = '<li class="pf-empty">' + (all.length ? 'Tidak ada pengajuan dengan status ini.' : 'Belum ada pengajuan ' + cfg.noun + '. Isi formulir di samping untuk mengajukan.') + '</li>';
        return;
    }
    ul.innerHTML = shown.map(function (r) {
        const st = PF_STATUS[r.status] || PF_STATUS.pending;
        let title, meta;
        if (kind === 'leave') {
            title = r.typeLabel + ' · ' + r.days + ' hari';
            meta = pfDate(r.startDate) + (r.endDate !== r.startDate ? ' → ' + pfDate(r.endDate) : '');
        } else {
            const h = Math.floor(r.minutes / 60), m = r.minutes % 60;
            title = 'Lembur ' + (h ? h + ' jam ' : '') + (m ? m + ' menit' : '').trim();
            meta = pfDate(r.workDate) + ' · ' + r.startTime + '–' + r.endTime;
        }
        const cancel = r.status === 'pending'
            ? '<button type="button" class="btn btn-ghost pf-cancel" data-id="' + r.id + '"><i class="bi bi-x-lg"></i> Batalkan</button>' : '';
        const note = r.decisionNote ? '<div class="pf-note">Catatan: ' + pfEsc(r.decisionNote) + '</div>' : '';
        return '<li class="pf-item"><div class="pf-item-top"><div class="pf-item-title">' + pfEsc(title) + '</div>' +
            '<span class="badge ' + st.cls + '"><i class="bi bi-' + st.icon + '"></i> ' + st.label + '</span></div>' +
            '<div class="pf-item-meta">' + pfEsc(meta) + '</div>' +
            '<div class="pf-item-reason">' + pfEsc(r.reason) + '</div>' + note +
            '<div class="pf-item-foot"><span>Diajukan ' + pfEsc(pfDate(String(r.createdAt).slice(0, 10))) + '</span>' + cancel + '</div></li>';
    }).join('');
    ul.querySelectorAll('.pf-cancel').forEach(function (b) {
        b.addEventListener('click', function () { pfCancel(kind, Number(b.getAttribute('data-id'))); });
    });
}

function pfCancel(kind, id) {
    if (!window.confirm('Batalkan pengajuan ' + PF_KIND[kind].noun + ' ini?')) return;
    const result = ELIPS.api.call(PF_KIND[kind].cancel, { id: id });
    ELIPS.toast(result.message || (result.ok ? 'Dibatalkan' : 'Gagal'));
    if (result.ok) pfLoadRequests(kind, true);
}

function pfSubmit(kind, payload, form) {
    if (!pfApiReady()) { ELIPS.toast('Pengajuan memerlukan koneksi ke server.'); return; }
    const result = ELIPS.api.call(PF_KIND[kind].create, payload);
    ELIPS.toast(result.message || (result.ok ? 'Terkirim' : 'Gagal'));
    if (!result.ok) return;
    form.reset();
    pfFilter[kind] = 'all';
    if (kind === 'leave') pfInitLeaveForm(); else pfInitOvertimeForm();
    pfLoadRequests(kind, true);
}

function pfInitLeaveForm() {
    const start = document.getElementById('leaveStart');
    const end = document.getElementById('leaveEnd');
    const today = pfToday();
    start.min = pfShift(today, -30);
    end.min = start.min;
    start.value = today; end.value = today;
    pfCalcLeave();
}
function pfCalcLeave() {
    const s = document.getElementById('leaveStart').value;
    const e = document.getElementById('leaveEnd').value;
    const box = document.getElementById('leaveCalc');
    if (!s || !e) { box.textContent = 'Pilih tanggal untuk melihat lamanya cuti.'; return; }
    const days = Math.round((Date.parse(e) - Date.parse(s)) / 86400000) + 1;
    if (days < 1) { box.textContent = 'Tanggal selesai tidak boleh sebelum tanggal mulai.'; box.classList.add('is-warn'); return; }
    box.classList.toggle('is-warn', days > 90);
    box.textContent = days > 90 ? 'Maksimal 90 hari kalender per pengajuan.' : 'Lama cuti: ' + days + ' hari kalender';
}

function pfInitOvertimeForm() {
    const date = document.getElementById('otDate');
    const today = pfToday();
    date.min = pfShift(today, -30);
    date.max = pfShift(today, 30);
    date.value = today;
    pfCalcOvertime();
}
function pfCalcOvertime() {
    const s = document.getElementById('otStart').value;
    const e = document.getElementById('otEnd').value;
    const box = document.getElementById('otCalc');
    box.classList.remove('is-warn');
    if (!s || !e) { box.textContent = 'Isi jam untuk melihat durasi lembur.'; return; }
    const toMin = function (t) { const p = t.split(':'); return Number(p[0]) * 60 + Number(p[1]); };
    const mins = toMin(e) - toMin(s);
    if (mins <= 0) { box.textContent = 'Jam selesai harus setelah jam mulai.'; box.classList.add('is-warn'); return; }
    if (mins < 15 || mins > 720) { box.textContent = 'Durasi harus 15 menit sampai 12 jam.'; box.classList.add('is-warn'); return; }
    box.textContent = 'Durasi lembur: ' + Math.floor(mins / 60) + ' jam ' + (mins % 60) + ' menit';
}

document.addEventListener('DOMContentLoaded', function () {
    var sessionUser = ELIPS.getSessionUser ? ELIPS.getSessionUser() : (ELIPS.getCurrentUser ? ELIPS.getCurrentUser() : null);
    var role = (sessionUser && sessionUser.role === 'karyawan') ? 'karyawan' : 'admin';
    pfUser = ELIPS.attendance.init({ role: role });
    if (!pfUser) return;
    pfFillAccount(pfUser);
    pfInitTabs();

    document.getElementById('pfProfileForm').addEventListener('submit', pfSaveProfile);
    document.getElementById('pfProfileReset').addEventListener('click', function () { pfFillAccount(pfUser); ELIPS.toast('Perubahan dibatalkan'); });
    document.getElementById('pfPasswordForm').addEventListener('submit', pfSavePassword);
    ELIPS.passwordRules.attach(document.getElementById('pfPwNew'), document.getElementById('pfPwRules'));
    ELIPS.passwordRules.bindToggles(document.getElementById('pfPasswordForm'));

    pfInitLeaveForm();
    pfInitOvertimeForm();
    ['leaveStart', 'leaveEnd'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', function () {
            if (id === 'leaveStart') document.getElementById('leaveEnd').min = this.value;
            pfCalcLeave();
        });
    });
    ['otStart', 'otEnd'].forEach(function (id) { document.getElementById(id).addEventListener('input', pfCalcOvertime); });

    document.getElementById('leaveForm').addEventListener('submit', function (e) {
        e.preventDefault();
        pfSubmit('leave', {
            leaveType: document.getElementById('leaveType').value,
            startDate: document.getElementById('leaveStart').value,
            endDate: document.getElementById('leaveEnd').value,
            reason: document.getElementById('leaveReason').value
        }, this);
    });
    document.getElementById('overtimeForm').addEventListener('submit', function (e) {
        e.preventDefault();
        pfSubmit('overtime', {
            workDate: document.getElementById('otDate').value,
            startTime: document.getElementById('otStart').value,
            endTime: document.getElementById('otEnd').value,
            reason: document.getElementById('otReason').value
        }, this);
    });

    pfShowTab(location.hash.replace('#', '') || 'akun', false);
});