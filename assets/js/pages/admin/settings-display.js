// Direktori: assets/js/pages/admin/settings-display.js
// ELIPS LMS - Pengaturan > Gambar Hero Beranda dan Foto Section Profil (admin/settings.php)
// Aksi: settings.home.get, settings.home.upload, settings.home.save (api/home_media.php).
// Alur unggah: cek rasio (beda: jendela potong) -> kompres otomatis bila > 1 MB -> unggah.
// Unggahan baru belum berlaku di beranda sampai tombol "Simpan perubahan" ditekan.
// Membutuhkan: image-compress.js, image-crop.js.
document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('hmSlides')) return;
    var __u=ELIPS.getSessionUser?ELIPS.getSessionUser():(ELIPS.getCurrentUser?ELIPS.getCurrentUser():null); if(!__u || (__u.role!=='admin' && !(__u.role==='karyawan' && __u.division==='operasional'))) { ELIPS.requireRole('admin'); return; }

    var $ = function (id) { return document.getElementById(id); };
    var esc = function (v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); };
    var base = (typeof window.ELIPS_BASE === 'string' ? window.ELIPS_BASE : '');
    var urlOf = function (file) { return base + '/' + String(file).replace(/^\/+/, ''); };

    var KIND = {
        hero: { ratio: 16 / 9, label: '16:9', minWidth: 1280, maxWidth: 1920, title: 'Potong gambar hero' },
        profile: { ratio: 4 / 3, label: '4:3', minWidth: 800, maxWidth: 1200, title: 'Potong foto profil' }
    };
    var RATIO_TOL = 0.02;        // rasio dalam selisih 2% tidak perlu dipotong
    var MAX_SOURCE = 25 * 1024 * 1024;
    var MAX_SLIDES = 8;
    var DEFAULT_PROFILE = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&h=900&q=80';

    var state = null;            // keadaan yang sedang diedit
    var saved = '';              // JSON keadaan tersimpan, untuk deteksi perubahan
    var busy = false;
    var timer = null;

    function secs(v) { return String(v).replace('.', ','); }
    function showError(msg) { $('hmError').textContent = msg || ''; $('hmError').hidden = !msg; }
    function fmtDateTime(iso) {
        if (!iso) return '';
        var d = new Date(String(iso).replace(' ', 'T'));
        return isNaN(d.getTime()) ? '' : d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
    function snapshot() {
        return JSON.stringify({
            s: state.slides.map(function (x) { return [x.file, x.alt]; }),
            i: state.interval, t: state.transition, a: state.animation, p: state.pause,
            pf: state.profile.file, pa: state.profile.alt
        });
    }
    function fromServer(d) {
        state = {
            slides: (d.hero.slides || []).map(function (s) {
                return { file: s.file, alt: s.alt || '', width: s.width, height: s.height, size: s.size, note: '', missing: !!s.missing };
            }),
            interval: Number(d.hero.interval), transition: Number(d.hero.transition),
            animation: d.hero.animation, pause: !!d.hero.pauseOnHover,
            profile: { file: d.profile.file || '', alt: d.profile.alt || '', width: 0, height: 0, size: 0, note: '' },
            updatedAt: d.updatedAt, updatedBy: d.updatedBy
        };
        saved = snapshot();
    }
    function payload() {
        return {
            hero: {
                slides: state.slides.map(function (s) { return { file: s.file, alt: s.alt }; }),
                interval: state.interval, transition: state.transition, animation: state.animation, pauseOnHover: state.pause
            },
            profile: { file: state.profile.file, alt: state.profile.alt }
        };
    }

    // ---------- tampilan ----------
    function renderAll() {
        renderSettings();
        renderSlides();
        renderProfile();
        renderPreview();
        refreshBar();
    }
    function renderSettings() {
        Array.prototype.forEach.call($('hmAnim').children, function (b) {
            var on = b.getAttribute('data-anim') === state.animation;
            b.classList.toggle('is-on', on);
            b.setAttribute('aria-checked', on ? 'true' : 'false');
            b.tabIndex = on ? 0 : -1;
        });
        $('hmInterval').value = String(state.interval);
        $('hmIntervalV').textContent = secs(state.interval) + ' dtk';
        $('hmTrans').value = String(Math.round(state.transition * 10));
        $('hmTransV').textContent = secs(state.transition) + ' dtk';
        $('hmPause').checked = state.pause;
        $('hmTrans').disabled = state.animation === 'none';
    }
    function slideCard(s, i) {
        var n = state.slides.length;
        var meta = (s.width ? s.width + '×' + s.height + ' · ' : '') + (s.size ? ELIPS.formatSize(s.size) : '');
        var note = s.missing ? '<span class="hm-note hm-bad">Berkas hilang, unggah ulang</span>' : (s.note ? '<span class="hm-note">' + esc(s.note) + '</span>' : '');
        return '<div class="hm-slide" data-i="' + i + '">' +
            '<div class="hm-thumb"><img src="' + esc(urlOf(s.file)) + '" alt="" loading="lazy"><span class="hm-num">' + (i + 1) + '</span></div>' +
            '<div class="hm-slide-meta"><b>Gambar ' + (i + 1) + '</b><span>' + esc(meta) + '</span>' + note + '</div>' +
            '<label class="us-sr" for="hmAlt' + i + '">Teks alternatif gambar ' + (i + 1) + '</label>' +
            '<input class="form-input hm-alt" id="hmAlt' + i + '" data-alt="' + i + '" type="text" maxlength="150" placeholder="Teks alternatif" value="' + esc(s.alt) + '">' +
            '<div class="hm-acts">' +
            '<button type="button" class="btn btn-outline hm-ic" data-act="left" aria-label="Geser gambar ' + (i + 1) + ' ke kiri"' + (i === 0 ? ' disabled' : '') + '><i class="bi bi-arrow-left"></i></button>' +
            '<button type="button" class="btn btn-outline hm-ic" data-act="right" aria-label="Geser gambar ' + (i + 1) + ' ke kanan"' + (i === n - 1 ? ' disabled' : '') + '><i class="bi bi-arrow-right"></i></button>' +
            '<button type="button" class="btn btn-outline hm-tx" data-act="replace">Ganti</button>' +
            '<button type="button" class="btn btn-ghost hm-tx hm-del" data-act="remove">Hapus</button></div></div>';
    }
    function renderSlides() {
        var n = state.slides.length;
        $('hmHeroCount').textContent = n
            ? n + ' dari maks ' + MAX_SLIDES + ' gambar'
            : 'Belum ada gambar. Beranda memakai 3 gambar bawaan.';
        var h = state.slides.map(slideCard).join('');
        if (n < MAX_SLIDES) {
            h += '<div class="hm-add" id="hmAdd" tabindex="0" role="button" aria-label="Tambah gambar hero">' +
                '<b><i class="bi bi-plus-lg"></i> Tambah gambar</b><span>Seret berkas ke sini atau pilih dari komputer</span>' +
                '<span class="hm-ratio hm-ratio-sm">Rasio 16:9 · 1920×1080 px</span>' +
                '<span>PNG, JPG, atau WebP. Di atas 1 MB dikompres otomatis. Rasio berbeda: Anda diminta memotong.</span></div>';
        }
        $('hmSlides').innerHTML = h;
    }
    function renderProfile() {
        var p = state.profile;
        var isDefault = p.file === '';
        $('hmProfImg').innerHTML = '<img src="' + esc(isDefault ? DEFAULT_PROFILE : urlOf(p.file)) + '" alt="">';
        var meta = p.width ? p.width + '×' + p.height + ' · ' + ELIPS.formatSize(p.size) : '';
        $('hmProfInfo').innerHTML = isDefault
            ? '<b>Gambar bawaan</b><span>Foto contoh dari internet. Ganti dengan foto Anda sendiri.</span>'
            : '<b>Foto profil</b><span>' + esc(meta) + '</span>' + (p.note ? '<span class="hm-note">' + esc(p.note) + '</span>' : '');
        $('hmProfReset').hidden = isDefault;
        $('hmProfAlt').value = p.alt;
    }
    function refreshBar() {
        var dirty = snapshot() !== saved;
        $('hmDirty').hidden = !dirty;
        $('hmSave').disabled = busy || !dirty;
        $('hmCancel').disabled = busy || !dirty;
        $('hmSavedAt').textContent = state.updatedAt
            ? 'Disimpan ' + fmtDateTime(state.updatedAt) + (state.updatedBy ? ' oleh ' + state.updatedBy : '')
            : 'Belum pernah diubah';
    }

    // ---------- pratinjau ----------
    function renderPreview() {
        window.clearInterval(timer);
        timer = null;
        var box = $('hmPrev');
        box.setAttribute('data-anim', state.animation);
        box.style.setProperty('--hm-t', state.transition + 's');
        box.style.setProperty('--hm-cycle', (state.interval + state.transition) + 's');
        if (!state.slides.length) {
            box.innerHTML = '<div class="hm-prev-empty">Gambar bawaan dipakai beranda sampai Anda menambah gambar.</div>';
            $('hmPrevCap').textContent = '';
            return;
        }
        box.innerHTML = state.slides.map(function (s, i) {
            return '<img class="hm-ps' + (i === 0 ? ' is-active' : '') + '" src="' + esc(urlOf(s.file)) + '" alt="">';
        }).join('') + '<span class="hm-prev-shade" aria-hidden="true"></span>';
        var imgs = box.querySelectorAll('.hm-ps');
        var idx = 0;
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        $('hmPrevCap').textContent = imgs.length > 1
            ? (reduce ? 'Pratinjau diam karena pengaturan "kurangi gerakan" aktif di perangkat Anda.' : 'Pratinjau bergerak sesuai pengaturan di samping.')
            : 'Tambah gambar kedua untuk melihat perpindahan.';
        if (imgs.length < 2 || reduce) return;
        timer = window.setInterval(function () {
            if (document.hidden) return;
            var prev = imgs[idx];
            idx = (idx + 1) % imgs.length;
            prev.classList.remove('is-active');
            prev.classList.add('is-leaving');
            imgs[idx].classList.add('is-active');
            window.setTimeout(function () { prev.classList.remove('is-leaving'); }, state.transition * 1000 + 50);
        }, state.interval * 1000);
    }

    // ---------- alur unggah ----------
    function loadDims(file) {
        return new Promise(function (resolve, reject) {
            var u = URL.createObjectURL(file), im = new Image();
            im.onload = function () { URL.revokeObjectURL(u); resolve({ w: im.naturalWidth, h: im.naturalHeight }); };
            im.onerror = function () { URL.revokeObjectURL(u); reject(new Error('Gambar tidak dapat dibuka. Pastikan berkasnya gambar yang valid.')); };
            im.src = u;
        });
    }
    /** @returns {Promise<object|null>} data gambar terunggah, atau null bila dibatalkan */
    function processFile(file, kind) {
        var k = KIND[kind];
        if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return Promise.reject(new Error('"' + file.name + '": hanya PNG, JPG, atau WebP.'));
        if (file.size > MAX_SOURCE) return Promise.reject(new Error('"' + file.name + '": ukuran asli maksimal 25 MB.'));
        var notes = [];
        return loadDims(file).then(function (d) {
            if (Math.abs(d.w / d.h - k.ratio) / k.ratio <= RATIO_TOL) {
                if (d.w < k.minWidth) throw new Error('"' + file.name + '" terlalu kecil (' + d.w + ' px). Lebar minimal ' + k.minWidth + ' px agar tidak buram.');
                return file;
            }
            if (d.w < k.minWidth) throw new Error('"' + file.name + '" terlalu kecil (' + d.w + ' px). Lebar minimal ' + k.minWidth + ' px agar tidak buram.');
            return ELIPS.cropImage(file, { ratio: k.ratio, ratioLabel: k.label, title: k.title, maxWidth: k.maxWidth, minWidth: k.minWidth }).then(function (out) {
                if (out) notes.push('Dipotong ke ' + k.label);
                return out;
            });
        }).then(function (f) {
            if (!f) return null;
            return ELIPS.compressImage(f, { maxBytes: 1024 * 1024, maxDimension: k.maxWidth }).then(function (img) {
                if (img.compressed) notes.push('Dikompres ' + ELIPS.formatSize(img.originalSize) + ' menjadi ' + ELIPS.formatSize(img.size));
                var res = ELIPS.api.call('settings.home.upload', { kind: kind, dataUrl: img.dataUrl });
                if (!res || !res.ok) throw new Error((res && res.message) || 'Gambar gagal diunggah.');
                var o = res.data;
                o.alt = '';
                o.note = notes.length ? notes.join('. ') : 'Sesuai ' + k.label;
                return o;
            });
        });
    }
    function setBusy(v) {
        busy = v;
        $('hmSlides').classList.toggle('is-busy', v);
        refreshBar();
    }
    function addFiles(files) {
        var list = Array.prototype.slice.call(files || []);
        if (!list.length || busy) return;
        showError('');
        setBusy(true);
        var chain = Promise.resolve();
        list.forEach(function (f) {
            chain = chain.then(function () {
                if (state.slides.length >= MAX_SLIDES) throw new Error('Maksimal ' + MAX_SLIDES + ' gambar hero.');
                return processFile(f, 'hero').then(function (o) {
                    if (!o) return;
                    state.slides.push({ file: o.file, alt: '', width: o.width, height: o.height, size: o.size, note: o.note, missing: false });
                    renderAll();
                });
            });
        });
        chain.catch(function (err) { showError(err.message); }).then(function () { setBusy(false); renderAll(); });
    }
    function replaceAt(i, file) {
        if (busy) return;
        showError('');
        setBusy(true);
        processFile(file, 'hero').then(function (o) {
            if (!o) return;
            var old = state.slides[i];
            state.slides[i] = { file: o.file, alt: old.alt, width: o.width, height: o.height, size: o.size, note: o.note, missing: false };
        }).catch(function (err) { showError(err.message); }).then(function () { setBusy(false); renderAll(); });
    }
    function replaceProfile(file) {
        if (busy) return;
        showError('');
        setBusy(true);
        processFile(file, 'profile').then(function (o) {
            if (!o) return;
            state.profile = { file: o.file, alt: state.profile.alt, width: o.width, height: o.height, size: o.size, note: o.note };
        }).catch(function (err) { showError(err.message); }).then(function () { setBusy(false); renderAll(); });
    }

    // ---------- peristiwa ----------
    var replaceIndex = -1;
    var replacer = document.createElement('input');
    replacer.type = 'file'; replacer.accept = 'image/png,image/jpeg,image/webp'; replacer.hidden = true;
    document.body.appendChild(replacer);
    replacer.addEventListener('change', function () {
        var f = replacer.files && replacer.files[0];
        replacer.value = '';
        if (f && replaceIndex >= 0) replaceAt(replaceIndex, f);
    });

    $('hmSlides').addEventListener('click', function (e) {
        if (e.target.closest('#hmAdd')) { $('hmHeroFile').click(); return; }
        var btn = e.target.closest('[data-act]');
        if (!btn) return;
        var i = Number(btn.closest('.hm-slide').getAttribute('data-i'));
        var act = btn.getAttribute('data-act');
        if (act === 'left' && i > 0) state.slides.splice(i - 1, 0, state.slides.splice(i, 1)[0]);
        else if (act === 'right' && i < state.slides.length - 1) state.slides.splice(i + 1, 0, state.slides.splice(i, 1)[0]);
        else if (act === 'remove') state.slides.splice(i, 1);
        else if (act === 'replace') { replaceIndex = i; replacer.click(); return; }
        renderAll();
    });
    $('hmSlides').addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'hmAdd') { e.preventDefault(); $('hmHeroFile').click(); }
    });
    $('hmSlides').addEventListener('input', function (e) {
        var i = e.target.getAttribute && e.target.getAttribute('data-alt');
        if (i === null || i === undefined) return;
        state.slides[Number(i)].alt = e.target.value;
        refreshBar();
    });
    ['dragenter', 'dragover'].forEach(function (ev) {
        $('hmSlides').addEventListener(ev, function (e) { if (e.target.closest('#hmAdd')) { e.preventDefault(); $('hmAdd').classList.add('is-over'); } });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
        $('hmSlides').addEventListener(ev, function (e) { var a = $('hmAdd'); if (a) a.classList.remove('is-over'); });
    });
    $('hmSlides').addEventListener('drop', function (e) {
        if (!e.target.closest('#hmAdd')) return;
        e.preventDefault();
        addFiles(e.dataTransfer && e.dataTransfer.files);
    });
    $('hmHeroFile').addEventListener('change', function () {
        var files = this.files;
        addFiles(files);
        this.value = '';
    });

    $('hmAnim').addEventListener('click', function (e) {
        var b = e.target.closest('[data-anim]');
        if (!b) return;
        state.animation = b.getAttribute('data-anim');
        renderSettings(); renderPreview(); refreshBar();
    });
    $('hmAnim').addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var btns = Array.prototype.slice.call($('hmAnim').children);
        var i = btns.findIndex(function (b) { return b.getAttribute('data-anim') === state.animation; });
        var next = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length];
        e.preventDefault();
        state.animation = next.getAttribute('data-anim');
        renderSettings(); renderPreview(); refreshBar();
        next.focus();
    });
    $('hmInterval').addEventListener('input', function () {
        state.interval = Number(this.value);
        // transisi harus lebih pendek dari lama tampil
        if (state.transition >= state.interval) state.transition = Math.max(0.3, state.interval - 0.5);
        renderSettings(); renderPreview(); refreshBar();
    });
    $('hmTrans').addEventListener('input', function () {
        state.transition = Math.min(Number(this.value) / 10, state.interval - 0.5);
        renderSettings(); renderPreview(); refreshBar();
    });
    $('hmPause').addEventListener('change', function () { state.pause = this.checked; refreshBar(); });

    $('hmProfPick').addEventListener('click', function () { $('hmProfFile').click(); });
    $('hmProfFile').addEventListener('change', function () {
        var f = this.files && this.files[0];
        this.value = '';
        if (f) replaceProfile(f);
    });
    $('hmProfReset').addEventListener('click', function () {
        state.profile = { file: '', alt: state.profile.alt, width: 0, height: 0, size: 0, note: '' };
        renderProfile(); refreshBar();
    });
    $('hmProfAlt').addEventListener('input', function () { state.profile.alt = this.value; refreshBar(); });

    $('hmSave').addEventListener('click', function () {
        if (busy) return;
        showError('');
        setBusy(true);
        var res = ELIPS.api.call('settings.home.save', payload());
        setBusy(false);
        if (!res || !res.ok) { showError((res && res.message) || 'Gagal menyimpan gambar beranda.'); return; }
        var notes = {};
        state.slides.forEach(function (s) { notes[s.file] = s.note; });
        var pn = state.profile.note;
        fromServer(res.data);
        state.slides.forEach(function (s) { s.note = notes[s.file] || ''; });
        state.profile.note = pn;
        renderAll();
        ELIPS.toast(res.message || 'Gambar beranda disimpan.');
    });
    $('hmCancel').addEventListener('click', function () { showError(''); load(); });
    window.addEventListener('beforeunload', function (e) {
        if (state && snapshot() !== saved) { e.preventDefault(); e.returnValue = ''; }
    });

    function load() {
        var res = ELIPS.api.call('settings.home.get', {});
        if (!res || !res.ok) { showError((res && res.message) || 'Gagal memuat pengaturan gambar beranda.'); return; }
        fromServer(res.data);
        renderAll();
    }
    load();
});