// Direktori: assets/js/pagination.js
// Helper pagination reusable (server-side) untuk tabel/list kartu ELIPS.
(function () {
    'use strict';

    var DEFAULT_PAGE_SIZE = 20;

    function clamp(n, min, max) {
        n = Number(n);
        if (!isFinite(n)) n = min;
        if (n < min) return min;
        if (n > max) return max;
        return n;
    }

    function normalize(state) {
        state = state || {};
        var page = clamp(state.page || 1, 1, 1000000);
        var pageSize = clamp(state.pageSize || DEFAULT_PAGE_SIZE, 1, DEFAULT_PAGE_SIZE);
        var total = Math.max(0, Number(state.total) || 0);
        var totalPages = Math.max(1, Math.ceil(total / pageSize));
        if (total === 0) totalPages = 1;
        if (page > totalPages) page = totalPages;
        var from = total === 0 ? 0 : ((page - 1) * pageSize + 1);
        var to = total === 0 ? 0 : Math.min(total, page * pageSize);
        return {
            page: page,
            pageSize: pageSize,
            total: total,
            totalPages: totalPages,
            from: from,
            to: to,
            hasPrev: page > 1,
            hasNext: page < totalPages
        };
    }

    function esc(v) {
        return String(v == null ? '' : v)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function render(container, state, onPageChange) {
        var el = typeof container === 'string' ? document.getElementById(container) : container;
        if (!el) return normalize(state);
        var p = normalize(state);
        if (p.total === 0) {
            el.innerHTML = '';
            el.classList.add('el-pagination', 'is-empty');
            return p;
        }

        var info = p.total === 0
            ? 'Tidak ada data'
            : 'Menampilkan ' + p.from + '-' + p.to + ' dari ' + p.total;

        var html = ''
            + '<span class="el-pagination-info">' + esc(info) + '</span>'
            + '<div class="el-pagination-nav">'
            + '  <button type="button" class="btn btn-outline el-pagination-btn" data-page="' + (p.page - 1) + '" ' + (p.hasPrev ? '' : 'disabled') + ' aria-label="Halaman sebelumnya">'
            + '    <i class="bi bi-chevron-left"></i>'
            + '  </button>'
            + '  <span class="el-pagination-page">' + p.page + ' / ' + p.totalPages + '</span>'
            + '  <button type="button" class="btn btn-outline el-pagination-btn" data-page="' + (p.page + 1) + '" ' + (p.hasNext ? '' : 'disabled') + ' aria-label="Halaman berikutnya">'
            + '    <i class="bi bi-chevron-right"></i>'
            + '  </button>'
            + '</div>';

        el.innerHTML = html;
        el.classList.add('el-pagination');
        el.classList.remove('is-empty');         // tampil lagi setelah sebelumnya kosong

        el.__elPagBound = onPageChange;          // selalu simpan callback terbaru
        if (!el.__elPagListener) {               // listener cukup dipasang satu kali
            el.__elPagListener = true;
            el.addEventListener('click', function (e) {
                var btn = e.target.closest('[data-page]');
                if (!btn || btn.disabled) return;
                var next = Number(btn.getAttribute('data-page'));
                if (!isFinite(next) || next < 1) return;
                if (el.__elPagBusy || typeof el.__elPagBound !== 'function') return;
                el.__elPagBusy = true;
                el.classList.add('is-loading');
                var buttons = Array.prototype.filter.call(el.querySelectorAll('[data-page]'), function (b) { return !b.disabled; });
                buttons.forEach(function (b) { b.disabled = true; });
                window.setTimeout(function () {
                    try {
                        el.__elPagBound(next);
                    } finally {
                        el.__elPagBusy = false;
                        el.classList.remove('is-loading');
                        // Bila callback tidak menggambar ulang pager, aktifkan lagi tombolnya.
                        buttons.forEach(function (b) { if (el.contains(b)) b.disabled = false; });
                    }
                }, 30);
            });
        }
        return p;
    }

    var domPages = {};

    // list = elemen yang anak langsungnya adalah baris (tbody atau div daftar).
    // key  = penanda daftar + filternya; halaman aktif diingat per key.
    function paginateDom(list, key, pageSize) {
        if (!list) return;
        var size = clamp(pageSize || DEFAULT_PAGE_SIZE, 1, DEFAULT_PAGE_SIZE);
        var anchor = list.tagName === 'TBODY' ? list.closest('table') : list;
        var pager = anchor.nextElementSibling;
        if (!pager || !pager.hasAttribute('data-dom-pager')) {
            pager = document.createElement('div');
            pager.setAttribute('data-dom-pager', '');
            anchor.parentNode.insertBefore(pager, anchor.nextSibling);
        }
        var rows = Array.prototype.slice.call(list.children);
        function show(page) {
            var p = normalize({ page: page, pageSize: size, total: rows.length });
            domPages[key] = p.page;
            rows.forEach(function (row, i) {
                row.classList.toggle('el-page-hide', i < p.from - 1 || i >= p.to);
            });
            // Satu halaman saja: tidak perlu tombol.
            render(pager, rows.length > size ? p : { total: 0 }, show);
        }
        show(domPages[key] || 1);
    }

    function localDataList(collection, p) {
        var key = (window.ELIPS.KEYS || {})[collection] || collection;
        var items = (Array.isArray(p.localItems) ? p.localItems : (window.ELIPS.read ? window.ELIPS.read(key, []) : [])).slice();
        var filter = p.filter;
        if (filter && typeof filter === 'object') {
            items = items.filter(function (row) {
                if (!row || typeof row !== 'object') return false;
                return Object.keys(filter).every(function (k) {
                    var val = filter[k];
                    if (val === '' || val === null || val === 'all') return true;
                    var actual = row[k];
                    if (!isNaN(Number(val)) && !isNaN(Number(actual))) return Number(actual) === Number(val);
                    return String(actual == null ? '' : actual).toLowerCase() === String(val).toLowerCase();
                });
            });
        }
        var parseList = function (val, lower) {
            if (val == null) return [];
            if (!Array.isArray(val)) val = String(val).split(',');
            var out = val.map(function (v) { return String(v).trim(); }).filter(Boolean);
            return lower ? out.map(function (v) { return v.toLowerCase(); }) : out;
        };
        var roles = parseList(p.roles, true);
        if (roles.length) {
            items = items.filter(function (row) {
                return row && roles.indexOf(String(row.role == null ? '' : row.role).toLowerCase()) !== -1;
            });
        }
        var keyField = String(p.keyField || 'id');
        var ids = parseList(p.ids);
        if (ids.length) {
            var idSet = {};
            ids.forEach(function (v) { idSet[v] = true; });
            items = items.filter(function (row) {
                return row && idSet[String(row[keyField] == null ? '' : row[keyField])] === true;
            });
        }
        var q = String(p.q || '').trim().toLowerCase();
        if (q) {
            var fields = parseList(p.fields);
            items = items.filter(function (row) {
                if (!row || typeof row !== 'object') return false;
                var lowerMap = {};
                if (fields.length) Object.keys(row).forEach(function (k) { lowerMap[k.toLowerCase()] = k; });
                var keys = fields.length ? fields.map(function (f) { return lowerMap[f.toLowerCase()]; }).filter(Boolean) : Object.keys(row);
                return keys.some(function (k) {
                    if (!fields.length && (k === 'content' || k === 'body' || k === 'description' || k === 'notes')) return false;
                    var v = row[k];
                    return v !== null && v !== undefined && typeof v !== 'object' &&
                        String(v).toLowerCase().indexOf(q) !== -1;
                });
            });
        }
        var orderIds = parseList(p.orderIds);
        if (orderIds.length) {
            var rank = {};
            orderIds.forEach(function (v, i) { rank[v] = i; });
            items.sort(function (a, b) {
                var ka = String(a && a[keyField] == null ? '' : a[keyField]);
                var kb = String(b && b[keyField] == null ? '' : b[keyField]);
                return (rank[ka] === undefined ? 1000000000 : rank[ka]) -
                    (rank[kb] === undefined ? 1000000000 : rank[kb]);
            });
        } else {
        var sort = String(p.sort || 'id');
        var dir = String(p.dir || 'asc').toLowerCase() === 'desc' ? -1 : 1;
        items.sort(function (a, b) {
            var va = a ? a[sort] : null, vb = b ? b[sort] : null;
            var cmp = (!isNaN(Number(va)) && !isNaN(Number(vb)) && va !== null && vb !== null)
                ? Number(va) - Number(vb)
                : String(va == null ? '' : va).localeCompare(String(vb == null ? '' : vb));
            if (cmp !== 0) return cmp * dir;
            return Number(a && a.id || 0) - Number(b && b.id || 0);
        });
        }
        var state = normalize(p);
        var slice = p.all ? items : items.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);
        return {
            items: slice,
            pagination: p.all
                ? { page: 1, pageSize: Math.max(1, items.length), total: items.length, totalPages: 1, hasPrev: false, hasNext: false }
                : { page: state.page, pageSize: state.pageSize, total: items.length, totalPages: state.totalPages, hasPrev: state.hasPrev, hasNext: state.hasNext }
        };
    }

    /** Ambil satu halaman koleksi snapshot dari server (fallback lokal bila mode demo). */
    function dataList(collection, params) {
        var p = Object.assign({ page: 1, pageSize: DEFAULT_PAGE_SIZE }, params || {}, { collection: collection });
        if (Array.isArray(p.ids) && p.ids.length === 0) {
            return { items: [], pagination: { page: 1, pageSize: DEFAULT_PAGE_SIZE, total: 0, totalPages: 1, hasPrev: false, hasNext: false } };
        }
        if (window.ELIPS && window.ELIPS.api && window.ELIPS.api.enabled) {
            var payload = Object.assign({}, p);
            delete payload.localItems;
            var user = window.ELIPS.getCurrentUser ? window.ELIPS.getCurrentUser() : null;
            // Koleksi publik hanya dilayani public.list, juga untuk pengguna yang sudah login.
            var action = user && !/^(courseClasses|courseModules|certificateTranscript)$/.test(collection) ? 'data.list' : 'public.list';
            var res = window.ELIPS.api.call(action, payload);
            if (res && res.ok && res.data) return res.data;
        }
        return localDataList(collection, p);
    }

    window.ELIPS = window.ELIPS || {};
    window.ELIPS.pagination = {
        pageSize: DEFAULT_PAGE_SIZE,
        normalize: normalize,
        render: render,
        dom: paginateDom,
        dataList: dataList
    };
})();