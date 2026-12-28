// Direktori: assets/js/pages/employee/keuangan/reports.js
// Laporan keuangan (karyawan keuangan): pemasukan & tagihan per siswa.
(function () {
    'use strict';

    function $(id) { return document.getElementById(id); }
    function esc(s) { return ELIPS.escapeHtml(String(s == null ? '' : s)); }
    function fmtRp(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); }

    var state = { tab: 'pemasukan', rows: [], q: '', period: 'all', month: (new Date()).toISOString().slice(0,7), page: 1, sig: '' };

    function load() {
        var res = ELIPS.api.call('payment.invoices', { status: 'all', all: 1 });
        state.rows = (res && res.ok && res.data) ? (Array.isArray(res.data) ? res.data : (res.data.items || [])) : [];
        if (!Array.isArray(state.rows)) state.rows = [];
        render();
    }

    function inPeriod(inv) {
        if (state.period === 'all') return true;
        var m = state.period === 'month' ? (new Date()).toISOString().slice(0,7) : state.month;
        if (!m) return true;
        var d = inv.createdAt || inv.created_at || '';
        if (!d) return state.period === 'all';
        // createdAt bisa ISO; ambil YYYY-MM
        var dm = String(d).slice(0,7);
        return dm === m;
    }

    function filteredInvoices() {
        return state.rows.filter(inPeriod);
    }

    function aggregate() {
        var map = {};
        filteredInvoices().forEach(function (inv) {
            var key = String(inv.studentId || inv.studentEmail || inv.studentName || '0');
            if (!map[key]) {
                map[key] = { studentId: inv.studentId, name: inv.studentName || 'Siswa', email: inv.studentEmail || '', phone: inv.studentPhone || '', due: 0, paid: 0, remaining: 0, invoices: 0, paidCount: 0, openCount: 0 };
            }
            var g = map[key];
            g.due += Number(inv.amountDue || 0);
            g.paid += Number(inv.amountPaid || 0);
            g.remaining += Number(inv.remaining || 0);
            g.invoices += 1;
            if (inv.status === 'paid') g.paidCount++; else g.openCount++;
        });
        return Object.keys(map).map(function (k) { return map[k]; });
    }

    function filtered(list) {
        var q = (state.q || '').toLowerCase().trim();
        if (!q) return list;
        return list.filter(function (r) {
            return (r.name || '').toLowerCase().indexOf(q) !== -1 || (r.email || '').toLowerCase().indexOf(q) !== -1 || (r.phone || '').toLowerCase().indexOf(q) !== -1;
        });
    }

    function pct(part, total) { return total > 0 ? Math.round((part / total) * 100) : 0; }

    function renderSummary(list) {
        var totalDue = 0, totalPaid = 0, totalRemain = 0;
        list.forEach(function (r) { totalDue += r.due; totalPaid += r.paid; totalRemain += r.remaining; });
        $('sumPemasukan').textContent = fmtRp(totalPaid);
        $('sumTagihan').textContent = fmtRp(totalDue);
        $('sumSisa').textContent = fmtRp(totalRemain);
        $('sumSiswa').textContent = String(list.length);
        var rate = pct(totalPaid, totalDue);
        $('sumRate').textContent = rate + '%';
        $('sumRateBar').style.width = Math.max(0, Math.min(100, rate)) + '%';
        $('compPaid').textContent = fmtRp(totalPaid);
        $('compRemain').textContent = fmtRp(totalRemain);
        $('compBar').style.width = Math.max(0, Math.min(100, rate)) + '%';
        return { totalDue: totalDue, totalPaid: totalPaid, totalRemain: totalRemain };
    }

    function renderLegend() {
        var el = $('reportLegend');
        if (!el) return;
        if (state.tab === 'pemasukan') {
            el.innerHTML = '<span><i class="fr-dot is-paid"></i>Terbayar (pemasukan)</span>';
        } else {
            el.innerHTML = '<span><i class="fr-dot is-due"></i>Total tagihan</span><span><i class="fr-dot is-paid"></i>Sudah terbayar</span>';
        }
    }

    function renderBars(list, mode) {
        var wrap = $('reportBars');
        if (!list.length) {
            wrap.innerHTML = '<div class="fin-empty">Belum ada data siswa untuk filter ini.</div>';
            return;
        }
        var sorted = list.slice().sort(function (a, b) {
            return mode === 'pemasukan' ? (b.paid - a.paid) : (b.remaining - a.remaining || b.due - a.due);
        });
        var max = 0;
        sorted.forEach(function (r) { var v = mode === 'pemasukan' ? r.paid : r.due; if (v > max) max = v; });
        if (max <= 0) max = 1;
        var top = sorted.slice(0, 10);
        wrap.innerHTML = top.map(function (r, i) {
            var value = mode === 'pemasukan' ? r.paid : r.due;
            var paidW = Math.max(0, Math.min(100, (r.paid / max) * 100));
            var dueW = Math.max(2, (value / max) * 100);
            var share = mode === 'pemasukan' ? pct(r.paid, max) : pct(r.due, max);
            var sub = mode === 'pemasukan'
                ? (r.invoices + ' tagihan � ' + (r.remaining > 0 ? 'Sisa ' + fmtRp(r.remaining) : 'Lunas'))
                : ('Terbayar ' + fmtRp(r.paid) + ' � Sisa ' + fmtRp(r.remaining));
            var barInner = mode === 'pemasukan'
                ? '<span class="fr-bar-fill is-income" style="width:' + paidW + '%"></span>'
                : '<span class="fr-bar-fill is-bill" style="width:' + dueW + '%"></span><span class="fr-bar-fill is-paid" style="width:' + paidW + '%"></span>';
            var val = mode === 'pemasukan' ? fmtRp(r.paid) : fmtRp(r.due);
            var small = mode === 'pemasukan' ? (pct(r.paid, (r.due || r.paid || 1)) + '% dari tagihan') : (pct(r.paid, (r.due || 1)) + '% terbayar');
            return '<div class="fr-bar-row">'
                + '<div class="fr-bar-meta"><span class="fr-bar-name">' + (i + 1) + '. ' + esc(r.name) + '</span><span class="fr-bar-sub">' + esc(sub) + '</span></div>'
                + '<div class="fr-bar-track" aria-label="' + esc(r.name) + '">' + barInner + '</div>'
                + '<div class="fr-bar-val">' + esc(val) + '<small>' + esc(small) + '</small></div>'
                + '</div>';
        }).join('');
        if (sorted.length > top.length) {
            wrap.innerHTML += '<div class="fr-bar-note">Menampilkan ' + top.length + ' siswa teratas dari ' + sorted.length + ' siswa. Gunakan pencarian untuk menemukan siswa lain.</div>';
        }
    }

    function renderTable(list, mode) {
        var body = $('reportTableBody');
        var sorted = list.slice().sort(function (a, b) {
            var cmp = mode === 'pemasukan' ? (b.paid - a.paid) : (b.remaining - a.remaining || b.due - a.due);
            return cmp !== 0 ? cmp : String(a.name || '').localeCompare(String(b.name || ''));
        }).map(function (r) {
            return Object.assign({}, r, { id: String(r.studentId || r.email || r.name || '0') });
        });
        var keys = sorted.map(function (r) { return r.id; });
        var sig = [state.tab, state.q, state.period, state.month, keys.length, keys[0] || '', keys[keys.length - 1] || ''].join('|');
        if (sig !== state.sig) { state.sig = sig; state.page = 1; }
        var paged = ELIPS.pagination ? ELIPS.pagination.dataList('financeStudentAggregates', {
            ids: keys, orderIds: keys, page: state.page, pageSize: 20, localItems: sorted
        }) : { items: sorted.slice((state.page - 1) * 20, state.page * 20), pagination: { page: state.page, pageSize: 20, total: sorted.length, totalPages: Math.max(1, Math.ceil(sorted.length / 20)) } };
        var rows = paged.items || [];
        state.page = (paged.pagination && paged.pagination.page) || state.page;
        if (ELIPS.pagination) ELIPS.pagination.render('reportTablePager', paged.pagination, function (next) {
            state.page = next;
            renderTable(list, mode);
        });
        if (!rows.length) {
            body.innerHTML = '<tr><td colspan="7" class="us-empty-cell">Tidak ada data siswa.</td></tr>';
            return;
        }
        var offset = (state.page - 1) * 20;
        body.innerHTML = rows.map(function (r, idx) {
            var rate = pct(r.paid, r.due);
            var status = r.remaining <= 0 ? '<span class="badge badge-success">Lunas</span>'
                : (r.paid > 0 ? '<span class="badge badge-warning">Sebagian</span>' : '<span class="badge badge-danger">Belum bayar</span>');
            return '<tr>'
                + '<td>' + (offset + idx + 1) + '</td>'
                + '<td><div class="us-user-cell"><span class="us-avatar is-admin">' + esc((r.name || 'S').trim().charAt(0).toUpperCase()) + '</span><div class="us-user-meta"><div class="us-user-name">' + esc(r.name) + '</div><div class="us-user-sub">' + esc(r.email || r.phone || '-') + '</div></div></div></td>'
                + '<td class="num">' + fmtRp(r.due) + '</td>'
                + '<td class="num">' + fmtRp(r.paid) + '</td>'
                + '<td class="num">' + fmtRp(r.remaining) + '</td>'
                + '<td><div class="fr-progress"><div class="fr-progress-meta"><span>Pelunasan</span><span>' + rate + '%</span></div><div class="fr-progress-track"><span class="fr-progress-fill" style="width:' + rate + '%"></span></div></div></td>'
                + '<td>' + status + '</td>'
                + '</tr>';
        }).join('');
    }

    function renderDueList(list) {
        var wrap = reportDueList;
        if (!wrap) return;
        var due = list.filter(function (r) { return r.remaining > 0; })
            .sort(function (a, b) { return b.remaining - a.remaining; })
            .slice(0, 5);
        if (!due.length) {
            wrap.innerHTML = '<div class="fin-empty">Semua tagihan pada periode ini sudah lunas.</div>';
            return;
        }
        wrap.innerHTML = due.map(function (r) {
            return '<div class="fr-due-item">'
                + '<div><div class="fr-due-name">' + esc(r.name) + '</div><div class="fr-due-sub">Tagihan ' + fmtRp(r.due) + ' � Terbayar ' + fmtRp(r.paid) + '</div></div>'
                + '<div class="fr-due-amt"><b>' + fmtRp(r.remaining) + '</b><span>sisa</span></div>'
                + '</div>';
        }).join('');
    }

    function exportCsv(list) {
        var lines = [['Nama Siswa','Email/HP','Total Tagihan','Terbayar','Sisa','Jumlah Tagihan','Status']];
        list.forEach(function (r) {
            var status = r.remaining <= 0 ? 'Lunas' : (r.paid > 0 ? 'Sebagian' : 'Belum bayar');
            lines.push([r.name, r.email || r.phone || '', r.due, r.paid, r.remaining, r.invoices, status]);
        });
        var csv = lines.map(function (row) {
            return row.map(function (v) {
                v = String(v == null ? '' : v);
                return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
            }).join(',');
        }).join('\n');
        var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'laporan-keuangan-' + state.tab + '-' + (state.period === 'all' ? 'semua' : (state.period === 'month' ? (new Date()).toISOString().slice(0,7) : state.month)) + '.csv';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
    }

    function render() {
        var list = filtered(aggregate());
        renderSummary(list);
        renderLegend();
        renderBars(list, state.tab);
        renderDueList(list);
        renderTable(list, state.tab);
        var label = state.tab === 'pemasukan' ? 'Pemasukan' : 'Tagihan';
        $('reportChartTitle').textContent = label + ' per Siswa';
        $('reportTableTitle').textContent = 'Data ' + label + ' Siswa';
        $('reportTableSub').textContent = 'Rincian per siswa (tagihan, terbayar, sisa, dan tingkat pelunasan).';
        $('reportChartSub').textContent = state.tab === 'pemasukan'
            ? 'Batang menunjukkan total uang masuk (terbayar) per siswa, diurutkan dari terbesar.'
            : 'Batang abu = total tagihan, batang hijau = sudah terbayar. Diurutkan dari sisa terbesar.';
        document.querySelectorAll('[data-fr-tab]').forEach(function (btn) {
            var on = btn.getAttribute('data-fr-tab') === state.tab;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        var u = ELIPS.getCurrentUser ? ELIPS.getCurrentUser() : null;
        if (!u) { try { u = JSON.parse(localStorage.getItem('elips_current_user') || 'null'); } catch (e) {} }
        if (!u || !((u.role === 'admin') || (u.role === 'karyawan' && window.ELIPS_PAGE_GRANTED))) {
            if (ELIPS.requireRole) ELIPS.requireRole('admin');
            return;
        }
        document.querySelectorAll('[data-fr-tab]').forEach(function (btn) {
            btn.addEventListener('click', function () { state.tab = btn.getAttribute('data-fr-tab'); render(); });
        });
        var q = $('reportSearch');
        if (q) q.addEventListener('input', function () { state.q = q.value; render(); });
        var period = $('reportPeriod');
        var month = $('reportMonth');
        if (month) month.value = state.month;
        if (period) period.addEventListener('change', function () {
            state.period = period.value;
            if (month) month.style.display = state.period === 'pick' ? '' : 'none';
            render();
        });
        if (month) month.addEventListener('change', function () { state.month = month.value || state.month; render(); });
        var refresh = $('reportRefresh');
        if (refresh) refresh.addEventListener('click', function () { load(); });
        var csv = $('reportCsv');
        if (csv) csv.addEventListener('click', function () { exportCsv(filtered(aggregate())); });
        try { load(); } catch (err) {
            console.error(err);
            var wrap = $('reportBars');
            if (wrap) wrap.innerHTML = '<div class="fin-empty">Gagal memuat laporan. ' + esc(err && err.message ? err.message : '') + '</div>';
        }
    });
})();