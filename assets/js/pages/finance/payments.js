// Direktori: assets/js/pages/finance/payments.js
// ELIPS LMS - skrip halaman Pembayaran (admin/payments.php & employee/keuangan/payments.php)
// Verifikasi bukti, catat pembayaran sebagian, "Lunas Pembayaran", batalkan (void).
// Mode "glass" (admin): ringkasan per cabang, pie, target bulanan, antrean verifikasi + panel detail.
// Mode lama (Keuangan): tabel tagihan + modal detail.
document.addEventListener('DOMContentLoaded', function () {
    var user = ELIPS.getSessionUser();
    if (!user || !(user.role === 'admin' || (user.role === 'karyawan' && window.ELIPS_PAGE_GRANTED))) return;

    var $ = function (id) { return document.getElementById(id); };
    var glass = !!$('payList');
    var invoices = [];
    var current = null;     // tagihan yang sedang dibuka
    var page = 1;
    var pageSize = 20;
    var pagination = { page: 1, pageSize: 20, total: 0, totalPages: 1 };
    var serverStats = null;
    var action = null;      // { type, payment }
    var base = (typeof window.ELIPS_BASE === 'string' ? window.ELIPS_BASE : '');

    var summary = null;
    var month = '';          // 'YYYY-MM'
    var branch = 'all';      // 'all' | id (string) | 'none'
    var tab = 'pending';     // 'pending' | 'all'
    var selectedId = null;

    function esc(v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); }
    function rp(n) { return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID'); }
    function parseAmount(text) { return String(text || '').replace(/[^\d]/g, ''); }
    function on(id, evt, fn) { var el = $(id); if (el) el.addEventListener(evt, fn); }
    function setText(id, v) { var el = $(id); if (el) el.textContent = v; }

    var STATUS = {
        unpaid: ['Belum bayar', 'fin-badge-unpaid'],
        partial: ['Sebagian', 'fin-badge-partial'],
        paid: ['Lunas', 'fin-badge-paid']
    };
    var PAY_STATUS = {
        pending: ['Menunggu verifikasi', 'fin-badge-pending'],
        verified: ['Terverifikasi', 'fin-badge-verified'],
        rejected: ['Ditolak', 'fin-badge-rejected'],
        void: ['Dibatalkan', 'fin-badge-void']
    };
    var MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

    function badge(map, key) {
        var m = map[key] || [key, ''];
        return '<span class="fin-badge ' + m[1] + '">' + esc(m[0]) + '</span>';
    }

    function show(id) {
        var el = $(id);
        if (el.classList.contains('dg-modal')) el.hidden = false;
        else el.style.display = 'flex';
    }
    function hide(id) {
        var el = $(id);
        if (el.classList.contains('dg-modal')) el.hidden = true;
        else el.style.display = 'none';
    }
    function isOpen(id) {
        var el = $(id);
        return el.classList.contains('dg-modal') ? !el.hidden : el.style.display === 'flex';
    }
    function setError(id, message) {
        var el = $(id);
        el.textContent = message || '';
        el.hidden = !message;
    }

    function curMonth() { return new Date().toISOString().slice(0, 7); }
    function shiftMonth(m, d) {
        var y = Number(m.slice(0, 4)), n = Number(m.slice(5, 7)) - 1 + d;
        y += Math.floor(n / 12); n = ((n % 12) + 12) % 12;
        return y + '-' + String(n + 1).padStart(2, '0');
    }
    function monthLabel(m) { return MONTHS[Number(m.slice(5, 7)) - 1] + ' ' + m.slice(0, 4); }
    function initials(name) {
        return String(name || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
    }

    // ---------- Ringkasan (mode glass) ----------

    function scopeData() {
        if (!summary) return null;
        if (branch === 'all') return { name: 'Semua cabang', d: summary.totals, all: true };
        var id = branch === 'none' ? 0 : Number(branch);
        var b = (summary.branches || []).filter(function (x) { return x.id === id; })[0];
        return b ? { name: b.name, d: b, all: false, id: id } : { name: 'Semua cabang', d: summary.totals, all: true };
    }

    function pieSvg(d, size) {
        var due = Number(d.due) || 0, paid = Math.min(Number(d.paid) || 0, due), rest = Math.max(due - paid, 0);
        var c = size / 2, rad = c - 2, out = '';
        if (due <= 0) {
            out = '<circle cx="' + c + '" cy="' + c + '" r="' + rad + '" fill="#f0e3d3"/>';
        } else if (paid <= 0) {
            out = '<circle cx="' + c + '" cy="' + c + '" r="' + rad + '" fill="#e98c1e"/>';
        } else if (rest <= 0) {
            out = '<circle cx="' + c + '" cy="' + c + '" r="' + rad + '" fill="#14683a"/>';
        } else {
            var a = (paid / due) * Math.PI * 2;
            var x = c + rad * Math.sin(a), y = c - rad * Math.cos(a), large = a > Math.PI ? 1 : 0;
            out = '<circle cx="' + c + '" cy="' + c + '" r="' + rad + '" fill="#e98c1e"/>'
                + '<path d="M' + c + ' ' + c + ' L' + c + ' ' + (c - rad) + ' A' + rad + ' ' + rad + ' 0 ' + large + ' 1 ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' Z" fill="#14683a"/>';
        }
        return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" aria-hidden="true">' + out
            + '<circle cx="' + c + '" cy="' + c + '" r="' + rad + '" fill="none" stroke="#fff" stroke-width="2"/></svg>';
    }

    function pct(a, b) { return b > 0 ? Math.min(100, Math.round((a / b) * 100)) : 0; }

    function renderSummary() {
        setText('payMonthLabel', monthLabel(month));
        $('payNext').disabled = month >= curMonth();
        if (!summary) return;
        var sc = scopeData(), d = sc.d;
        setText('payScope', sc.name + ' · tagihan tercatat sepanjang waktu');
        $('payPie').innerHTML = pieSvg(d, 150);
        $('payLegend').innerHTML =
            '<div class="pay-leg"><span class="pay-dot" style="background:#2a1708"></span><span>Total tagihan</span><b>' + rp(d.due) + '</b></div>'
            + '<div class="pay-leg"><span class="pay-dot" style="background:#14683a"></span><span>Total terbayar</span><b>' + rp(d.paid) + '</b></div>'
            + '<div class="pay-leg"><span class="pay-dot" style="background:#e98c1e"></span><span>Total sisa</span><b>' + rp(d.remaining) + '</b></div>'
            + '<div class="pay-leg-note">' + pct(d.paid, d.due) + '% sudah terbayar · ' + d.openInvoices + ' tagihan belum lunas</div>';

        // Target: semua cabang = jumlah target cabang yang bertarget (tagihan tanpa cabang tidak dihitung).
        var target = Number(d.target) || 0, got = Number(d.monthPaid) || 0, note = '';
        if (sc.all) {
            var none = (summary.branches || []).filter(function (x) { return x.id === 0; })[0];
            if (none && none.monthPaid > 0) {
                got -= none.monthPaid;
                note = '<div class="pay-leg-note">' + rp(none.monthPaid) + ' dari tagihan tanpa cabang tidak dihitung ke target.</div>';
            }
        } else if (sc.id === 0) {
            note = '<div class="pay-leg-note">Tagihan tanpa cabang tidak punya target.</div>';
        }
        var p = pct(got, target);
        var gap = target - got;
        $('payTarget').innerHTML =
            '<div class="pay-t-label">Uang masuk ' + esc(monthLabel(month)) + '</div>'
            + '<div class="pay-t-value">' + rp(got) + '</div>'
            + (target > 0
                ? '<div class="pay-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"><i style="width:' + p + '%"></i></div>'
                + '<div class="pay-t-meta"><span>Target ' + rp(target) + (sc.all ? ' (semua cabang)' : '') + '</span><b>' + p + '%</b></div>'
                + '<div class="pay-t-state ' + (gap <= 0 ? 'is-done' : '') + '">' + (gap <= 0 ? 'Target tercapai' : 'Kurang ' + rp(gap)) + '</div>'
                : '<div class="pay-t-meta"><span>Tidak ada target untuk lingkup ini.</span></div>')
            + note;

        $('payBranches').innerHTML = [{ key: 'all', name: 'Semua cabang', sub: 'Gabungan', d: summary.totals }]
            .concat((summary.branches || []).map(function (b) {
                return { key: b.id === 0 ? 'none' : String(b.id), name: b.name, sub: b.city, d: b };
            })).map(function (c) {
                var bd = c.d, tp = pct(bd.monthPaid, bd.target);
                return '<button type="button" class="pay-bcard' + (branch === c.key ? ' is-active' : '') + '" data-branch="' + esc(c.key) + '" aria-pressed="' + (branch === c.key) + '">'
                    + '<span class="pay-bc-head"><b>' + esc(c.name) + '</b>' + (bd.pendingProofs > 0 ? '<span class="us-chip-n">' + bd.pendingProofs + ' bukti</span>' : '') + '</span>'
                    + (c.sub ? '<span class="pay-bc-sub">' + esc(c.sub) + '</span>' : '')
                    + '<span class="pay-bc-body"><span class="pay-bc-pie">' + pieSvg(bd, 56) + '</span><span class="pay-bc-nums">'
                    + '<span><i>Tagihan</i> ' + rp(bd.due) + '</span><span><i>Terbayar</i> ' + rp(bd.paid) + '</span><span><i>Sisa</i> ' + rp(bd.remaining) + '</span></span></span>'
                    + (bd.target > 0
                        ? '<span class="pay-bar pay-bar-sm"><i style="width:' + tp + '%"></i></span><span class="pay-bc-t">' + rp(bd.monthPaid) + ' / ' + rp(bd.target) + ' · ' + tp + '%</span>'
                        : '<span class="pay-bc-t">' + (c.key === 'none' ? 'Tanpa target' : rp(bd.monthPaid) + ' masuk bulan ini') + '</span>')
                    + '</button>';
            }).join('');
        renderPager('finPager');
    }

    var SERIES = ['#e98c1e', '#14683a', '#2f6fb0', '#7a4fa3', '#b3261e', '#6b5646'];

    function shortMonth(m) { return MONTHS[Number(m.slice(5, 7)) - 1].slice(0, 3); }

    function renderCompare() {
        var list = (summary.branches || []).map(function (b) { return b; });
        var rows = list.concat([Object.assign({ id: -1, name: 'Total semua cabang', city: '' }, summary.totals)]);
        $('payCompareBody').innerHTML = rows.map(function (b) {
            var total = b.id === -1, none = b.id === 0;
            var got = Number(b.monthPaid) || 0, tg = Number(b.target) || 0;
            if (total) {
                var nb = list.filter(function (x) { return x.id === 0; })[0];
                if (nb) got -= nb.monthPaid;
            }
            var p = pct(got, tg);
            var cap = tg > 0
                ? '<span class="pay-cap"><span class="pay-bar pay-bar-sm"><i style="width:' + p + '%"></i></span><b>' + p + '%</b></span><span class="pay-cap-sub">' + (got >= tg ? 'Tercapai' : 'Kurang ' + rp(tg - got)) + ' dari ' + rp(tg) + '</span>'
                : '<span class="pay-cap-sub">' + (none ? 'Tanpa target' : '-') + '</span>';
            var key = none ? 'none' : String(b.id);
            return '<tr' + (total ? ' class="is-total"' : '') + '><td><b>' + esc(b.name) + '</b>' + (b.city ? '<div class="pay-cap-sub">' + esc(b.city) + '</div>' : '') + '</td>'
                + '<td class="num">' + (b.students || 0) + '</td><td class="num">' + rp(b.due) + '</td><td class="num">' + rp(b.paid) + '</td><td class="num">' + rp(b.remaining) + '</td>'
                + '<td class="num">' + (b.paidInvoices || 0) + '/' + (b.invoices || 0) + '</td><td class="num">' + rp(got) + '</td><td>' + cap + '</td>'
                + '<td>' + (total ? '' : '<button type="button" class="btn btn-outline" data-students="' + esc(key) + '">Lihat siswa</button>') + '</td></tr>';
        }).join('');
        setText('payCmpSub', 'Capaian target ' + monthLabel(month) + ' · target ' + rp(summary.target) + ' per cabang');
        renderTrend();
    }

    function renderTrend() {
        var months = summary.months || [];
        var series = (summary.branches || []).filter(function (b) {
            return b.id !== 0 || (b.trend || []).some(function (v) { return v > 0; });
        });
        var max = Math.max(summary.target || 0, 1);
        series.forEach(function (b) { (b.trend || []).forEach(function (v) { if (v > max) max = v; }); });
        var W = 640, H = 220, L = 56, R = 16, T = 12, B = 28;
        var iw = W - L - R, ih = H - T - B;
        var X = function (i) { return L + (months.length > 1 ? iw * i / (months.length - 1) : iw / 2); };
        var Y = function (v) { return T + ih - ih * (v / max); };
        var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" preserveAspectRatio="xMidYMid meet">';
        for (var g = 0; g <= 4; g++) {
            var gv = max * g / 4, gy = Y(gv);
            svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + gy + '" y2="' + gy + '" stroke="#f0e3d3"/>'
                + '<text x="' + (L - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="10" fill="#6b5646">' + (gv >= 1e6 ? (gv / 1e6).toFixed(gv % 1e6 ? 1 : 0) + ' jt' : Math.round(gv / 1000) + ' rb') + '</text>';
        }
        months.forEach(function (m, i) {
            svg += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="#6b5646">' + esc(shortMonth(m)) + '</text>';
        });
        if (summary.target > 0) {
            svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(summary.target) + '" y2="' + Y(summary.target) + '" stroke="#2a1708" stroke-dasharray="5 4" stroke-width="1.25"/>'
                + '<text x="' + (W - R) + '" y="' + (Y(summary.target) - 4) + '" text-anchor="end" font-size="10" fill="#2a1708">Target ' + rp(summary.target) + '</text>';
        }
        series.forEach(function (b, k) {
            var col = SERIES[k % SERIES.length];
            var pts = (b.trend || []).map(function (v, i) { return X(i) + ',' + Y(v); }).join(' ');
            svg += '<polyline fill="none" stroke="' + col + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="' + pts + '"/>';
            (b.trend || []).forEach(function (v, i) {
                svg += '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="4" fill="' + col + '" stroke="#fff" stroke-width="2"><title>' + esc(b.name) + ' · ' + esc(monthLabel(months[i])) + ': ' + rp(v) + '</title></circle>';
            });
        });
        svg += '</svg>';
        $('payTrend').innerHTML = svg;
        $('payTrendLegend').innerHTML = series.map(function (b, k) {
            return '<span class="pay-tl"><span class="pay-dot" style="background:' + SERIES[k % SERIES.length] + '"></span>' + esc(b.name) + '</span>';
        }).join('') + '<span class="pay-tl"><span class="pay-dash"></span>Target per cabang</span>';
        setText('payTrendSub', monthLabel(months[0]) + ' – ' + monthLabel(months[months.length - 1]));
    }

    function showStudents(key) {
        branch = key; tab = 'all';
        $('finFilterStatus').value = 'all';
        Array.prototype.forEach.call($('finTabs').querySelectorAll('.us-tab'), function (b) {
            var on_ = b.getAttribute('data-tab') === 'all';
            b.classList.toggle('is-active', on_);
            b.setAttribute('aria-selected', on_ ? 'true' : 'false');
        });
        clearDetail();
        load();
        var w = $('payWork');
        if (w && w.scrollIntoView) w.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function loadSummary() {
        if (!glass) return;
        var result = ELIPS.api.call('payment.summary', { month: month });
        if (!result.ok) { ELIPS.toast(result.message || 'Gagal memuat ringkasan.'); return; }
        summary = result.data;
        renderSummary();
        renderCompare();
        var sc = scopeData();
        setText('finTabPendingN', sc ? sc.d.pendingProofs : 0);
    }

    // ---------- Daftar ----------

    function statusParam() {
        if (!glass) return $('finFilterStatus').value;
        return tab === 'pending' ? 'pending' : $('finFilterStatus').value;
    }

    function load() {
        var payload = { status: statusParam(), q: $('finSearch').value.trim(), page: page, pageSize: pageSize };
        if (glass && branch !== 'all') payload.branchId = branch;
        var result = ELIPS.api.call('payment.invoices', payload);
        if (!result.ok) {
            ELIPS.toast(result.message || 'Gagal memuat tagihan.');
            invoices = [];
            pagination = { page: 1, pageSize: pageSize, total: 0, totalPages: 1 };
            serverStats = null;
        } else {
            var data = result.data || {};
            invoices = Array.isArray(data) ? data : (data.items || []);
            pagination = (!Array.isArray(data) && data.pagination) ? data.pagination : { page: page, pageSize: pageSize, total: invoices.length, totalPages: 1 };
            serverStats = (!Array.isArray(data) && data.stats) ? data.stats : null;
            page = pagination.page || page;
        }
        render();
        if (glass) loadSummary(); else loadStats();
    }

    // Statistik (tampilan lama) dari server (agregat, tidak terpengaruh filter tabel).
    function loadStats() {
        if (!$('finStatPending')) return;
        var st = serverStats;
        if (!st) return;
        $('finStatPending').textContent = Number(st.pendingProofs || 0);
        $('finStatOpen').textContent = Number(st.openCount || 0);
        $('finStatRemaining').textContent = rp(Number(st.remainingTotal || 0));
        $('finStatPaid').textContent = Number(st.paidCount || 0);
    }

    function renderPager(containerId) {
        var pager = $(containerId);
        if (!pager) return;
        var total = Number((pagination && pagination.total) || 0);
        var pages = Math.max(1, Number((pagination && pagination.totalPages) || 1));
        var p = Number((pagination && pagination.page) || page || 1);
        if (!total) { pager.innerHTML = ''; return; }
        if (pages <= 1) { pager.innerHTML = '<span class="us-count">Menampilkan semua ' + total + '</span>'; return; }
        var from = (p - 1) * pageSize + 1;
        var to = Math.min(total, p * pageSize);
        pager.innerHTML = '<span class="us-count">Menampilkan ' + from + '-' + to + ' dari ' + total + '</span><span class="lm-pages">' +
            '<button type="button" class="btn btn-outline" data-page="' + (p - 1) + '"' + (p <= 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya"><i class="bi bi-chevron-left"></i></button>' +
            '<b>' + p + ' / ' + pages + '</b>' +
            '<button type="button" class="btn btn-outline" data-page="' + (p + 1) + '"' + (p >= pages ? ' disabled' : '') + ' aria-label="Halaman berikutnya"><i class="bi bi-chevron-right"></i></button></span>';
    }

    function render() {
        if (glass) { renderQueue(); return; }
        var tbody = $('finTable');
        if (!invoices.length) {
            tbody.innerHTML = '<tr><td colspan="8" class="fin-empty">Tidak ada tagihan yang cocok.</td></tr>';
            return;
        }
        tbody.innerHTML = invoices.map(function (i) {
            return '<tr>'
                + '<td><strong>' + esc(i.studentName) + '</strong><div class="table-course-meta">' + esc(i.studentEmail) + '</div>'
                + '<div class="table-course-meta">' + esc(i.studentPhone) + '</div></td>'
                + '<td>' + esc(i.courseTitle) + '<div class="table-course-meta">' + esc(i.className) + '</div></td>'
                + '<td>' + rp(i.amountDue) + '</td>'
                + '<td>' + rp(i.amountPaid) + '</td>'
                + '<td>' + rp(i.remaining) + '</td>'
                + '<td>' + badge(STATUS, i.status)
                + (i.pendingCount > 0 ? '<div class="table-course-meta">' + i.pendingCount + ' bukti menunggu</div>' : '') + '</td>'
                + '<td>' + (i.studentNumber ? '<span class="fin-number">' + esc(i.studentNumber) + '</span>' : '-') + '</td>'
                + '<td><button class="btn btn-primary" type="button" data-open="' + i.id + '"><i class="bi bi-clipboard-check"></i> '
                + (i.status === 'paid' ? 'Detail' : 'Verifikasi pembayaran') + '</button></td>'
                + '</tr>';
        }).join('');
    }

    function ago(iso) {
        if (!iso) return '';
        var t = new Date(iso);
        if (isNaN(t)) return '';
        var h = Math.floor((Date.now() - t.getTime()) / 3600000);
        if (h < 1) return 'baru saja';
        if (h < 24) return h + ' jam';
        return Math.floor(h / 24) + ' hari';
    }

    function renderQueue() {
        var sc = scopeData();
        setText('payCount', invoices.length + ' tagihan' + (sc && !sc.all ? ' · ' + sc.name : ''));
        $('finStatusField').hidden = tab !== 'all';
        var list = $('payList');
        if (!invoices.length) {
            list.innerHTML = '<div class="crs-empty-note">' + (tab === 'pending' ? 'Tidak ada bukti yang menunggu verifikasi.' : 'Tidak ada tagihan yang cocok.') + '</div>';
        } else {
            list.innerHTML = invoices.map(function (i) {
                var wait = i.pendingCount > 0 ? '<span class="pay-q-wait">' + i.pendingCount + ' bukti · ' + rp(i.pendingAmount) + (i.pendingSince ? ' · ' + ago(i.pendingSince) : '') + '</span>' : '';
                return '<button type="button" class="pay-q' + (String(selectedId) === String(i.id) ? ' is-active' : '') + '" data-open="' + i.id + '">'
                    + '<span class="pay-avatar" aria-hidden="true">' + esc(initials(i.studentName)) + '</span>'
                    + '<span class="pay-q-main"><b>' + esc(i.studentName) + '</b>'
                    + '<span class="pay-q-sub">' + esc(i.courseTitle) + (i.className ? ' · ' + esc(i.className) : '') + (i.branchName ? ' · ' + esc(i.branchName) : '') + '</span>' + wait + '</span>'
                    + '<span class="pay-q-side">' + badge(STATUS, i.status) + '<span class="pay-q-sub">' + rp(i.remaining) + ' sisa</span></span>'
                    + '</button>';
            }).join('');
        }
        renderPager('payPager');
        // Pilihan dipertahankan bila masih ada di daftar; bila tidak, maju ke item pertama antrean.
        var still = invoices.filter(function (i) { return String(i.id) === String(selectedId); })[0];
        if (!still) {
            if (invoices.length && tab === 'pending') openInvoice(invoices[0].id);
            else clearDetail();
        }
    }

    function clearDetail() {
        selectedId = null; current = null;
        if (!glass) return;
        $('finModal').hidden = true;
        $('finEmpty').hidden = false;
        var act = document.querySelector('.pay-q.is-active');
        if (act) act.classList.remove('is-active');
    }

    // ---------- Detail tagihan ----------

    function openInvoice(id) {
        var result = ELIPS.api.call('payment.invoice', { invoiceId: Number(id) });
        if (!result.ok) {
            ELIPS.toast(result.message || 'Tagihan tidak ditemukan.');
            return;
        }
        current = result.data;
        selectedId = current.id;
        renderDetail();
        if (glass) {
            $('finModal').hidden = false;
            $('finEmpty').hidden = true;
            Array.prototype.forEach.call(document.querySelectorAll('.pay-q'), function (b) {
                b.classList.toggle('is-active', b.getAttribute('data-open') === String(current.id));
            });
        } else {
            show('finModal');
        }
    }

    function stepper(i) {
        var list = i.payments || [];
        var hasProof = list.some(function (p) { return p.source === 'student' && p.status !== 'void'; });
        var verified = list.some(function (p) { return p.status === 'verified'; });
        var steps = [
            ['Tagihan terbit', true],
            ['Bukti dikirim', hasProof || verified],
            ['Diverifikasi', verified],
            ['Lunas', i.status === 'paid'],
            ['No. siswa terbit', !!i.studentNumber]
        ];
        var firstOpen = -1;
        steps.forEach(function (s, k) { if (!s[1] && firstOpen < 0) firstOpen = k; });
        return steps.map(function (s, k) {
            return '<span class="pay-step ' + (s[1] ? 'is-done' : (k === firstOpen ? 'is-now' : '')) + '"><i>' + (s[1] ? '✓' : (k + 1)) + '</i>' + esc(s[0]) + '</span>';
        }).join('');
    }

    function kv(label, value) {
        return '<div class="crs-kv"><div class="crs-kv-label">' + esc(label) + '</div><div class="crs-kv-value">' + esc(value) + '</div></div>';
    }

    function focusHtml(p) {
        var meta = kv('Nominal diisi siswa', rp(p.amount)) + kv('Metode', p.method || '-')
            + kv('Tanggal bayar', p.paidDate ? ELIPS.formatDate(p.paidDate) : '-')
            + kv('Sumber', p.source === 'student' ? 'Dikirim siswa' : 'Dicatat petugas');
        var url = base + '/api/index.php?action=payment.proof&id=' + p.id;
        var proof = p.hasProof
            ? '<a class="pay-proof" target="_blank" rel="noopener noreferrer" href="' + url + '"><img src="' + url + '" alt="Bukti pembayaran" onerror="this.parentNode.classList.add(\'is-file\');this.remove();"><span class="pay-proof-file"><i class="bi bi-file-earmark-text"></i> Buka bukti (PDF/berkas)</span></a>'
            : '<div class="pay-proof is-file"><span class="pay-proof-file">Tidak ada berkas bukti.</span></div>';
        return '<div class="pay-focus"><div class="pay-focus-title">Bukti menunggu verifikasi' + (p.note ? ' · ' + esc(p.note) : '') + '</div>'
            + '<div class="pay-focus-grid">' + proof + '<div><div class="crs-kvs">' + meta + '</div>'
            + '<div class="form-group"><label class="form-label" for="finQuickAmount">Nominal disetujui (Rp)</label>'
            + '<input class="form-input" type="text" inputmode="numeric" id="finQuickAmount" value="' + Math.round(p.amount) + '"></div>'
            + (current && current.studentNumber ? '' : '<div class="form-group"><label class="form-label" for="finQuickNumber">No. siswa manual (opsional)</label>'
            + '<input class="form-input" type="text" id="finQuickNumber" maxlength="20" autocomplete="off" placeholder="kosong = otomatis EC-xxxxxx"></div>')
            + '<div class="fin-actions"><button class="btn btn-primary" type="button" data-quick="' + p.id + '"><i class="bi bi-check-lg"></i> Setujui</button>'
            + '<button class="btn btn-outline" type="button" data-reject="' + p.id + '"><i class="bi bi-x-lg"></i> Tolak</button></div></div></div></div>';
    }

    function renderDetail() {
        var i = current;
        setError('finError', '');
        $('finModalTitle').textContent = i.studentName;
        $('finModalSubtitle').textContent = i.courseTitle + ' — ' + i.className + (glass && i.branchName ? ' · ' + i.branchName : '');
        var list = i.payments || [];
        var focus = null;
        if (glass) {
            $('finAvatar').textContent = initials(i.studentName);
            $('finStatusPill').innerHTML = badge(STATUS, i.status);
            $('finSteps').innerHTML = stepper(i);
            list.slice().sort(function (a, b) { return String(a.createdAt || '').localeCompare(String(b.createdAt || '')) || a.id - b.id; })
                .forEach(function (p) { if (!focus && p.status === 'pending') focus = p; });
            $('finFocus').innerHTML = focus ? focusHtml(focus) : '';
            $('finSummary').innerHTML = kv('Tagihan', rp(i.amountDue)) + kv('Terbayar', rp(i.amountPaid)) + kv('Sisa', rp(i.remaining)) + kv('No. siswa', i.studentNumber || '-');
        } else {
            $('finSummary').innerHTML =
                '<div><span>Tagihan</span><strong>' + rp(i.amountDue) + '</strong></div>'
                + '<div><span>Terbayar</span><strong>' + rp(i.amountPaid) + '</strong></div>'
                + '<div><span>Sisa</span><strong>' + rp(i.remaining) + '</strong></div>'
                + '<div><span>Status</span><strong>' + badge(STATUS, i.status) + '</strong></div>'
                + '<div><span>No. Siswa</span><strong class="fin-number">' + esc(i.studentNumber || '-') + '</strong></div>';
        }

        var methods = i.methods || ['transfer', 'tunai', 'e-wallet', 'lainnya'];
        $('finMethod').innerHTML = methods.map(function (m) { return '<option value="' + esc(m) + '">' + esc(m) + '</option>'; }).join('');
        $('finDate').value = new Date().toISOString().slice(0, 10);
        $('finAmount').value = '';
        $('finNote').value = '';
        $('finNumber').value = '';
        $('finRecordWrap').hidden = i.remaining <= 0;
        $('finNumberWrap').hidden = i.status !== 'paid';
        $('finSetNumber').value = i.studentNumber || '';
        $('finNumberTag').textContent = i.studentNumber ? (i.studentNumberManual ? '(manual)' : '(otomatis)') : '';

        var rows = focus ? list.filter(function (p) { return p.id !== focus.id; }) : list;
        $('finPayments').innerHTML = rows.length ? rows.map(paymentHtml).join('') : '<div class="fin-empty">' + (focus ? 'Tidak ada pembayaran lain.' : 'Belum ada pembayaran.') + '</div>';
    }

    function paymentHtml(p) {
        var meta = [p.method, p.paidDate ? ELIPS.formatDate(p.paidDate) : '', p.source === 'student' ? 'dikirim siswa' : 'dicatat petugas'];
        var lines = '<div class="fin-pay-meta">' + esc(meta.filter(Boolean).join(' · ')) + '</div>';
        if (p.note) lines += '<div class="fin-pay-meta">Catatan: ' + esc(p.note) + '</div>';
        if (p.status === 'rejected') lines += '<div class="fin-pay-meta">Alasan ditolak: ' + esc(p.rejectReason) + '</div>';
        if (p.status === 'void') lines += '<div class="fin-pay-meta">Alasan dibatalkan: ' + esc(p.voidReason) + '</div>';
        if (p.verifiedBy && (p.status === 'verified' || p.status === 'rejected')) lines += '<div class="fin-pay-meta">Oleh: ' + esc(p.verifiedBy) + '</div>';

        var buttons = '';
        if (p.hasProof) {
            buttons += '<a class="btn btn-ghost" target="_blank" rel="noopener noreferrer" href="' + base + '/api/index.php?action=payment.proof&id=' + p.id + '"><i class="bi bi-image"></i> Lihat bukti</a>';
        }
        if (p.status === 'pending') {
            buttons += '<button class="btn btn-primary" type="button" data-approve="' + p.id + '"><i class="bi bi-check-lg"></i> Setujui</button>'
                + '<button class="btn btn-outline" type="button" data-reject="' + p.id + '"><i class="bi bi-x-lg"></i> Tolak</button>';
        }
        if (p.status === 'verified') {
            buttons += '<button class="btn btn-ghost" type="button" data-void="' + p.id + '"><i class="bi bi-slash-circle"></i> Batalkan</button>';
        }
        return '<div class="fin-pay"><div class="fin-pay-head"><strong>' + rp(p.amount) + '</strong>' + badge(PAY_STATUS, p.status) + '</div>'
            + lines + (buttons ? '<div class="fin-pay-actions">' + buttons + '</div>' : '') + '</div>';
    }

    function applyInvoiceResult(result, okMessage) {
        if (!result.ok) {
            setError('finError', result.message || 'Gagal memproses.');
            return false;
        }
        current = result.data;
        selectedId = current.id;
        renderDetail();
        ELIPS.toast(okMessage || result.message);
        load();
        return true;
    }

    // ---------- Catat langsung / lunas ----------

    on('finRecordBtn', 'click', function () {
        var amount = parseAmount($('finAmount').value);
        if (!amount) { setError('finError', 'Isi nominal pembayaran.'); return; }
        applyInvoiceResult(ELIPS.api.call('payment.record', {
            invoiceId: current.id, amount: amount, method: $('finMethod').value,
            paidDate: $('finDate').value, note: $('finNote').value.trim(), studentNumber: $('finNumber').value.trim()
        }));
    });

    on('finPaidBtn', 'click', function () {
        var manual = $('finNumber').value.trim();
        if (!window.confirm('Catat sisa tagihan ' + rp(current.remaining) + ' sebagai LUNAS? '
            + (manual ? 'Nomor siswa: ' + manual.toUpperCase() + ' (manual).' : 'Nomor siswa akan diterbitkan otomatis.'))) return;
        applyInvoiceResult(ELIPS.api.call('payment.markPaid', {
            invoiceId: current.id, method: $('finMethod').value, paidDate: $('finDate').value,
            note: $('finNote').value.trim(), studentNumber: manual
        }));
    });

    on('finSetNumberBtn', 'click', function () {
        var value = $('finSetNumber').value.trim();
        if (!value && !window.confirm('Kosongkan nomor? Sistem akan menerbitkan nomor otomatis berikutnya.')) return;
        applyInvoiceResult(ELIPS.api.call('payment.setNumber', { invoiceId: current.id, studentNumber: value }));
    });

    // ---------- Setujui / tolak / batalkan ----------

    function findPayment(id) {
        return (current.payments || []).filter(function (p) { return p.id === Number(id); })[0] || null;
    }

    function openAction(type, payment) {
        action = { type: type, payment: payment };
        setError('finActionError', '');
        $('finActionAmountGroup').hidden = type !== 'approve';
        $('finActionReasonGroup').hidden = type === 'approve';
        $('finActionReason').value = '';
        $('finActionAmount').value = type === 'approve' ? String(Math.round(payment.amount)) : '';
        $('finActionNumberGroup').hidden = type !== 'approve' || !!current.studentNumber;
        $('finActionNumber').value = '';
        var titles = { approve: 'Setujui Pembayaran', reject: 'Tolak Pembayaran', void: 'Batalkan Pembayaran' };
        $('finActionTitle').textContent = titles[type];
        $('finActionSubtitle').textContent = rp(payment.amount) + ' — ' + current.studentName;
        $('finActionReasonLabel').textContent = type === 'reject' ? 'Alasan penolakan (wajib)' : 'Alasan pembatalan (wajib)';
        $('finActionSubmit').textContent = type === 'approve' ? 'Setujui' : (type === 'reject' ? 'Tolak' : 'Batalkan pembayaran');
        show('finActionModal');
    }

    function closeAction() { hide('finActionModal'); action = null; }

    on('finActionForm', 'submit', function (event) {
        event.preventDefault();
        if (!action) return;
        var p = action.payment;
        var result;
        if (action.type === 'approve') {
            var amount = parseAmount($('finActionAmount').value);
            if (!amount) { setError('finActionError', 'Isi nominal yang disetujui.'); return; }
            result = ELIPS.api.call('payment.verify', { paymentId: p.id, decision: 'approve', amount: amount, studentNumber: $('finActionNumber').value.trim() });
        } else if (action.type === 'reject') {
            result = ELIPS.api.call('payment.verify', { paymentId: p.id, decision: 'reject', reason: $('finActionReason').value.trim() });
        } else {
            result = ELIPS.api.call('payment.void', { paymentId: p.id, reason: $('finActionReason').value.trim() });
        }
        if (!result.ok) {
            setError('finActionError', result.message || 'Gagal memproses.');
            return;
        }
        closeAction();
        applyInvoiceResult(result);
    });

    function paymentButtons(event) {
        var btn = event.target.closest('button');
        if (!btn || !current) return;
        if (btn.hasAttribute('data-quick')) {
            var amount = parseAmount($('finQuickAmount').value);
            if (!amount) { setError('finError', 'Isi nominal yang disetujui.'); return; }
            applyInvoiceResult(ELIPS.api.call('payment.verify', { paymentId: Number(btn.getAttribute('data-quick')), decision: 'approve', amount: amount, studentNumber: $('finQuickNumber') ? $('finQuickNumber').value.trim() : '' }));
            return;
        }
        var type = btn.hasAttribute('data-approve') ? 'approve' : btn.hasAttribute('data-reject') ? 'reject' : btn.hasAttribute('data-void') ? 'void' : '';
        if (!type) return;
        var payment = findPayment(btn.getAttribute('data-' + type));
        if (payment) openAction(type, payment);
    }
    on('finPayments', 'click', paymentButtons);
    on('finFocus', 'click', paymentButtons);

    on('finActionClose', 'click', closeAction);
    on('finActionCancel', 'click', closeAction);
    on('finModalClose', 'click', function () { hide('finModal'); current = null; });

    // ---------- Rekening & target ----------

    if (ELIPS.can('payment_settings:view|payment_settings:update')) {
        $('finBankBtn').hidden = false;
        $('finBankBtn').addEventListener('click', function () {
            var result = ELIPS.api.call('payment.settings.get', {});
            var s = result.ok ? result.data : {};
            $('finBankName').value = s.bankName || '';
            $('finBankNumber').value = s.accountNumber || '';
            $('finBankHolder').value = s.accountHolder || '';
            $('finBankNote').value = s.note || '';
            setError('finBankError', '');
            show('finBankModal');
        });
        $('finBankForm').addEventListener('submit', function (event) {
            event.preventDefault();
            var result = ELIPS.api.call('payment.settings.save', {
                bankName: $('finBankName').value, accountNumber: $('finBankNumber').value,
                accountHolder: $('finBankHolder').value, note: $('finBankNote').value
            });
            if (!result.ok) { setError('finBankError', result.message); return; }
            hide('finBankModal');
            ELIPS.toast(result.message);
        });
        $('finBankClose').addEventListener('click', function () { hide('finBankModal'); });
        $('finBankCancel').addEventListener('click', function () { hide('finBankModal'); });

        if (glass) {
            $('payTargetBtn').hidden = false;
            $('payTargetBtn').addEventListener('click', function () {
                $('finTargetMonthly').value = summary ? String(Math.round(summary.target)) : '';
                setError('finTargetError', '');
                show('finTargetModal');
            });
            $('finTargetForm').addEventListener('submit', function (event) {
                event.preventDefault();
                var amount = parseAmount($('finTargetMonthly').value);
                if (!amount) { setError('finTargetError', 'Isi nominal target.'); return; }
                var result = ELIPS.api.call('payment.target.save', { monthly: amount });
                if (!result.ok) { setError('finTargetError', result.message || 'Gagal menyimpan target.'); return; }
                hide('finTargetModal');
                ELIPS.toast(result.message || 'Target disimpan.');
                loadSummary();
            });
            $('finTargetClose').addEventListener('click', function () { hide('finTargetModal'); });
            $('finTargetCancel').addEventListener('click', function () { hide('finTargetModal'); });
        }
    }

    // ---------- Pemicu ----------

    function openFromList(event) {
        var btn = event.target.closest('[data-open]');
        if (btn) openInvoice(btn.getAttribute('data-open'));
    }
    on('finTable', 'click', openFromList);
    on('payList', 'click', openFromList);
    on('payCompareBody', 'click', function (event) {
        var btn = event.target.closest('[data-students]');
        if (btn) showStudents(btn.getAttribute('data-students'));
    });
    on('payBranches', 'click', function (event) {
        var btn = event.target.closest('[data-branch]');
        if (!btn) return;
        branch = btn.getAttribute('data-branch');
        page = 1;
        clearDetail();
        load();
    });
    on('finTabs', 'click', function (event) {
        var btn = event.target.closest('[data-tab]');
        if (!btn) return;
        tab = btn.getAttribute('data-tab');
        Array.prototype.forEach.call($('finTabs').querySelectorAll('.us-tab'), function (b) {
            b.classList.toggle('is-active', b === btn);
            b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        page = 1;
        clearDetail();
        load();
    });
    on('payPrev', 'click', function () { month = shiftMonth(month, -1); loadSummary(); });
    on('payNext', 'click', function () { if (month < curMonth()) { month = shiftMonth(month, 1); loadSummary(); } });
    on('payNow', 'click', function () { month = curMonth(); loadSummary(); });
    on('finRefreshBtn', 'click', function () { load(); });
    on('finFilterStatus', 'change', function () { page = 1; clearDetail(); load(); });
    var timer = null;
    on('finSearch', 'input', function () {
        clearTimeout(timer);
        timer = setTimeout(function () { page = 1; clearDetail(); load(); }, 300);
    });
    function bindPager(id) {
        var el = $(id);
        if (!el) return;
        el.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-page]');
            if (!btn || btn.disabled) return;
            page = Number(btn.getAttribute('data-page')) || 1;
            load();
        });
    }
    bindPager('finPager');
    bindPager('payPager');
    document.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;
        if (isOpen('finActionModal')) closeAction();
        else if (isOpen('finBankModal')) hide('finBankModal');
        else if (glass && $('finTargetModal') && isOpen('finTargetModal')) hide('finTargetModal');
        else if (!glass && isOpen('finModal')) { hide('finModal'); current = null; }
    });

    month = curMonth();
    if (glass) $('finModal').hidden = true;
    load();
});