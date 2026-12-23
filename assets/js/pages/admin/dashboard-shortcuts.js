// Direktori: assets/js/pages/admin/dashboard-shortcuts.js
// ELIPS LMS - shortcut alur utama di admin/dashboard.php:
// kirim link aktivasi, tandai sesi selesai (presensi), akhiri kursus,
// ubah jadwal, dan konfirmasi sertifikat.

(function () {
    'use strict';

    const SHOWN = 6;
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const STATUS_LABEL = { late: 'Terlambat', permission: 'Izin', sick: 'Sakit', excused: 'Dispensasi', absent: 'Tidak hadir', present: 'Hadir' };
    const KEPT_WHEN_UNCHECKED = ['permission', 'sick', 'excused'];

    let data = null;
    const expanded = {};
    let attend = null;   // { session, ending, students }
    let moving = null;   // sesi yang sedang diubah jadwalnya
    let opener = null;

    const $ = function (id) { return document.getElementById(id); };
    const esc = function (v) { return ELIPS.escapeHtml(String(v == null ? '' : v)); };

    function call(action, payload) {
        const result = ELIPS.api.call(action, payload || {});
        return result || { ok: false, message: 'Server tidak merespons.' };
    }

    // ---------- Format ----------

    function parseDate(key) {
        const p = String(key).split('-').map(Number);
        return new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    }
    function shortDate(key) {
        const d = parseDate(key);
        return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
    }
    function dayLabel(key) {
        const diff = Math.round((parseDate(key) - parseDate(data.today)) / 86400000);
        if (diff === 0) return 'Hari ini';
        if (diff === -1) return 'Kemarin';
        if (diff === 1) return 'Besok';
        if (diff === 2) return 'Lusa';
        return DAYS[parseDate(key).getUTCDay()] + ', ' + shortDate(key);
    }
    function isoDate(iso) {
        if (!iso) return '';
        return shortDate(new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }));
    }
    function timeRange(s) {
        return s.start ? s.start + (s.end ? '–' + s.end : '') : 'Jam belum diisi';
    }
    function meeting(s) {
        return 'Pertemuan ' + s.number + (s.total >= s.number ? '/' + s.total : '');
    }
    function sessionSub(s) {
        return s.className + ' · ' + meeting(s);
    }
    function rupiah(n) {
        return 'Rp ' + Number(n || 0).toLocaleString('id-ID');
    }

    // ---------- Daftar ----------

    function button(label, action, key, style) {
        return '<button type="button" class="ds-btn ' + (style || 'ds-btn-primary') + '" data-ds="' + action + '" data-key="' + esc(key) + '">' + esc(label) + '</button>';
    }

    function line(name, meta, actions) {
        return '<div class="ds-line"><div class="ds-line-text"><strong>' + esc(name) + '</strong><span>' + esc(meta) + '</span></div>' + (actions || '') + '</div>';
    }

    /** Tampilkan sebagian dulu; sisanya lewat tombol supaya dashboard tidak memanjang. */
    function fill(boxId, items, total, render, empty) {
        const box = $(boxId);
        if (!items.length) {
            box.innerHTML = '<p class="ds-empty">' + esc(empty) + '</p>';
            return;
        }
        const list = expanded[boxId] ? items : items.slice(0, SHOWN);
        let html = list.map(render).join('');
        if (items.length > SHOWN) {
            html += '<button type="button" class="ds-link" data-ds="more" data-key="' + boxId + '">' +
                (expanded[boxId] ? 'Ringkas' : 'Tampilkan ' + (items.length - SHOWN) + ' lainnya') + '</button>';
        }
        if (total > items.length) html += '<p class="ds-empty">' + (total - items.length) + ' data lagi ada di halaman kelolanya.</p>';
        box.innerHTML = html;
    }

    function renderStudents() {
        const s = data.students;
        $('dsNewCount').textContent = s.new.count;
        $('dsWaitingCount').textContent = s.waiting.count;
        $('dsActiveCount').textContent = s.active.count;

        fill('dsNew', s.new.items, s.new.count, function (r) {
            return line(r.name, r.course + ' · daftar ' + isoDate(r.createdAt), button('Kirim link', 'link', 'new:' + r.id));
        }, 'Belum ada pendaftar baru.');

        fill('dsWaiting', s.waiting.items, s.waiting.count, function (r) {
            const expired = r.sentAt && (Date.now() - new Date(r.sentAt).getTime()) > 7 * 86400000;
            return line(r.name, r.course + ' · ' + (expired ? 'link kedaluwarsa, dikirim ' : 'dikirim ') + isoDate(r.sentAt),
                button('Kirim ulang', 'link', 'waiting:' + r.id, 'ds-btn-ghost'));
        }, 'Tidak ada yang menunggu aktivasi.');

        fill('dsActive', s.active.items, s.active.count, function (r) {
            return line(r.name, r.className + (r.startDate ? ' · mulai ' + shortDate(r.startDate) : ' · tanggal mulai belum diisi'));
        }, 'Tidak ada siswa yang menunggu kelas mulai.');
    }

    function sessionCard(s, pending) {
        let badge = '';
        if (s.live) badge = ' · berlangsung';
        else if (!pending && s.marked) badge = ' · sudah ditandai';
        const meta = meeting(s) + (s.last ? ' (terakhir)' : '') + ' · ' + (s.instructorName || 'Tentor belum ditetapkan') + (s.room ? ' · ' + s.room : '');
        let actions = '';
        if (pending) {
            actions += s.last ? button('Akhiri kursus', 'attend', s.id, 'ds-btn-dark') : button('Tandai selesai', 'attend', s.id);
        }
        if (!s.marked) actions += button('Ubah jadwal', 'move', s.id, 'ds-btn-ghost');
        return '<article class="ds-session"><div class="ds-session-time">' + esc(dayLabel(s.date) + ' · ' + timeRange(s) + badge) + '</div>' +
            '<div class="ds-session-name">' + esc(s.className) + '</div><div class="ds-session-meta">' + esc(meta) + '</div>' +
            (actions ? '<div class="ds-session-actions">' + actions + '</div>' : '') + '</article>';
    }

    function renderSchedule() {
        const s = data.schedule;
        $('dsPendingCount').textContent = s.pending.length;
        $('dsTodayCount').textContent = s.today.length;
        $('dsUpcomingCount').textContent = s.upcoming.length;
        fill('dsPending', s.pending, s.pending.length, function (x) { return sessionCard(x, true); }, 'Semua sesi sudah ditandai.');
        fill('dsToday', s.today, s.today.length, function (x) { return sessionCard(x, false); }, 'Tidak ada sesi lain hari ini.');
        fill('dsUpcoming', s.upcoming, s.upcoming.length, function (x) { return sessionCard(x, false); }, 'Tidak ada sesi besok dan lusa.');
    }

    function certTile(name, meta, action) {
        return '<div class="ds-tile">' + line(name, meta, action) + '</div>';
    }

    function renderCertificates() {
        const c = data.certificates;
        const tiles = [];
        c.ready.items.forEach(function (x) {
            tiles.push(certTile(x.name, x.course + ' · nilai lengkap, lunas', button('Konfirmasi', 'issue', x.enrollmentId)));
        });
        c.draft.items.forEach(function (x) {
            tiles.push(certTile(x.name, x.course + ' · ' + (x.reason ? 'draft, pembayaran belum lunas' : 'draft menunggu persetujuan'),
                x.reason ? '<a class="ds-btn ds-btn-ghost" href="' + ELIPS.basePathPrefix() + 'admin/payments.php">Tagihan</a>' : button('Konfirmasi', 'approve', x.id)));
        });
        c.held.items.forEach(function (x) {
            const left = /sisa (Rp [\d.]+)/.exec(x.reason || '');
            tiles.push(certTile(x.name, x.course + ' · ' + (left ? 'sisa ' + left[1] : 'belum lunas'), '<a class="ds-btn ds-btn-ghost" href="' + ELIPS.basePathPrefix() + 'admin/payments.php">Tagihan</a>'));
        });
        c.grading.items.forEach(function (x) {
            tiles.push(certTile(x.className, 'Menunggu nilai tentor' + (x.instructorName ? ' · ' + x.instructorName : ''), ''));
        });
        data.payments.items.forEach(function (x) {
            tiles.push(certTile(x.name, 'Bukti bayar ' + rupiah(x.amount) + ' · ' + x.course, '<a class="ds-btn ds-btn-ghost" href="' + ELIPS.basePathPrefix() + 'admin/payments.php">Periksa</a>'));
        });
        fill('dsCerts', tiles, tiles.length, function (t) { return t; }, 'Tidak ada sertifikat atau pembayaran yang perlu ditindak.');
    }

    function render() {
        renderStudents();
        renderSchedule();
        renderCertificates();
        const d = parseDate(data.today);
        $('dsNow').textContent = DAYS[d.getUTCDay()] + ', ' + shortDate(data.today) + ' ' + d.getUTCFullYear() + ' · ' + data.time + ' WIB';
    }

    function load() {
        const result = call('dashboard.shortcuts');
        const error = $('dsError');
        if (!result.ok || !result.data) {
            error.textContent = result.message || 'Shortcut gagal dimuat.';
            error.hidden = false;
            return;
        }
        error.hidden = true;
        data = result.data;
        render();
    }

    /** Muat ulang shortcut dan kalender setelah ada perubahan. */
    function refresh() {
        load();
        if (typeof window.renderDashboardSchedule === 'function') window.renderDashboardSchedule(ELIPS.getClassSessions() || []);
    }

    // ---------- Pop-up umum ----------

    function openModal(id) {
        opener = document.activeElement;
        const modal = $(id);
        modal.hidden = false;
        const first = modal.querySelector('input:not([readonly]), select, .ds-close');
        if (first) first.focus();
    }

    function closeModals() {
        document.querySelectorAll('.ds-modal').forEach(function (m) { m.hidden = true; });
        attend = null;
        moving = null;
        if (opener && document.body.contains(opener)) opener.focus();
    }

    function showError(id, message) {
        const el = $(id);
        el.textContent = message || '';
        el.hidden = !message;
    }

    function findSession(id) {
        const s = data.schedule;
        return s.pending.concat(s.today, s.upcoming).find(function (x) { return x.id === id; });
    }

    // ---------- Kirim link aktivasi ----------

    function sendLink(key) {
        const parts = key.split(':');
        const group = parts[0];
        const row = data.students[group].items.find(function (x) { return x.id === Number(parts[1]); });
        if (!row) return;
        if (group === 'waiting' && !window.confirm('Buat link aktivasi baru untuk ' + row.name + '? Link lama tidak akan berlaku lagi.')) return;

        const result = call('registration.sendActivation', { id: row.id });
        if (!result.ok) {
            ELIPS.toast(result.message || 'Gagal membuat link aktivasi.');
            return;
        }
        const info = result.data || {};
        const hasLink = !!info.link;
        $('dsLinkTitle').textContent = hasLink ? 'Kirim link aktivasi' : 'Siswa sudah punya akun';
        $('dsLinkSub').textContent = hasLink
            ? 'Akun aktif setelah siswa membuat kata sandi'
            : 'Sudah didaftarkan ke kelas dan tagihannya dibuat';
        $('dsLinkInfo').innerHTML = '<strong>' + esc(row.name) + '</strong><br>' + esc(row.course + ' · ' + row.className) + '<br>' + esc(row.email + ' · ' + row.phone);
        $('dsLinkField').hidden = !hasLink;
        $('dsLinkCopy').hidden = !hasLink;
        $('dsLinkInput').value = info.link || '';
        const wa = $('dsLinkWa');
        wa.hidden = !info.waUrl;
        if (info.waUrl) wa.href = info.waUrl;
        openModal('dsLinkModal');
        load();
    }

    function copyLink() {
        const input = $('dsLinkInput');
        const done = function () { ELIPS.toast('Link disalin.'); };
        const fallback = function () {
            input.select();
            if (document.execCommand('copy')) done();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(input.value).then(done, fallback);
        else fallback();
    }

    // ---------- Tandai selesai / akhiri kursus ----------

    function checkboxes() {
        return Array.prototype.slice.call($('dsStudentList').querySelectorAll('input[type=checkbox]'));
    }

    function updateCount() {
        const boxes = checkboxes();
        const on = boxes.filter(function (b) { return b.checked; }).length;
        $('dsAttendCount').textContent = 'Hadir ' + on + ' dari ' + boxes.length;
        $('dsAttendAll').textContent = boxes.length && on === boxes.length ? 'Kosongkan' : 'Centang semua';
    }

    function openAttendance(id) {
        const session = findSession(id);
        if (!session) return;
        const result = call('dashboard.sessionStudents', { sessionId: id });
        if (!result.ok) {
            ELIPS.toast(result.message || 'Daftar siswa gagal dimuat.');
            return;
        }
        attend = { session: session, ending: session.last, students: result.data.students };
        showError('dsAttendError', '');
        $('dsAttendTitle').textContent = session.last ? 'Akhiri kursus' : 'Tandai sesi selesai';
        $('dsAttendSub').textContent = sessionSub(session) + ' · ' + dayLabel(session.date) + ' ' + timeRange(session);
        const warn = $('dsAttendWarn');
        warn.hidden = !session.last;
        if (session.last) {
            const warnings = result.data.warnings || [];
            warn.innerHTML = 'Sesi terakhir. Setelah kursus diakhiri, tentor bisa mengisi penilaian siswa.' +
                (warnings.length ? '<ul>' + warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' : '');
        }
        $('dsStudentList').innerHTML = attend.students.length ? attend.students.map(function (st, i) {
            const checked = st.status === 'present' || st.status === 'late';
            const note = st.status && st.status !== 'present' ? '<em>' + esc(STATUS_LABEL[st.status] || st.status) + '</em>' : '';
            return '<label class="ds-student"><input type="checkbox" data-index="' + i + '"' + (checked ? ' checked' : '') + '><span>' + esc(st.name) + '</span>' + note + '</label>';
        }).join('') : '<p class="ds-empty">Belum ada peserta aktif di kelas ini.</p>';
        $('dsAttendSave').textContent = session.last ? 'Simpan presensi & akhiri' : 'Simpan & tandai selesai';
        // Tanpa jumlah pertemuan, sesi terakhir di jadwal belum tentu akhir kursus.
        $('dsAttendOnly').hidden = !(session.last && !session.total && !session.marked);
        $('dsAttendAll').hidden = !attend.students.length;
        updateCount();
        openModal('dsAttendModal');
    }

    function attendanceRecords() {
        return checkboxes().map(function (box) {
            const student = attend.students[Number(box.dataset.index)];
            let status = 'absent';
            if (box.checked) status = student.status === 'late' ? 'late' : 'present';
            else if (KEPT_WHEN_UNCHECKED.indexOf(student.status) !== -1) status = student.status;
            return { enrollmentId: student.enrollmentId, status: status };
        });
    }

    function saveAttendance(endCourse) {
        if (!attend) return;
        const session = attend.session;
        const records = attendanceRecords();
        if (records.length && !checkboxes().some(function (b) { return b.checked; }) &&
            !window.confirm('Tidak ada siswa yang dicentang. Simpan semua sebagai tidak hadir?')) return;

        const save = $('dsAttendSave');
        save.disabled = true;
        let result = records.length ? call('attendance.saveBulk', { sessionId: session.id, records: records }) : { ok: true };
        if (result.ok && !session.marked) result = call('session.status', { id: session.id, status: 'completed' });
        if (result.ok && endCourse) result = call('class.close', { id: session.classId, confirm: true });
        save.disabled = false;

        if (!result.ok) {
            showError('dsAttendError', result.message || 'Gagal menyimpan.');
            return;
        }
        closeModals();
        ELIPS.toast(endCourse ? 'Kursus diakhiri. Tentor sekarang bisa mengisi penilaian.' : 'Presensi disimpan dan sesi ditandai selesai.');
        refresh();
    }

    // ---------- Ubah jadwal ----------

    function openMove(id) {
        const session = findSession(id);
        if (!session) return;
        moving = session;
        showError('dsMoveError', '');
        $('dsMoveSub').textContent = sessionSub(session);
        $('dsMoveDate').value = session.date;
        $('dsMoveStart').value = session.start;
        $('dsMoveEnd').value = session.end;
        $('dsMoveRoom').value = session.room;
        $('dsMoveReason').value = '';
        const select = $('dsMoveTutor');
        const known = data.instructors.some(function (t) { return t.id === session.instructorId; });
        select.innerHTML = (known ? '' : '<option value="">' + esc(session.instructorName || 'Belum ditetapkan') + '</option>') +
            data.instructors.map(function (t) { return '<option value="' + t.id + '">' + esc(t.name) + '</option>'; }).join('');
        select.value = known ? String(session.instructorId) : '';
        openModal('dsMoveModal');
    }

    function saveMove() {
        if (!moving) return;
        const changes = {
            sessionDate: $('dsMoveDate').value,
            startTime: $('dsMoveStart').value,
            endTime: $('dsMoveEnd').value,
            room: $('dsMoveRoom').value.trim()
        };
        if ($('dsMoveTutor').value) changes.instructorId = Number($('dsMoveTutor').value);
        const reason = $('dsMoveReason').value.trim();
        if (reason) {
            const current = ELIPS.getClassSessionById ? ELIPS.getClassSessionById(moving.id) : null;
            const note = 'Jadwal diubah dari ' + moving.date + ' ' + moving.start + ': ' + reason;
            changes.notes = current && current.notes ? current.notes + '\n' + note : note;
        }
        const result = call('session.update', { id: moving.id, data: changes });
        if (!result.ok) {
            showError('dsMoveError', result.message || 'Jadwal gagal disimpan.');
            return;
        }
        closeModals();
        ELIPS.toast('Jadwal diperbarui.');
        refresh();
    }

    // ---------- Sertifikat ----------

    function issue(enrollmentId) {
        const item = data.certificates.ready.items.find(function (x) { return x.enrollmentId === enrollmentId; });
        if (!item || !window.confirm('Terbitkan sertifikat ' + item.course + ' untuk ' + item.name + '? Nomor sertifikat akan dibuat dan tidak dapat diubah.')) return;
        const result = call('cert.issue', { classId: item.classId, enrollmentIds: [enrollmentId] });
        ELIPS.toast(result.message || (result.ok ? 'Sertifikat diterbitkan.' : 'Gagal menerbitkan sertifikat.'));
        if (result.ok) load();
    }

    function approve(id) {
        const item = data.certificates.draft.items.find(function (x) { return x.id === id; });
        if (!item || !window.confirm('Setujui dan terbitkan e-sertifikat ' + item.name + '?')) return;
        const result = call('certificate.approve', { id: id });
        ELIPS.toast(result.message || (result.ok ? 'Sertifikat diterbitkan.' : 'Gagal menyetujui sertifikat.'));
        if (result.ok) load();
    }

    // ---------- Inisialisasi ----------

    function onClick(e) {
        const target = e.target.closest('[data-ds]');
        if (!target) return;
        const key = target.dataset.key;
        switch (target.dataset.ds) {
            case 'link': sendLink(key); break;
            case 'attend': openAttendance(Number(key)); break;
            case 'move': openMove(Number(key)); break;
            case 'issue': issue(Number(key)); break;
            case 'approve': approve(Number(key)); break;
            case 'more': expanded[key] = !expanded[key]; render(); break;
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        const user = ELIPS.getSessionUser ? ELIPS.getSessionUser() : (ELIPS.getCurrentUser ? ELIPS.getCurrentUser() : null);
        const root = $('dsRoot');
        if (!root || !user || !(user.role === 'admin' || (user.role === 'karyawan' && window.ELIPS_PAGE_GRANTED))) return;
        // Tidak ada satu pun bagian shortcut yang diizinkan: tidak perlu meminta data.
        if (!root.querySelector(':scope > section:not([hidden])')) { root.hidden = true; return; }
        if (!ELIPS.api || !ELIPS.api.enabled) {
            $('dsError').textContent = 'Shortcut membutuhkan koneksi ke server.';
            $('dsError').hidden = false;
            return;
        }

        root.addEventListener('click', onClick);
        document.querySelectorAll('.ds-modal').forEach(function (modal) {
            // Di luar <main>: tidak ikut animasi muncul dan selalu di atas tombol mengambang.
            document.body.appendChild(modal);
            modal.addEventListener('click', function (e) {
                if (e.target === modal || e.target.closest('[data-ds-close]')) closeModals();
            });
        });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModals(); });
        $('dsLinkCopy').addEventListener('click', copyLink);
        $('dsStudentList').addEventListener('change', updateCount);
        $('dsAttendAll').addEventListener('click', function () {
            const boxes = checkboxes();
            const all = boxes.every(function (b) { return b.checked; });
            boxes.forEach(function (b) { b.checked = !all; });
            updateCount();
        });
        $('dsAttendForm').addEventListener('submit', function (e) {
            e.preventDefault();
            saveAttendance(attend && attend.ending);
        });
        $('dsAttendOnly').addEventListener('click', function () { saveAttendance(false); });
        $('dsMoveForm').addEventListener('submit', function (e) {
            e.preventDefault();
            saveMove();
        });
        load();
    });
})();