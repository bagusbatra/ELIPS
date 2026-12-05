// Direktori: assets/js/image-crop.js
// ELIPS LMS - jendela potong (crop) gambar dengan rasio terkunci. Dipakai halaman mana pun
// (tambahkan 'image-crop' ke daftar scripts halaman, CSS-nya ada di assets/css/settings-display.css):
//   ELIPS.cropImage(file, { ratio: 16 / 9, ratioLabel: '16:9', title: 'Potong gambar', maxWidth: 1920, minWidth: 1280 })
//       .then(function (croppedFile) { /* File JPEG, atau null bila dibatalkan */ });
// Bingkai tetap, gambar yang digeser (seret, tombol panah) dan diperbesar (slider, roda mouse, + dan -).
(function () {
    'use strict';
    window.ELIPS = window.ELIPS || {};

    var modal = null, els = {}, st = null, opener = null;

    function build() {
        modal = document.createElement('div');
        modal.className = 'dg-modal ic-modal';
        modal.hidden = true;
        modal.innerHTML =
            '<div class="dg-modal-card ic-card" role="dialog" aria-modal="true" aria-labelledby="icTitle">' +
            '<div class="dg-modal-head"><div><h3 class="dg-modal-title" id="icTitle">Potong gambar</h3>' +
            '<p class="dg-modal-sub" id="icSub"></p></div>' +
            '<button type="button" class="dg-modal-close" id="icClose" aria-label="Tutup"><i class="bi bi-x-lg"></i></button></div>' +
            '<div class="dg-modal-body">' +
            '<div class="ic-stage" id="icStage" tabindex="0" role="application" aria-label="Area potong. Seret atau gunakan tombol panah untuk menggeser, plus dan minus untuk memperbesar.">' +
            '<img id="icImg" alt="" draggable="false"><span class="ic-grid" aria-hidden="true"></span></div>' +
            '<div class="ic-zoom"><label for="icZoom">Perbesar</label><input type="range" id="icZoom" min="100" max="300" value="100"><output id="icZoomV">100%</output></div>' +
            '<p class="ic-info" id="icInfo" aria-live="polite"></p></div>' +
            '<div class="dg-modal-foot"><button type="button" class="btn btn-ghost" id="icCancel">Batal</button>' +
            '<button type="button" class="btn btn-primary" id="icApply"><i class="bi bi-crop"></i> Terapkan potongan</button></div></div>';
        document.body.appendChild(modal);
        ['icTitle', 'icSub', 'icStage', 'icImg', 'icZoom', 'icZoomV', 'icInfo', 'icApply', 'icCancel', 'icClose'].forEach(function (id) { els[id] = document.getElementById(id); });

        els.icStage.addEventListener('pointerdown', function (e) {
            if (!st) return;
            st.drag = { x: e.clientX, y: e.clientY, ox: st.x, oy: st.y };
            els.icStage.setPointerCapture(e.pointerId);
            els.icStage.classList.add('is-drag');
        });
        els.icStage.addEventListener('pointermove', function (e) {
            if (!st || !st.drag) return;
            st.x = st.drag.ox + (e.clientX - st.drag.x);
            st.y = st.drag.oy + (e.clientY - st.drag.y);
            paint();
        });
        function endDrag() { if (st) st.drag = null; els.icStage.classList.remove('is-drag'); }
        els.icStage.addEventListener('pointerup', endDrag);
        els.icStage.addEventListener('pointercancel', endDrag);
        els.icStage.addEventListener('wheel', function (e) {
            if (!st) return;
            e.preventDefault();
            setZoom(st.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
        }, { passive: false });
        els.icStage.addEventListener('keydown', function (e) {
            if (!st) return;
            var step = 12, handled = true;
            if (e.key === 'ArrowLeft') st.x += step;
            else if (e.key === 'ArrowRight') st.x -= step;
            else if (e.key === 'ArrowUp') st.y += step;
            else if (e.key === 'ArrowDown') st.y -= step;
            else if (e.key === '+' || e.key === '=') setZoom(st.zoom * 1.1);
            else if (e.key === '-') setZoom(st.zoom / 1.1);
            else handled = false;
            if (handled) { e.preventDefault(); paint(); }
        });
        els.icZoom.addEventListener('input', function () { setZoom(Number(els.icZoom.value) / 100); });
        els.icApply.addEventListener('click', apply);
        els.icCancel.addEventListener('click', function () { close(null); });
        els.icClose.addEventListener('click', function () { close(null); });
        modal.addEventListener('click', function (e) { if (e.target === modal) close(null); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal && !modal.hidden) close(null); });
    }

    function setZoom(z) {
        if (!st) return;
        z = Math.max(1, Math.min(3, z));
        var cx = (st.sw / 2 - st.x) / (st.base * st.zoom);
        var cy = (st.sh / 2 - st.y) / (st.base * st.zoom);
        st.zoom = z;
        st.x = st.sw / 2 - cx * st.base * z;
        st.y = st.sh / 2 - cy * st.base * z;
        els.icZoom.value = String(Math.round(z * 100));
        paint();
    }

    function clamp() {
        var s = st.base * st.zoom;
        st.x = Math.min(0, Math.max(st.sw - st.iw * s, st.x));
        st.y = Math.min(0, Math.max(st.sh - st.ih * s, st.y));
    }

    function region() {
        var s = st.base * st.zoom;
        return { sx: -st.x / s, sy: -st.y / s, w: st.sw / s, h: st.sh / s };
    }

    function paint() {
        clamp();
        var s = st.base * st.zoom;
        els.icImg.style.width = (st.iw * s) + 'px';
        els.icImg.style.height = (st.ih * s) + 'px';
        els.icImg.style.transform = 'translate(' + st.x + 'px,' + st.y + 'px)';
        els.icZoomV.textContent = Math.round(st.zoom * 100) + '%';
        var r = region();
        var outW = Math.min(st.opts.maxWidth, Math.round(r.w));
        var small = st.opts.minWidth && Math.round(r.w) < st.opts.minWidth;
        els.icInfo.textContent = 'Hasil potongan: ' + outW + '×' + Math.round(outW / st.opts.ratio) + ' px.' +
            (small ? ' Terlalu kecil (minimal lebar ' + st.opts.minWidth + ' px dari gambar asli). Kurangi pembesaran atau pilih gambar yang lebih besar.' : '');
        els.icInfo.classList.toggle('is-bad', !!small);
        els.icApply.disabled = !!small;
    }

    function close(result) {
        if (!st) return;
        var done = st.resolve;
        URL.revokeObjectURL(st.url);
        els.icImg.removeAttribute('src');
        st = null;
        modal.hidden = true;
        if (opener && opener.focus) opener.focus();
        done(result);
    }

    function apply() {
        if (!st) return;
        var r = region(), o = st.opts;
        var outW = Math.min(o.maxWidth, Math.round(r.w));
        var outH = Math.round(outW / o.ratio);
        var c = document.createElement('canvas');
        c.width = outW; c.height = outH;
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, outW, outH);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(els.icImg, r.sx, r.sy, r.w, r.h, 0, 0, outW, outH);
        var name = (st.name || 'gambar').replace(/\.[^.]+$/, '') + '-potong.jpg';
        c.toBlob(function (blob) {
            if (!blob) { els.icInfo.textContent = 'Gambar tidak dapat dipotong. Coba gambar lain.'; return; }
            close(new File([blob], name, { type: 'image/jpeg' }));
        }, 'image/jpeg', 0.92);
    }

    /**
     * @param {File} file
     * @param {{ratio:number, ratioLabel?:string, title?:string, maxWidth?:number, minWidth?:number}} opts
     * @returns {Promise<File|null>}
     */
    function cropImage(file, opts) {
        opts = opts || {};
        opts.ratio = opts.ratio || 16 / 9;
        opts.maxWidth = opts.maxWidth || 1920;
        return new Promise(function (resolve, reject) {
            if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) { reject(new Error('Berkas harus PNG, JPG, atau WebP.')); return; }
            if (!modal) build();
            if (st) { reject(new Error('Jendela potong sedang terbuka.')); return; }
            var url = URL.createObjectURL(file);
            var img = els.icImg;
            img.onload = function () {
                opener = document.activeElement;
                els.icTitle.textContent = opts.title || 'Potong gambar';
                els.icSub.textContent = 'Rasio dikunci ' + (opts.ratioLabel || '') + '. Seret gambar untuk memilih bagian yang tampil, geser slider untuk memperbesar.';
                modal.hidden = false;
                var w = els.icStage.clientWidth;
                els.icStage.style.height = Math.round(w / opts.ratio) + 'px';
                var sw = w, sh = els.icStage.clientHeight;
                var iw = img.naturalWidth, ih = img.naturalHeight;
                var base = Math.max(sw / iw, sh / ih);
                st = { resolve: resolve, url: url, name: file.name, opts: opts, iw: iw, ih: ih, sw: sw, sh: sh, base: base, zoom: 1, x: (sw - iw * base) / 2, y: (sh - ih * base) / 2, drag: null };
                els.icZoom.value = '100';
                paint();
                els.icStage.focus();
            };
            img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Gambar tidak dapat dibuka. Pastikan berkasnya gambar yang valid.')); };
            img.src = url;
        });
    }
    window.ELIPS.cropImage = cropImage;
})();