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
            el.className = (el.className || '').replace(/\s*\bel-pagination\b/g, '') + ' el-pagination is-empty';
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
        el.className = (el.className || '').replace(/\s*\bel-pagination\b/g, '') + ' el-pagination';

        if (el.__elPagBound !== onPageChange) {
            el.__elPagBound = onPageChange;
            el.addEventListener('click', function (e) {
                var btn = e.target.closest('[data-page]');
                if (!btn || btn.disabled) return;
                var next = Number(btn.getAttribute('data-page'));
                if (!isFinite(next) || next < 1) return;
                if (typeof el.__elPagBound === 'function') el.__elPagBound(next);
            });
        }
        return p;
    }

    window.ELIPS = window.ELIPS || {};
    window.ELIPS.pagination = {
        pageSize: DEFAULT_PAGE_SIZE,
        normalize: normalize,
        render: render
    };
})();
