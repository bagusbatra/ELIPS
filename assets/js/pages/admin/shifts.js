// Direktori: assets/js/pages/admin/shifts.js
// ELIPS LMS - skrip halaman admin/shifts.php (Jadwal Shift per cabang)
// Satu panggilan shift.board memuat cabang, shift, dan staf untuk rentang pekan/bulan.
// Karyawan tidak terikat cabang: admin menempatkan siapa pun di cabang mana pun per tanggal.
// Aturan: tiap tanggal di tiap cabang wajib punya minimal satu Pagi dan satu Sore (malam).
document.addEventListener('DOMContentLoaded', function () {
    if (!ELIPS.requireRole('admin')) return;
    var user = ELIPS.getSessionUser();
    if (!user) return;

    var $ = function (id) { return document.getElementById(id); };
    var esc = function (v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); };

    var DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    var DAY3 = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    var MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var TYPE = {
        pagi: { label: 'Pagi', time: '08:00–16:00', letter: 'P' },
        sore: { label: 'Sore', time: '16:00–00:00', letter: 'S' },
        custom: { label: 'Custom', time: 'jam diatur', letter: 'C' }
    };

    var state = { range: 'week', anchor: '', branch: 0, sort: 'need', onlyGaps: false, sel: null };
    var data = null;
    var cells = {};
    var userDay = {};
    var staffById = {};
    var branchById = {};
    var modal = null;
    var boardPage = 1, boardSig = '';
    var dayPages = {}, daySig = '';

    // ---------- tanggal ----------
    function parseDate(s) { var p = String(s).split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
    function fmtDate(d) {
        var m = d.getMonth() + 1, day = d.getDate();
        return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
    }
    function addDays(s, n) { var d = parseDate(s); d.setDate(d.getDate() + n); return fmtDate(d); }
    function mondayOf(s) { var d = parseDate(s); var dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow); return fmtDate(d); }
    function monthStart(s) { var d = parseDate(s); return fmtDate(new Date(d.getFullYear(), d.getMonth(), 1)); }
    function monthEnd(s) { var d = parseDate(s); return fmtDate(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
    function daysIn(s) { var d = parseDate(s); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); }
    function shortDate(s) { var d = parseDate(s); return d.getDate() + ' ' + MON3[d.getMonth()]; }
    function longDate(s) { var d = parseDate(s); return DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
    function isWeekend(s) { var g = parseDate(s).getDay(); return g === 0 || g === 6; }
    function todayStr() { return (data && data.today) || fmtDate(new Date()); }

    function currentRange() {
        if (state.range === 'month') return { from: monthStart(state.anchor), to: monthEnd(state.anchor) };
        var from = mondayOf(state.anchor);
        return { from: from, to: addDays(from, 6) };
    }

    // ---------- API ----------
    function call(action, payload, quiet) {
        var res = ELIPS.api.call(action, payload);
        if (!res || !res.ok) {
            if (!quiet) ELIPS.toast((res && res.message) || 'Gagal memproses permintaan.', 'error');
            return null;
        }
        return res;
    }

    // ---------- pemetaan data ----------
    function index() {
        cells = {}; userDay = {}; staffById = {}; branchById = {};
        data.staff.forEach(function (s) { staffById[s.id] = s; });
        data.branches.forEach(function (b) { branchById[b.id] = b; });
        data.shifts.forEach(function (s) {
            var k = s.branchId + '|' + s.date;
            if (!cells[k]) cells[k] = { pagi: [], sore: [], custom: [] };
            (cells[k][s.type] || cells[k].custom).push(s);
            userDay[s.userId + '|' + s.date] = s;
        });
    }
    function isActive(bid) { var b = branchById[bid]; return !!b && b.status === 'active'; }
    function cellOf(bid, date) { return cells[bid + '|' + date] || { pagi: [], sore: [], custom: [] }; }
    function statusOf(bid, date) {
        var c = cellOf(bid, date);
        var p = c.pagi.length >= data.rule.pagi, s = c.sore.length >= data.rule.sore;
        return p && s ? 'ok' : (p || s ? 'partial' : 'empty');
    }
    var STATUS_LABEL = { ok: 'Lengkap', partial: 'Kurang satu', empty: 'Kosong' };
    function cap(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
    function firstName(n) { return String(n || '').trim().split(/\s+/)[0] || '-'; }
    function initials(n) {
        var p = String(n || '').trim().split(/\s+/);
        return ((p[0] || '').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase() || '?';
    }
    function namesShort(list) {
        if (!list.length) return '';
        return firstName(list[0].userName) + (list.length > 1 ? ' +' + (list.length - 1) : '');
    }

    // ---------- muat ----------
    function load(keepPanel) {
        var r = currentRange();
        var res = call('shift.board', { from: r.from, to: r.to });
        if (!res) {
            $('shBoard').innerHTML = '<p class="sh-error"><i class="bi bi-exclamation-triangle"></i> Jadwal belum dapat dimuat. Coba muat ulang.</p>';
            return;
        }
        data = res.data;
        index();
        if (state.sel && (state.sel.date < data.from || state.sel.date > data.to)) state.sel = null;
        renderAll(keepPanel);
    }

    function renderAll() {
        renderBar();
        renderStats();
        renderBoard();
        renderDay();
    }

    // ---------- bilah atas ----------
    function renderBar() {
        var r = currentRange();
        if (state.range === 'month') {
            var d = parseDate(r.from);
            $('shTitle').textContent = MONTHS[d.getMonth()] + ' ' + d.getFullYear();
            $('shSub').textContent = shortDate(r.from) + ' – ' + shortDate(r.to);
            $('shCopyLabel').textContent = 'Salin bulan lalu';
        } else {
            $('shTitle').textContent = shortDate(r.from) + ' – ' + shortDate(r.to) + ' ' + parseDate(r.to).getFullYear();
            $('shSub').textContent = 'Senin – Minggu';
            $('shCopyLabel').textContent = 'Salin pekan lalu';
        }
        Array.prototype.forEach.call($('shRange').querySelectorAll('.us-tab'), function (b) {
            var on = b.getAttribute('data-range') === state.range;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        var sel = $('shBranch');
        var keep = String(state.branch);
        var html = '<option value="0">Semua cabang</option>';
        data.branches.forEach(function (b) { html += '<option value="' + b.id + '">' + esc(b.name + (b.status === 'active' ? '' : ' (nonaktif)')) + '</option>'; });
        sel.innerHTML = html;
        sel.value = keep;
        if (sel.value !== keep) { state.branch = 0; sel.value = '0'; }
    }

    function visibleBranches() {
        var list = data.branches.filter(function (b) { return !state.branch || b.id === state.branch; });
        var rows = list.map(function (b) { return { b: b, sum: data.summary[String(b.id)] || { complete: 0, partial: 0, empty: 0, days: data.dates.length } }; });
        if (state.onlyGaps) rows = rows.filter(function (x) { return x.b.status === 'active' && x.sum.partial + x.sum.empty > 0; });
        rows.sort(function (a, c) {
            var oa = a.b.status === 'active' ? 0 : 1, oc = c.b.status === 'active' ? 0 : 1;
            if (oa !== oc) return oa - oc;
            if (state.sort === 'need') {
                var na = a.sum.partial + a.sum.empty, nc = c.sum.partial + c.sum.empty;
                if (na !== nc) return nc - na;
            }
            return a.b.name.localeCompare(c.b.name, 'id');
        });
        return rows;
    }

    // ---------- ringkasan ----------
    function renderStats() {
        var activeAll = data.branches.filter(function (b) { return b.status === 'active'; });
        var all = activeAll.filter(function (b) { return !state.branch || b.id === state.branch; });
        var complete = 0, partial = 0, empty = 0, cellsN = 0;
        all.forEach(function (b) {
            var s = data.summary[String(b.id)];
            if (!s) return;
            complete += s.complete; partial += s.partial; empty += s.empty; cellsN += s.days;
        });
        var need = partial + empty;
        var by = { pagi: 0, sore: 0, custom: 0 };
        var shownShifts = data.shifts.filter(function (s) { return !state.branch || s.branchId === state.branch; });
        shownShifts.forEach(function (s) { by[s.type] = (by[s.type] || 0) + 1; });
        var pct = cellsN ? Math.round(complete * 100 / cellsN) : 0;
        $('shStats').innerHTML =
            stat('', 'ok', 'bi-building', 'Cabang aktif', activeAll.length, state.branch ? '1 ditampilkan' : 'data dari Pengaturan') +
            stat('', 'ok', 'bi-calendar-check', 'Tanggal lengkap', complete + '/' + cellsN, pct + '% terpenuhi') +
            stat('shGapStat' + (state.onlyGaps ? ' is-active' : ''), need ? 'bad' : 'ok', 'bi-exclamation-triangle', 'Perlu diisi', need,
                need ? empty + ' kosong · ' + partial + ' kurang satu' : 'semua terpenuhi', true) +
            stat('', 'info', 'bi-people', 'Total shift', shownShifts.length, 'Pagi ' + by.pagi + ' · Sore ' + by.sore + ' · Custom ' + by.custom);
    }
    function stat(cls, tone, icon, label, value, sub, button) {
        var tag = button ? 'button type="button"' : 'div';
        var close = button ? 'button' : 'div';
        return '<' + tag + ' class="us-stat sh-stat ' + cls + '"' + (button ? ' id="shGapBtn" aria-pressed="' + (state.onlyGaps ? 'true' : 'false') + '"' : '') + '>' +
            '<span class="us-stat-icon" data-tone="sh-' + tone + '"><i class="bi ' + icon + '"></i></span>' +
            '<span class="us-stat-body"><span class="us-stat-label">' + esc(label) + '</span>' +
            '<span class="us-stat-value">' + esc(value) + '</span><span class="us-stat-sub">' + esc(sub) + '</span></span></' + close + '>';
    }

    // ---------- papan ----------
    function renderBoard() {
        var rows = visibleBranches();
        var dates = data.dates;
        var today = todayStr();
        var month = state.range === 'month';
        $('shCount').textContent = rows.length + ' cabang';
        if (!data.branches.length) {
            $('shBoard').innerHTML = '<p class="sh-empty-board"><i class="bi bi-building"></i> Belum ada cabang aktif. <a href="settings">Tambah atau aktifkan cabang di Pengaturan</a>.</p>';
            return;
        }
        var bSig = [state.range, state.anchor, state.branch, state.sort, state.onlyGaps, rows.map(function (x) { return x.b.id; }).join(',')].join('|');
        if (bSig !== boardSig) { boardSig = bSig; boardPage = 1; }
        var bp = ELIPS.pagination ? ELIPS.pagination.normalize({ page: boardPage, pageSize: 20, total: rows.length }) : null;
        if (bp) boardPage = bp.page;
        var visibleRows = bp ? rows.slice((bp.page - 1) * 20, bp.page * 20) : rows;
        var html = '<div class="sh-grid ' + (month ? 'is-month' : 'is-week') + '" style="--cols:' + dates.length + '" role="grid">';
        html += '<div class="sh-head sh-corner">Cabang</div>';
        dates.forEach(function (d) {
            var dt = parseDate(d);
            html += '<div class="sh-head' + (d === today ? ' is-today' : '') + (isWeekend(d) ? ' is-weekend' : '') + '">' +
                '<span>' + (month ? DAY3[dt.getDay()].charAt(0) : DAY3[dt.getDay()]) + '</span><b>' + dt.getDate() + '</b></div>';
        });
        visibleRows.forEach(function (x) {
            var b = x.b, s = x.sum;
            var done = s.complete, pct = s.days ? Math.round(done * 100 / s.days) : 0;
            var off = b.status !== 'active';
            var tone = off ? 'off' : (s.empty ? 'empty' : (s.partial ? 'partial' : 'ok'));
            html += '<div class="sh-branch is-' + tone + '"><b>' + esc(b.name) + '</b><small>' + (off ? 'Nonaktif · tidak dihitung' : esc(b.city || '') + (b.city ? ' · ' : '') + done + '/' + s.days + ' lengkap') + '</small>' +
                (off ? '' : '<i class="sh-meter"><u style="width:' + pct + '%"></u></i>') + '</div>';
            dates.forEach(function (d) { html += cellHtml(b.id, d, today, month); });
        });
        // Shift lama yang belum punya cabang (dibuat sebelum fitur cabang).
        if (data.summary['0'] && !state.branch && !state.onlyGaps) {
            html += '<div class="sh-branch is-legacy"><b>Tanpa cabang</b><small>data lama · perlu ditempatkan</small></div>';
            dates.forEach(function (d) {
                var c = cellOf(0, d), n = c.pagi.length + c.sore.length + c.custom.length;
                var sel = state.sel && state.sel.branchId === 0 && state.sel.date === d;
                html += n
                    ? '<button type="button" class="sh-cell is-legacy' + (sel ? ' is-sel' : '') + '" data-b="0" data-d="' + d + '"><b>' + n + '</b><small>shift</small></button>'
                    : '<span class="sh-cell is-blank" aria-hidden="true"></span>';
            });
        }
        html += '</div>';
        if (!rows.length) {
            html = '<p class="sh-empty-board"><i class="bi bi-check2-circle"></i> Semua cabang sudah terpenuhi pada rentang ini.</p>';
        }
        $('shBoard').innerHTML = html;
        if (bp && ELIPS.pagination) ELIPS.pagination.render('shBoardPager', bp, function (next) {
            boardPage = next;
            renderBoard();
        });
        else if (ELIPS.pagination) ELIPS.pagination.render('shBoardPager', { page: 1, pageSize: 20, total: 0, totalPages: 1 });
    }

    function cellHtml(bid, d, today, month) {
        var st = isActive(bid) ? statusOf(bid, d) : 'off', c = cellOf(bid, d);
        var sel = state.sel && state.sel.branchId === bid && state.sel.date === d;
        var cls = 'sh-cell is-' + st + (sel ? ' is-sel' : '') + (d === today ? ' is-today' : '');
        var label = (branchById[bid] ? branchById[bid].name : '') + ', ' + longDate(d) + ': ' + (STATUS_LABEL[st] || 'Nonaktif') +
            (st === 'off' ? ' (cabang nonaktif)' : '') + '. Pagi ' + c.pagi.length + ', Sore ' + c.sore.length + (c.custom.length ? ', Custom ' + c.custom.length : '');
        if (month) {
            var icon = st === 'ok' ? 'bi-check2' : (st === 'partial' ? 'bi-exclamation-lg' : (st === 'off' ? 'bi-dash' : 'bi-x-lg'));
            return '<button type="button" class="' + cls + '" data-b="' + bid + '" data-d="' + d + '" aria-label="' + esc(label) + '" title="' + esc(STATUS_LABEL[st] || 'Nonaktif') + '"><i class="bi ' + icon + '"></i></button>';
        }
        function line(type) {
            var list = c[type];
            if (st === 'off' && !list.length) return '';
            return list.length
                ? '<span class="sh-line is-' + type + '"><b>' + TYPE[type].letter + '</b>' + esc(namesShort(list)) + '</span>'
                : '<span class="sh-line is-miss"><b>' + TYPE[type].letter + '</b>belum diisi</span>';
        }
        return '<button type="button" class="' + cls + '" data-b="' + bid + '" data-d="' + d + '" aria-label="' + esc(label) + '">' +
            line('pagi') + line('sore') + (c.custom.length ? '<em>+' + c.custom.length + ' custom</em>' : '') + '</button>';
    }

    // ---------- panel hari ----------
    function dayPager(key, list) {
        var st = ELIPS.pagination ? ELIPS.pagination.normalize({ page: dayPages[key] || 1, pageSize: 20, total: list.length }) : null;
        if (st) dayPages[key] = st.page;
        return {
            items: st ? list.slice((st.page - 1) * 20, st.page * 20) : list,
            state: st
        };
    }

    function bindDayPagers() {
        if (!ELIPS.pagination) return;
        ['pagi', 'sore', 'custom', 'legacy'].forEach(function (key) {
            var st = dayPagerStates[key];
            if (!st) return;
            ELIPS.pagination.render('shDay' + key + 'Pager', st, function (next) {
                dayPages[key] = next;
                renderDay();
            });
        });
    }
    var dayPagerStates = {};

    function renderDay() {
        var box = $('shDay');
        dayPagerStates = {};
        if (!state.sel) { box.hidden = true; box.innerHTML = ''; return; }
        var bid = state.sel.branchId, d = state.sel.date;
        var sig = bid + '|' + d;
        if (sig !== daySig) { daySig = sig; dayPages = {}; }
        box.hidden = false;
        if (bid === 0) { renderLegacyDay(box, d); bindDayPagers(); return; }
        var b = branchById[bid];
        if (!b) { box.hidden = true; return; }
        var off = !isActive(bid);
        var c = cellOf(bid, d), st = off ? 'off' : statusOf(bid, d);
        var html = '<div class="sh-day-head"><div><h2 class="dashboard-section-title">' + esc(b.name) + '</h2>' +
            '<p class="us-count">' + esc(longDate(d)) + (b.manager ? ' · manajer: ' + esc(b.manager) : '') + '</p></div>' +
            '<span class="sh-pill is-' + st + '">' + (off ? 'Nonaktif' : STATUS_LABEL[st]) + '</span>' +
            '<div class="sh-day-actions">' + (off ? '' : '<button type="button" class="btn btn-outline" data-act="copyday"><i class="bi bi-copy"></i> Salin dari kemarin</button>') +
            '<button type="button" class="btn btn-ghost" data-act="close"><i class="bi bi-x-lg"></i> Tutup</button></div></div>';
        if (off) html += '<p class="sh-field-note">Cabang ini nonaktif di Pengaturan. Shift yang ada masih bisa diubah atau dihapus, tetapi karyawan baru tidak bisa ditambahkan. <a href="settings">Buka Pengaturan</a></p>';
        html += '<div class="sh-slots">' + slotHtml('pagi', c.pagi, off) + slotHtml('sore', c.sore, off) + '</div>';
        html += '<div class="sh-others"><div class="sh-others-head"><b>Shift Custom</b><small>opsional, tidak dihitung sebagai Pagi atau Sore</small>' +
            (off ? '' : '<button type="button" class="btn btn-ghost" data-act="add" data-type="custom"><i class="bi bi-plus-lg"></i> Tambah karyawan</button>') + '</div>';
        var cust = dayPager('custom', c.custom);
        dayPagerStates.custom = cust.state;
        html += cust.items.length ? cust.items.map(personHtml).join('') : '<p class="sh-none">Tidak ada shift custom.</p>';
        html += '<div id="shDaycustomPager" class="lm-pager"></div></div>';
        box.innerHTML = html;
        bindDayPagers();
        if (state.scrollToDay) {
            state.scrollToDay = false;
            if (box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    function slotHtml(type, list, off) {
        var t = TYPE[type], miss = !list.length && !off;
        var h = '<div class="sh-slot is-' + type + (miss ? ' is-miss' : '') + '">' +
            '<div class="sh-slot-head"><span class="sh-slot-tag">' + t.label + (type === 'sore' ? ' · malam' : '') + '</span><small>' + t.time + (off ? '' : ' · wajib minimal 1') + '</small></div>';
        var pg = dayPager(type, list);
        dayPagerStates[type] = pg.state;
        h += miss
            ? '<p class="sh-need"><i class="bi bi-exclamation-circle"></i> Belum ada karyawan ' + t.label + '. Wajib diisi.</p>'
            : (pg.items.length ? pg.items.map(personHtml).join('') : '<p class="sh-none">Tidak ada.</p>');
        h += '<div id="shDay' + type + 'Pager" class="lm-pager"></div>';
        if (off) return h + '</div>';
        h += '<button type="button" class="btn ' + (miss ? 'btn-primary' : 'btn-outline') + ' sh-add" data-act="add" data-type="' + type + '">' +
            '<i class="bi bi-plus-lg"></i> ' + (miss ? 'Pilih karyawan ' + t.label : 'Tambah karyawan') + '</button></div>';
        return h;
    }

    function personHtml(s) {
        var st = staffById[s.userId];
        var meta = (st && st.division ? cap(st.division) : '') + (s.type === 'custom' ? ((st && st.division ? ' · ' : '') + s.start + '–' + s.end) : '') +
            (s.note ? ((st && st.division) || s.type === 'custom' ? ' · ' : '') + s.note : '');
        return '<div class="sh-person"><span class="sh-av" aria-hidden="true">' + esc(initials(s.userName)) + '</span>' +
            '<div class="sh-person-text"><b>' + esc(s.userName) + '</b>' + (meta ? '<small>' + esc(meta) + '</small>' : '') + '</div>' +
            '<div class="sh-person-btns"><button type="button" class="btn btn-ghost" data-act="edit" data-id="' + s.id + '">Ubah</button>' +
            '<button type="button" class="btn btn-ghost sh-del" data-act="del" data-id="' + s.id + '" aria-label="Hapus shift ' + esc(s.userName) + '"><i class="bi bi-trash"></i></button></div></div>';
    }

    function renderLegacyDay(box, d) {
        var c = cellOf(0, d), list = c.pagi.concat(c.sore, c.custom);
        var opts = '<option value="">Tempatkan ke cabang…</option>' + data.branches.map(function (b) { return '<option value="' + b.id + '">' + esc(b.name) + '</option>'; }).join('');
        var html = '<div class="sh-day-head"><div><h2 class="dashboard-section-title">Tanpa cabang</h2><p class="us-count">' + esc(longDate(d)) +
            ' · shift lama dari sebelum fitur cabang. Tempatkan ke cabang agar dihitung.</p></div>' +
            '<div class="sh-day-actions"><button type="button" class="btn btn-ghost" data-act="close"><i class="bi bi-x-lg"></i> Tutup</button></div></div><div class="sh-others">';
        var pg = dayPager('legacy', list);
        dayPagerStates.legacy = pg.state;
        html += pg.items.map(function (s) {
            return '<div class="sh-person"><span class="sh-av" aria-hidden="true">' + esc(initials(s.userName)) + '</span>' +
                '<div class="sh-person-text"><b>' + esc(s.userName) + '</b><small>' + TYPE[s.type].label + ' · ' + s.start + '–' + s.end + '</small></div>' +
                '<div class="sh-person-btns"><select class="form-input" data-place="' + s.id + '" aria-label="Cabang untuk ' + esc(s.userName) + '">' + opts + '</select></div></div>';
        }).join('');
        html += '<div id="shDaylegacyPager" class="lm-pager"></div></div>';
        box.innerHTML = html;
    }

    // ---------- modal ----------
    function showError(msg) { var e = $('shError'); e.textContent = msg || ''; e.hidden = !msg; }
    function openModal(opts) {
        modal = opts;
        showError('');
        var edit = opts.mode === 'edit';
        var b = branchById[opts.branchId];
        $('shModalTitle').textContent = edit ? 'Ubah shift' : 'Tambah karyawan';
        $('shModalSub').textContent = (b ? b.name : 'Cabang') + ' · ' + longDate(opts.date);
        var sel = $('shUser');
        if (edit) {
            sel.innerHTML = '<option value="' + opts.shift.userId + '">' + esc(opts.shift.userName) + '</option>';
            sel.disabled = true;
            $('shType').value = opts.shift.type;
            $('shStart').value = opts.shift.start;
            $('shEnd').value = opts.shift.end === '00:00' && opts.shift.type !== 'custom' ? '00:00' : opts.shift.end;
            $('shNote').value = opts.shift.note || '';
        } else {
            sel.disabled = false;
            sel.innerHTML = userOptions(opts.branchId, opts.date);
            $('shType').value = opts.type || 'pagi';
            $('shStart').value = '09:00';
            $('shEnd').value = '17:00';
            $('shNote').value = '';
        }
        syncTimes();
        syncUserNote();
        $('shModal').hidden = false;
        (edit ? $('shType') : sel).focus();
    }
    function closeModal() { $('shModal').hidden = true; modal = null; }
    function syncTimes() { $('shTimes').hidden = $('shType').value !== 'custom'; }

    function userOptions(bid, date) {
        var free = [], other = [], here = [];
        data.staff.forEach(function (s) {
            var cur = userDay[s.id + '|' + date];
            var label = s.name + (s.division ? ' · ' + cap(s.division) : '');
            if (!cur) free.push('<option value="' + s.id + '">' + esc(label) + '</option>');
            else if (cur.branchId === bid) here.push('<option value="' + s.id + '" disabled>' + esc(label + ' · sudah di cabang ini (' + TYPE[cur.type].label + ')') + '</option>');
            else other.push('<option value="' + s.id + '">' + esc(label + ' · sekarang di ' + (branchById[cur.branchId] ? branchById[cur.branchId].name : 'tanpa cabang') + ' (' + TYPE[cur.type].label + ')') + '</option>');
        });
        var h = '<option value="">Pilih karyawan…</option>';
        if (free.length) h += '<optgroup label="Tersedia pada tanggal ini">' + free.join('') + '</optgroup>';
        if (other.length) h += '<optgroup label="Dijadwalkan di cabang lain (akan dipindahkan)">' + other.join('') + '</optgroup>';
        if (here.length) h += '<optgroup label="Sudah di cabang ini">' + here.join('') + '</optgroup>';
        return h;
    }
    function syncUserNote() {
        var note = $('shUserNote');
        if (!modal || modal.mode === 'edit') { note.hidden = true; return; }
        var uid = Number($('shUser').value || 0);
        var cur = uid ? userDay[uid + '|' + modal.date] : null;
        if (cur && cur.branchId !== modal.branchId) {
            note.hidden = false;
            note.textContent = 'Karyawan ini akan dipindahkan dari ' + (branchById[cur.branchId] ? branchById[cur.branchId].name : 'tanpa cabang') + ' ke cabang ini pada tanggal tersebut.';
        } else {
            note.hidden = true;
        }
    }

    function saveModal() {
        if (!modal) return;
        var type = $('shType').value;
        var payload = {
            userId: Number($('shUser').value || 0),
            shiftDate: modal.date,
            shiftType: type,
            note: $('shNote').value.trim(),
            branchId: modal.branchId
        };
        if (modal.mode === 'edit') payload.id = modal.shift.id;
        else {
            if (!payload.userId) { showError('Pilih karyawan terlebih dahulu.'); return; }
            var cur = userDay[payload.userId + '|' + modal.date];
            if (cur) payload.id = cur.id; // memindahkan shift yang sudah ada pada tanggal itu
        }
        if (type === 'custom') {
            payload.startTime = $('shStart').value;
            payload.endTime = $('shEnd').value;
            if (!payload.startTime || !payload.endTime) { showError('Jam mulai dan selesai wajib diisi.'); return; }
        }
        var res = ELIPS.api.call('staffShift.save', payload);
        if (!res || !res.ok) {
            showError((res && res.message) || 'Shift gagal disimpan.');
            return;
        }
        closeModal();
        ELIPS.toast(res.message || 'Shift disimpan.', 'success');
        load();
    }

    // ---------- aksi ----------
    function doCopy(from, to, days, branchId, text) {
        if (text && !window.confirm(text)) return;
        var payload = { from: from, to: to, days: days };
        if (branchId) payload.branchId = branchId;
        var res = call('shift.copy', payload);
        if (!res) return;
        var d = res.data || {};
        var msg = res.message + (d.skipped ? ' ' + d.skipped + ' dilewati karena staf sudah punya shift.' : '');
        ELIPS.toast(msg, d.copied ? 'success' : 'info');
        load();
    }
    function copyRange() {
        var r = currentRange();
        var scope = state.branch && branchById[state.branch] ? ' untuk ' + branchById[state.branch].name : ' untuk semua cabang';
        if (state.range === 'month') {
            var prev = monthStart(addDays(r.from, -1));
            var days = Math.min(daysIn(prev), daysIn(r.from));
            doCopy(prev, r.from, days, state.branch, 'Salin shift bulan lalu ke bulan ini' + scope + '? Karyawan yang sudah punya shift pada tanggal tujuan dilewati.');
        } else {
            doCopy(addDays(r.from, -7), r.from, 7, state.branch, 'Salin shift pekan lalu ke pekan ini' + scope + '? Karyawan yang sudah punya shift pada tanggal tujuan dilewati.');
        }
    }
    function selectCell(bid, d) {
        state.sel = { branchId: bid, date: d };
        state.scrollToDay = true;
        renderBoard();
        renderDay();
    }
    function findShift(id) {
        for (var i = 0; i < data.shifts.length; i++) if (data.shifts[i].id === id) return data.shifts[i];
        return null;
    }

    function onBoardClick(e) {
        var cell = e.target.closest('.sh-cell[data-b]');
        if (cell) selectCell(Number(cell.getAttribute('data-b')), cell.getAttribute('data-d'));
    }
    function onDayClick(e) {
        var btn = e.target.closest('[data-act]');
        if (!btn || !state.sel) return;
        var act = btn.getAttribute('data-act');
        var bid = state.sel.branchId, d = state.sel.date;
        if (act === 'close') { state.sel = null; renderBoard(); renderDay(); return; }
        if (act === 'add') { openModal({ mode: 'add', branchId: bid, date: d, type: btn.getAttribute('data-type') }); return; }
        if (act === 'edit') {
            var s = findShift(Number(btn.getAttribute('data-id')));
            if (s) openModal({ mode: 'edit', branchId: bid, date: d, shift: s });
            return;
        }
        if (act === 'del') {
            var sh = findShift(Number(btn.getAttribute('data-id')));
            if (!sh) return;
            if (!window.confirm('Hapus shift ' + TYPE[sh.type].label + ' milik ' + sh.userName + ' pada ' + longDate(d) + '?')) return;
            var res = call('staffShift.delete', { id: sh.id });
            if (res) { ELIPS.toast('Shift dihapus.', 'success'); load(); }
            return;
        }
        if (act === 'copyday') doCopy(addDays(d, -1), d, 1, bid, null);
    }
    function onDayChange(e) {
        var sel = e.target.closest('select[data-place]');
        if (!sel || !sel.value) return;
        var s = findShift(Number(sel.getAttribute('data-place')));
        if (!s) return;
        var payload = { id: s.id, userId: s.userId, shiftDate: s.date, shiftType: s.type, note: s.note, branchId: Number(sel.value) };
        if (s.type === 'custom') { payload.startTime = s.start; payload.endTime = s.end; }
        var res = call('staffShift.save', payload);
        if (res) { ELIPS.toast('Shift ditempatkan.', 'success'); load(); }
    }

    function shift(dir) {
        state.anchor = state.range === 'month'
            ? fmtDate(new Date(parseDate(state.anchor).getFullYear(), parseDate(state.anchor).getMonth() + dir, 1))
            : addDays(state.anchor, 7 * dir);
        load();
    }

    function bind() {
        $('shPrev').addEventListener('click', function () { shift(-1); });
        $('shNext').addEventListener('click', function () { shift(1); });
        $('shToday').addEventListener('click', function () { state.anchor = fmtDate(new Date()); load(); });
        $('shReload').addEventListener('click', function () { load(); });
        $('shCopy').addEventListener('click', copyRange);
        $('shRange').addEventListener('click', function (e) {
            var b = e.target.closest('.us-tab');
            if (!b) return;
            state.range = b.getAttribute('data-range');
            if (state.range === 'month') state.anchor = monthStart(state.sel ? state.sel.date : state.anchor);
            load();
        });
        $('shBranch').addEventListener('change', function () { state.branch = Number(this.value) || 0; renderStats(); renderBoard(); });
        $('shSort').addEventListener('change', function () { state.sort = this.value; renderBoard(); });
        $('shStats').addEventListener('click', function (e) {
            if (!e.target.closest('#shGapBtn')) return;
            state.onlyGaps = !state.onlyGaps;
            renderStats();
            renderBoard();
        });
        $('shBoard').addEventListener('click', onBoardClick);
        $('shDay').addEventListener('click', onDayClick);
        $('shDay').addEventListener('change', onDayChange);
        $('shType').addEventListener('change', syncTimes);
        $('shUser').addEventListener('change', syncUserNote);
        $('shModalSave').addEventListener('click', saveModal);
        $('shModalClose').addEventListener('click', closeModal);
        $('shModalCancel').addEventListener('click', closeModal);
        $('shModal').addEventListener('click', function (e) { if (e.target === this) closeModal(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('shModal').hidden) closeModal(); });
    }

    state.anchor = fmtDate(new Date());
    bind();
    load();
});