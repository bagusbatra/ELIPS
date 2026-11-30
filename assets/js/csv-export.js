// Direktori: assets/js/csv-export.js
// ============================================================
// ELIPS LMS - csv-export.js
// Unduh data tabel sebagai CSV yang terbuka rapi di Excel:
//  - BOM UTF-8 agar huruf non-ASCII tidak rusak,
//  - pemisah titik koma (dibaca benar oleh Excel berlokal Indonesia),
//  - sel yang diawali = + - @ diberi awalan ' agar tidak dijalankan sebagai rumus
//    (angka dan nomor telepon dibiarkan apa adanya).
// ============================================================
(function (root) {
    'use strict';

    var NUMERIC = /^[+-]?\d[\d\s.\-]*$/;

    function cell(value) {
        var text = value === null || value === undefined ? '' : String(value);
        text = text.replace(/\r\n|\r|\n/g, ' ');
        if (/^[=+\-@\t]/.test(text) && !NUMERIC.test(text)) text = "'" + text;
        return '"' + text.replace(/"/g, '""') + '"';
    }

    function build(headers, rows) {
        var lines = [headers.map(cell).join(';')];
        rows.forEach(function (row) { lines.push(row.map(cell).join(';')); });
        return '﻿' + lines.join('\r\n') + '\r\n';
    }

    function download(filename, headers, rows) {
        var blob = new Blob([build(headers, rows)], { type: 'text/csv;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    function today() {
        try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }); } catch (e) { return new Date().toISOString().slice(0, 10); }
    }

    root.ElipsCsv = { build: build, download: download, today: today };
    if (typeof module !== 'undefined' && module.exports) module.exports = root.ElipsCsv;
})(typeof window !== 'undefined' ? window : globalThis);