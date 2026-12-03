// Direktori: assets/js/image-compress.js
// ELIPS LMS - kompres gambar otomatis di browser sebelum diunggah.
// Pemakaian di halaman mana pun (tambahkan 'image-compress' ke daftar scripts halaman):
//   ELIPS.compressImage(file, { maxBytes: 1024 * 1024, maxDimension: 1600 })
//       .then(function (r) { r.dataUrl; r.compressed; r.originalSize; r.size; })
//       .catch(function (err) { err.message });
// Gambar yang sudah di bawah batas dikirim apa adanya. SVG adalah vektor dan tidak bisa
// dikompres, jadi SVG di atas batas ditolak. Transparansi dipertahankan (PNG/WebP -> WebP).
(function () {
    'use strict';
    window.ELIPS = window.ELIPS || {};

    var TARGET_RATIO = 0.92; // sisakan ruang agar hasil base64 tetap di bawah batas server

    function readAsDataUrl(blob) {
        return new Promise(function (resolve, reject) {
            var fr = new FileReader();
            fr.onload = function () { resolve(String(fr.result)); };
            fr.onerror = function () { reject(new Error('Berkas tidak dapat dibaca.')); };
            fr.readAsDataURL(blob);
        });
    }
    function loadImage(file) {
        return new Promise(function (resolve, reject) {
            var url = URL.createObjectURL(file);
            var img = new Image();
            img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
            img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Gambar tidak dapat dibuka. Pastikan berkasnya gambar yang valid.')); };
            img.src = url;
        });
    }
    function toBlob(canvas, type, quality) {
        return new Promise(function (resolve) { canvas.toBlob(resolve, type, quality); });
    }
    function draw(img, scale) {
        var w = Math.max(1, Math.round(img.naturalWidth * scale));
        var h = Math.max(1, Math.round(img.naturalHeight * scale));
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        var ctx = c.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);
        return c;
    }

    /**
     * @param {File} file
     * @param {{maxBytes?:number,maxDimension?:number}} opts
     * @returns {Promise<{dataUrl:string,compressed:boolean,originalSize:number,size:number,type:string}>}
     */
    function compressImage(file, opts) {
        opts = opts || {};
        var maxBytes = opts.maxBytes || 1024 * 1024;
        var maxDim = opts.maxDimension || 1600;
        var target = Math.floor(maxBytes * TARGET_RATIO);

        if (!file || !/^image\//.test(file.type)) {
            return Promise.reject(new Error('Berkas harus berupa gambar.'));
        }
        if (file.type === 'image/svg+xml') {
            if (file.size > maxBytes) return Promise.reject(new Error('SVG melebihi batas ' + Math.round(maxBytes / 1048576) + ' MB dan tidak bisa dikompres. Gunakan SVG yang lebih ringan atau PNG/JPG.'));
            return readAsDataUrl(file).then(function (d) { return { dataUrl: d, compressed: false, originalSize: file.size, size: file.size, type: file.type }; });
        }
        return loadImage(file).then(function (img) {
            var longest = Math.max(img.naturalWidth, img.naturalHeight);
            if (file.size <= maxBytes && longest <= maxDim) {
                return readAsDataUrl(file).then(function (d) { return { dataUrl: d, compressed: false, originalSize: file.size, size: file.size, type: file.type }; });
            }
            var scale = Math.min(1, maxDim / longest);
            // JPEG tetap JPEG; format lain jadi WebP (mendukung transparansi), cadangan PNG bila WebP tak didukung.
            var type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
            var attempts = 0;
            function attempt(sc, q) {
                attempts++;
                var canvas = draw(img, sc);
                return toBlob(canvas, type, q).then(function (blob) {
                    if (blob && type === 'image/webp' && blob.type !== 'image/webp') { type = 'image/png'; return attempt(sc, q); }
                    if (!blob) throw new Error('Gambar tidak dapat dikompres.');
                    if (blob.size <= target) return blob;
                    if (attempts > 24) throw new Error('Gambar terlalu besar dan tidak bisa dikecilkan sampai di bawah ' + Math.round(maxBytes / 1048576) + ' MB.');
                    if (type !== 'image/png' && q > 0.5) return attempt(sc, Math.round((q - 0.12) * 100) / 100);
                    return attempt(sc * 0.8, 0.82);
                });
            }
            return attempt(scale, 0.9).then(function (blob) {
                return readAsDataUrl(blob).then(function (d) { return { dataUrl: d, compressed: true, originalSize: file.size, size: blob.size, type: blob.type }; });
            });
        });
    }

    function formatSize(bytes) {
        return bytes >= 1048576 ? (bytes / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
    }
    window.ELIPS.compressImage = compressImage;
    window.ELIPS.formatSize = window.ELIPS.formatSize || formatSize;
})();