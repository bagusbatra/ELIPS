// Direktori: assets/js/pages/admin/academic-timeline.js
// ELIPS LMS - Linimasa Angkatan pada halaman Kurikulum & Kelas (admin).
// Hanya tampilan: semua perubahan data lewat fungsi dan API yang sudah ada
// (class.close, class.reopen, modal peserta/tentor/akses materi di academic.js).
// Server tetap memeriksa hak akses dan semua aturan.
(function (ELIPS) {
    'use strict';

    var MONTHS = 6;
    var LANE_H = 46;
    var NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var FULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var STATUS = {
        open: 'Pendaftaran', ongoing: 'Berlangsung', late: 'Perlu ditutup', done: 'Selesai'
    };
    var ATTN_LABEL = {
        late: 'Menampilkan kelas yang melewati perkiraan selesai tetapi belum ditutup.',
        nosession: 'Menampilkan kelas aktif yang belum punya jadwal sesi.',
        notutor: 'Menampilkan kelas aktif yang belum punya tentor.'
    };
    var VERSION_LABEL = { published: 'Published', locked: 'Terkunci', draft: 'Draft', retired: 'Retired' };

    var viewStart = null;      // Date: tanggal 1 bulan pertama yang tampil
    var statusFilter = 'all';
    var attn = '';
    var selectedId = null;
    var timelinePage = 1;
    var timelineSig = '';
    var focusSelected = false;
    var PAGE_SIZE = 20;

    var esc = function (v) { return ELIPS.escapeHtml(String(v == null ? '' : v)); };
    var $ = function (id) { return document.getElementById(id); };

    // ---------- Tanggal ----------

    function iso(d) {
        return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }
    function parse(v) {
        var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || ''));
        return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
    }
    function dayNum(d) { return Math.round(d.getTime() / 86400000); }
    function monthStart(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
    function addMonths(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); }
    function fmt(v) {
        var d = typeof v === 'string' ? parse(v) : v;
        return d ? d.getDate() + ' ' + NAMES[d.getMonth()] + ' ' + d.getFullYear() : '-';
    }
    function todayDate() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
    function rangeEnd() { return addMonths(viewStart, MONTHS); }
    function pct(d) {
        var a = dayNum(viewStart), b = dayNum(rangeEnd());
        return (dayNum(d) - a) / (b - a) * 100;
    }

    // ---------- Data ----------

    function statusOf(k) {
        var end = parse(k.periodEnd);
        if (k.status === 'completed') return { key: 'done', label: 'Selesai' };
        if (k.status === 'cancelled') return { key: 'done', label: 'Dibatalkan' };
        if (k.status === 'archived') return { key: 'done', label: 'Diarsipkan' };
        if (k.status === 'ongoing') {
            if (end && end < todayDate()) return { key: 'late', label: 'Perlu ditutup' };
            return { key: 'ongoing', label: 'Berlangsung' };
        }
        return { key: 'open', label: 'Pendaftaran' };
    }
    function isActive(k) { return statusOf(k).key !== 'done'; }
    function sessionsOf(k) {
        return ELIPS.getSessionsByClass(k.id).filter(function (s) {
            return s.status !== 'cancelled' && s.status !== 'rescheduled';
        });
    }
    function versionOf(k) { return ELIPS.getCurriculumVersionById(k.curriculumVersionId); }

    function matchesAttn(k) {
        if (!attn) return true;
        if (attn === 'late') return statusOf(k).key === 'late';
        if (attn === 'nosession') return isActive(k) && sessionsOf(k).length === 0;
        if (attn === 'notutor') return isActive(k) && !k.instructorId;
        return true;
    }

    function filteredClasses() {
        var course = $('classCourseFilter').value;
        var branch = $('classBranchFilter').value;
        var q = $('acSearch').value.trim().toLowerCase();
        return ELIPS.getClasses().filter(function (k) {
            if (course !== 'all' && Number(k.courseId) !== Number(course)) return false;
            if (branch !== 'all' && Number(k.branchId) !== Number(branch)) return false;
            if (q) {
                var c = ELIPS.getCourseById(k.courseId);
                var hay = (k.name + ' ' + k.code + ' ' + (c ? c.title : '') + ' ' + (k.instructorName || '')).toLowerCase();
                if (hay.indexOf(q) === -1) return false;
            }
            return true;
        });
    }

    // ---------- Linimasa ----------

    function lanes(items) {
        var ends = [];
        items.sort(function (a, b) { return a.s - b.s; }).forEach(function (it) {
            var lane = 0;
            while (ends[lane] !== undefined && ends[lane] >= it.s) lane++;
            ends[lane] = it.e;
            it.lane = lane;
        });
        return ends.length || 1;
    }

    function ticksHtml(k, s, e) {
        var from = dayNum(viewStart), to = dayNum(rangeEnd());
        var out = '';
        sessionsOf(k).forEach(function (se) {
            var d = parse(se.sessionDate);
            if (!d) return;
            var n = dayNum(d);
            if (n < from || n >= to) return;
            var width = Math.max(e - s, 1);
            var left = (n - s) / width * 100;
            if (left < 2 || left > 98) left = Math.min(98, Math.max(2, left));
            out += '<i class="ac-tick' + (se.status === 'completed' ? ' is-done' : '') + '" style="left:' + left.toFixed(2) + '%"></i>';
        });
        return out;
    }

    function barHtml(k, item, total) {
        var st = statusOf(k);
        var from = dayNum(viewStart), to = dayNum(rangeEnd());
        var s = Math.max(item.s, from), e = Math.min(item.e + 1, to);
        var left = (s - from) / (to - from) * 100;
        var width = (e - s) / (to - from) * 100;
        var cls = 'ac-bar is-' + st.key + (Number(k.id) === Number(selectedId) ? ' is-active' : '')
            + (item.s < from ? ' is-cl' : '') + (item.e + 1 > to ? ' is-cr' : '');
        var title = k.name + ' · ' + st.label + ' · ' + fmt(k.periodStart) + ' - ' + fmt(k.periodEnd);
        return '<button type="button" class="' + cls + '" data-class="' + k.id + '" style="left:' + left.toFixed(3) + '%;width:' + width.toFixed(3)
            + '%;top:' + (item.lane * LANE_H + 8) + 'px" title="' + esc(title) + '">'
            + '<span class="ac-bar-label">' + esc(k.name) + '</span>' + ticksHtml(k, s, e) + '</button>';
    }

    function monthsHeader() {
        var out = '';
        for (var i = 0; i < MONTHS; i++) {
            var m = addMonths(viewStart, i);
            out += '<div class="ac-month" style="left:' + pct(m).toFixed(3) + '%;width:' + (pct(addMonths(m, 1)) - pct(m)).toFixed(3) + '%">'
                + NAMES[m.getMonth()] + (m.getMonth() === 0 || i === 0 ? ' ' + m.getFullYear() : '') + '</div>';
        }
        return out;
    }

    function todayLine() {
        var t = todayDate();
        if (t < viewStart || t >= rangeEnd()) return '';
        return '<i class="ac-today" style="left:' + pct(t).toFixed(3) + '%"></i>';
    }

    function versionChips(courseId) {
        return ELIPS.getCurriculumVersions().filter(function (v) { return Number(v.courseId) === Number(courseId); })
            .sort(function (a, b) { return Number(a.id) - Number(b.id); })
            .map(function (v) {
                return '<button type="button" class="ac-vchip is-' + esc(v.status) + '" data-version="' + v.id + '" title="Lihat isi kurikulum">'
                    + (v.status === 'locked' ? '<i class="bi bi-lock-fill" aria-hidden="true"></i>' : '')
                    + 'v' + esc(v.code) + ' · ' + (VERSION_LABEL[v.status] || esc(v.status)) + '</button>';
            }).join('');
    }

    function renderTimeline(list) {
        var box = $('acTimeline');
        var byCourse = {};
        var undated = [];
        list.forEach(function (k) {
            var s = parse(k.periodStart), e = parse(k.periodEnd) || s;
            if (!s) { undated.push(k); return; }
            if (e < s) e = s;
            (byCourse[k.courseId] = byCourse[k.courseId] || []).push({ k: k, s: dayNum(s), e: dayNum(e) });
        });
        var from = dayNum(viewStart), to = dayNum(rangeEnd());
        var courseIds = Object.keys(byCourse).sort(function (a, b) {
            var ca = ELIPS.getCourseById(Number(a)), cb = ELIPS.getCourseById(Number(b));
            return String(ca ? ca.title : '').localeCompare(String(cb ? cb.title : ''), 'id');
        });

        var html = '<div class="ac-row ac-head"><div class="ac-label">Kursus · versi kurikulum</div><div class="ac-track ac-head-track">' + monthsHeader() + todayLine().replace('ac-today', 'ac-today ac-today-head') + '</div></div>';
        var outside = 0;
        courseIds.forEach(function (id) {
            var course = ELIPS.getCourseById(Number(id));
            var items = byCourse[id];
            var visible = items.filter(function (it) { return it.e + 1 > from && it.s < to; });
            outside += items.length - visible.length;
            var n = visible.length ? lanes(visible) : 1;
            html += '<div class="ac-row"><div class="ac-label"><span class="ac-course">' + esc(course ? course.title : 'Kursus #' + id) + '</span>'
                + '<span class="ac-vchips">' + versionChips(id) + '</span></div>'
                + '<div class="ac-track" style="height:' + (n * LANE_H + 16) + 'px">' + todayLine()
                + (visible.length ? visible.map(function (it) { return barHtml(it.k, it, n); }).join('')
                    : '<span class="ac-none">Tidak ada angkatan pada rentang ini (' + items.length + ' di luar rentang)</span>')
                + '</div></div>';
        });
        if (!courseIds.length && !undated.length) {
            html += '<div class="ac-empty">Tidak ada kelas yang cocok dengan filter.</div>';
        }
        if (undated.length) {
            html += '<div class="ac-row"><div class="ac-label"><span class="ac-course">Belum bertanggal</span><span class="ac-vchips"><span class="crs-meta">Tanggal mulai belum diisi</span></span></div>'
                + '<div class="ac-track ac-undated">' + undated.map(function (k) {
                    return '<button type="button" class="ac-chipbar' + (Number(k.id) === Number(selectedId) ? ' is-active' : '') + '" data-class="' + k.id + '">' + esc(k.name) + '</button>';
                }).join('') + '</div></div>';
        }
        box.innerHTML = html;
        return outside;
    }

    // ---------- Antrean ----------

    function renderQueue() {
        var qbox = $('acQueue'), list = $('acQueueList');
        var classes = ELIPS.getClasses();
        var drafts = ELIPS.getCurriculumVersions().filter(function (v) { return v.status === 'draft'; }).length;
        var count = function (key) { var save = attn; attn = key; var n = classes.filter(matchesAttn).length; attn = save; return n; };
        var items = [
            { key: 'late', n: count('late'), icon: 'flag', tone: 'alert', label: 'Kelas lewat perkiraan selesai', hint: 'Tutup pembelajaran' },
            { key: 'nosession', n: count('nosession'), icon: 'calendar-plus', tone: 'warn', label: 'Kelas aktif belum berjadwal', hint: 'Buat jadwal berkala' },
            { key: 'notutor', n: count('notutor'), icon: 'person-exclamation', tone: 'alert', label: 'Kelas aktif tanpa tentor', hint: 'Tetapkan tentor' },
            { key: 'draftver', n: drafts, icon: 'layers', tone: 'warn', label: 'Versi kurikulum masih Draft', hint: 'Tinjau dan publikasikan' }
        ].filter(function (it) { return it.n > 0; });
        qbox.hidden = !items.length;
        list.innerHTML = '';
        items.forEach(function (it) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'us-queue-item is-' + it.tone;
            b.innerHTML = '<span class="us-queue-icon"><i class="bi bi-' + it.icon + '" aria-hidden="true"></i></span><span class="us-queue-n">' + it.n + '</span>'
                + '<span class="us-queue-text"><span class="us-queue-label">' + esc(it.label) + '</span><span class="us-queue-hint">' + esc(it.hint) + ' <i class="bi bi-arrow-right" aria-hidden="true"></i></span></span>';
            b.addEventListener('click', function () {
                if (it.key === 'draftver') { $('acVersions').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
                setAttn(it.key);
            });
            list.appendChild(b);
        });
    }

    function setAttn(key) {
        attn = key;
        statusFilter = 'all';
        var first = ELIPS.getClasses().filter(matchesAttn)[0];
        if (first) { selectedId = first.id; focusSelected = true; revealClass(first); }
        render();
        $('acTimeline').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function revealClass(k) {
        var s = parse(k.periodStart);
        if (!s) return;
        var from = dayNum(viewStart), to = dayNum(rangeEnd());
        if (dayNum(s) < from || dayNum(s) >= to) viewStart = monthStart(addMonths(s, -1));
    }

    // ---------- Kartu kelas terpilih ----------

    function kv(label, value) {
        return '<div class="crs-kv"><span class="crs-kv-label">' + label + '</span><span class="crs-kv-value">' + value + '</span></div>';
    }

    function selectedHtml(k) {
        var st = statusOf(k);
        var course = ELIPS.getCourseById(k.courseId);
        var ver = versionOf(k);
        var sessions = sessionsOf(k);
        var doneSessions = sessions.filter(function (s) { return s.status === 'completed'; }).length;
        var active = ELIPS.activeClassEnrollmentCount(k.id);
        var quota = Number(k.quota) || 0;
        var flags = [];
        if (st.key === 'late') flags.push('Perkiraan selesai ' + fmt(k.periodEnd) + ' sudah lewat, angkatan belum ditutup.');
        if (isActive(k) && !sessions.length) flags.push('Belum ada jadwal sesi untuk angkatan ini.');
        if (isActive(k) && !k.instructorId) flags.push('Belum ada tentor penanggung jawab.');
        if (quota > 0 && active >= quota && isActive(k)) flags.push('Kuota penuh (' + active + ' / ' + quota + ').');

        var primary = '';
        if (k.status === 'ongoing') primary = '<button type="button" class="btn btn-primary" data-act="close"><i class="bi bi-flag"></i> Tutup pembelajaran</button>';
        else if (k.status === 'completed') primary = '<button type="button" class="btn btn-ghost" data-act="reopen"><i class="bi bi-arrow-counterclockwise"></i> Buka kembali</button>';

        var life = ['open', 'ongoing', 'done'].map(function (key, i) {
            var cur = st.key === 'late' ? 1 : ({ open: 0, ongoing: 1, done: 2 })[st.key];
            var cls = i === cur ? 'is-on' : (i < cur ? 'is-past' : '');
            var txt = ['Pendaftaran', 'Berlangsung', 'Selesai'][i];
            var sub = ['Sebelum tanggal mulai', 'Otomatis di tanggal mulai', 'Lewat Tutup pembelajaran'][i];
            return '<div class="ac-life-step ' + cls + '"><b>' + (i + 1) + '. ' + txt + '</b><span>' + sub + '</span></div>';
        }).join('<span class="ac-life-sep" aria-hidden="true">›</span>');

        return '<div class="ac-sel" data-class="' + k.id + '">'
            + '<div class="ac-sel-head"><div class="ac-sel-titles"><h3 class="crs-d-title">' + esc(k.name) + '</h3>'
            + '<p class="crs-d-sub">' + esc(course ? course.title : '') + ' · ' + esc(k.code) + (k.branchName ? ' · ' + esc(k.branchName) : '') + '</p></div>'
            + '<span class="ac-pill is-' + st.key + '">' + st.label + '</span>'
            + (ver ? '<span class="ac-vchip is-' + esc(ver.status) + '">v' + esc(ver.code) + ' · ' + (VERSION_LABEL[ver.status] || '') + '</span>' : '')
            + primary + '</div>'
            + '<div class="ac-life">' + life + '</div>'
            + flags.map(function (f) { return '<div class="ac-flag">' + esc(f) + '</div>'; }).join('')
            + '<div class="crs-kvs">' + kv('Tentor', k.instructorName ? esc(k.instructorName) : '<span class="crs-meta">Belum ditetapkan</span>')
            + kv('Peserta', active + (quota ? ' / ' + quota : ' (tanpa batas)'))
            + kv('Periode', esc(fmt(k.periodStart)) + ' - ' + esc(fmt(k.periodEnd)))
            + kv('Sesi', doneSessions + ' selesai dari ' + sessions.length) + '</div>'
            + '<div class="ac-sel-actions">'
            + '<button type="button" class="btn btn-ghost" data-act="sessions"><i class="bi bi-calendar3"></i> Jadwal &amp; sesi</button>'
            + '<button type="button" class="btn btn-ghost" data-act="roster"><i class="bi bi-people"></i> Peserta</button>'
            + '<button type="button" class="btn btn-ghost" data-act="tutor"><i class="bi bi-person-badge"></i> Tentor</button>'
            + '<button type="button" class="btn btn-ghost" data-act="material"><i class="bi bi-journal-lock"></i> Akses materi</button>'
            + '<button type="button" class="btn btn-ghost" data-act="edit"><i class="bi bi-pencil"></i> Ubah kelas</button>'
            + '<span class="crs-d-spacer"></span>'
            + ((k.status === 'draft' || k.status === 'cancelled') ? '<button type="button" class="btn btn-ghost us-act-danger" data-act="delete"><i class="bi bi-trash"></i> Hapus</button>' : '')
            + '</div></div>';
    }

    function renderSelected(list) {
        var box = $('acSelected');
        var k = ELIPS.getClassById(Number(selectedId));
        if (!k || !list.some(function (x) { return Number(x.id) === Number(k.id); })) {
            var pick = list.filter(function (x) { return statusOf(x).key === 'late'; })[0]
                || list.filter(function (x) { return statusOf(x).key === 'ongoing'; })[0] || list[0];
            k = pick || null;
            selectedId = k ? k.id : null;
        }
        box.innerHTML = k ? selectedHtml(k)
            : '<div class="crs-empty-note">Pilih batang kelas di linimasa untuk melihat rinciannya.</div>';
    }

    // ---------- Render utama ----------

    function render() {
        if (!viewStart) {
            viewStart = monthStart(addMonths(todayDate(), -1));
            // Jendela awal: bila belum ada kelas yang tampak, geser ke kelas yang paling perlu perhatian.
            var all0 = ELIPS.getClasses();
            var seen = all0.some(function (k) {
                var s0 = parse(k.periodStart);
                return s0 && dayNum(s0) < dayNum(rangeEnd()) && dayNum(parse(k.periodEnd) || s0) + 1 > dayNum(viewStart);
            });
            if (!seen) {
                var pick = all0.filter(function (k) { return statusOf(k).key === 'late'; })[0]
                    || all0.filter(function (k) { return isActive(k) && parse(k.periodStart); })[0]
                    || all0.filter(function (k) { return parse(k.periodStart); })[0];
                if (pick) { selectedId = pick.id; revealClass(pick); }
            }
        }
        var all = filteredClasses();
        var counts = { all: all.length, open: 0, ongoing: 0, late: 0, done: 0 };
        all.forEach(function (k) { counts[statusOf(k).key]++; });
        Object.keys(counts).forEach(function (key) {
            var el = document.querySelector('#acChips [data-n="' + key + '"]');
            if (el) el.textContent = counts[key];
        });
        document.querySelectorAll('#acChips .us-chip').forEach(function (b) {
            b.classList.toggle('is-active', b.getAttribute('data-st') === statusFilter);
        });
        var list = all.filter(function (k) {
            return (statusFilter === 'all' || statusOf(k).key === statusFilter) && matchesAttn(k);
        });
        $('acAttn').hidden = !attn;
        if (attn) $('acAttnText').textContent = ATTN_LABEL[attn];
        var last = addMonths(viewStart, MONTHS - 1);
        $('acRange').textContent = FULL[viewStart.getMonth()] + ' ' + viewStart.getFullYear() + ' - ' + FULL[last.getMonth()] + ' ' + last.getFullYear();

        var sig = [$('classCourseFilter').value, $('classBranchFilter').value, $('acSearch').value.trim().toLowerCase(),
            statusFilter, attn, iso(viewStart), list.map(function (k) { return k.id; }).join(',')].join('|');
        if (sig !== timelineSig) { timelineSig = sig; timelinePage = 1; }
        var pg = ELIPS.pagination ? ELIPS.pagination.normalize({ page: timelinePage, pageSize: PAGE_SIZE, total: list.length }) : null;
        if (focusSelected && pg) {
            var selIdx = -1;
            list.forEach(function (k, i) { if (Number(k.id) === Number(selectedId)) selIdx = i; });
            if (selIdx !== -1) pg = ELIPS.pagination.normalize({ page: Math.floor(selIdx / PAGE_SIZE) + 1, pageSize: PAGE_SIZE, total: list.length });
            focusSelected = false;
        }
        timelinePage = pg ? pg.page : 1;
        var visible = pg ? list.slice((pg.page - 1) * PAGE_SIZE, pg.page * PAGE_SIZE) : list;
        if (ELIPS.pagination) {
            ELIPS.pagination.render('acTimelinePager', pg || { page: 1, pageSize: PAGE_SIZE, total: 0, totalPages: 1 }, function (next) {
                timelinePage = next;
                render();
            });
        }
        var outside = renderTimeline(visible);
        $('acCount').textContent = list.length + ' dari ' + ELIPS.getClasses().length + ' kelas'
            + (outside ? ' · ' + outside + ' di luar rentang waktu ini' : '');
        renderSelected(list);
        renderQueue();
        renderSubs();
    }

    function renderSubs() {
        var courses = ELIPS.getCourses(), versions = ELIPS.getCurriculumVersions(), classes = ELIPS.getClasses();
        var set = function (id, t) { var el = $(id); if (el) el.textContent = t; };
        var n = function (arr, fn) { return arr.filter(fn).length; };
        set('statCoursesSub', n(courses, function (c) { return c.status === 'published'; }) + ' terbit');
        set('statVersionsSub', n(versions, function (v) { return v.status === 'draft'; }) + ' draft · ' + n(versions, function (v) { return v.status === 'locked'; }) + ' terkunci');
        set('statClassesSub', n(classes, function (k) { return statusOf(k).key === 'ongoing' || statusOf(k).key === 'late'; }) + ' berlangsung · ' + n(classes, function (k) { return statusOf(k).key === 'open'; }) + ' pendaftaran');
        set('statEnrollmentsSub', 'di ' + n(classes, isActive) + ' kelas aktif');
    }

    // ---------- Aksi ----------

    function closeClass(k) {
        if (!confirm('Tutup pembelajaran angkatan "' + k.name + '"? Status berubah menjadi Selesai dan tentor hanya dapat melihat datanya.')) return;
        var result = ELIPS.api.call('class.close', { id: k.id });
        if (!result.ok && result.data && result.data.needsConfirm) {
            if (!confirm('Masih ada yang belum selesai:\n- ' + result.data.warnings.join('\n- ') + '\n\nTetap tutup pembelajaran?')) return;
            result = ELIPS.api.call('class.close', { id: k.id, confirm: true });
        }
        ELIPS.toast(result.message || (result.ok ? 'Pembelajaran ditutup.' : 'Gagal menutup.'));
        window.renderAll();
    }

    function reopenClass(k) {
        var reason = prompt('Alasan membuka kembali angkatan "' + k.name + '":');
        if (reason === null) return;
        var result = ELIPS.api.call('class.reopen', { id: k.id, reason: reason });
        ELIPS.toast(result.message || (result.ok ? 'Angkatan dibuka kembali.' : 'Gagal membuka kembali.'));
        window.renderAll();
    }

    function onSelectedClick(event) {
        var btn = event.target.closest('[data-act]');
        if (!btn) return;
        var root = btn.closest('[data-class]');
        var k = root && ELIPS.getClassById(Number(root.getAttribute('data-class')));
        if (!k) return;
        switch (btn.getAttribute('data-act')) {
            case 'close': closeClass(k); break;
            case 'reopen': reopenClass(k); break;
            case 'roster': window.openRosterModal(k.id); break;
            case 'tutor': window.openInstructorModal(k.id); break;
            case 'material': window.openMaterialSettingsModal(k.id); break;
            case 'edit': window.openClassModal(k.id); break;
            case 'delete': window.removeClass(k.id); break;
            case 'sessions':
                $('sessionClassFilter').value = String(k.id);
                window.renderSessions();
                $('acSessions').scrollIntoView({ behavior: 'smooth', block: 'start' });
                break;
        }
    }

    function onTimelineClick(event) {
        var v = event.target.closest('[data-version]');
        if (v) { window.viewVersion(Number(v.getAttribute('data-version'))); return; }
        var bar = event.target.closest('[data-class]');
        if (!bar) return;
        selectedId = Number(bar.getAttribute('data-class'));
        render();
        $('acSelected').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function init() {
        if (!$('acTimeline')) return;
        $('acTimeline').addEventListener('click', onTimelineClick);
        $('acSelected').addEventListener('click', onSelectedClick);
        $('acSearch').addEventListener('input', render);
        $('acChips').addEventListener('click', function (e) {
            var b = e.target.closest('.us-chip');
            if (!b) return;
            statusFilter = b.getAttribute('data-st');
            attn = '';
            render();
        });
        $('acPrev').addEventListener('click', function () { viewStart = addMonths(viewStart, -1); render(); });
        $('acNext').addEventListener('click', function () { viewStart = addMonths(viewStart, 1); render(); });
        $('acToday').addEventListener('click', function () { viewStart = monthStart(addMonths(todayDate(), -1)); render(); });
        $('acAttnClear').addEventListener('click', function () { attn = ''; render(); });
    }

    document.addEventListener('DOMContentLoaded', init);
    window.ElipsTimeline = { render: render };
})(window.ELIPS);