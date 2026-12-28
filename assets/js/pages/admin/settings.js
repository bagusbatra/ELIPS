// Direktori: assets/js/pages/admin/settings.js
// ELIPS LMS - skrip halaman admin/settings.php (Pengaturan: Umum + Manajemen Cabang dengan peta)
// Aksi: settings.general.get/save, settings.logo, settings.branches, branch.create/update/status/delete.
// Peta: Leaflet + OpenStreetMap dimuat dari CDN saat dibutuhkan; bila gagal, koordinat tetap bisa diisi manual.
document.addEventListener('DOMContentLoaded', function () {
    if (!ELIPS.requireRole('admin')) return;
    var user = ELIPS.getSessionUser();
    if (!user) return;

    var $ = function (id) { return document.getElementById(id); };
    var esc = function (v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); };
    var base = (typeof window.ELIPS_BASE === 'string' ? window.ELIPS_BASE : '');

    function call(action, payload, quiet) {
        var res = ELIPS.api.call(action, payload || {});
        if (!res || !res.ok) {
            if (!quiet) ELIPS.toast((res && res.message) || 'Gagal memproses permintaan.', 'error');
            return res || { ok: false, message: 'Gagal memproses permintaan.' };
        }
        return res;
    }
    function fmtDateTime(iso) {
        if (!iso) return '';
        var d = new Date(String(iso).replace(' ', 'T'));
        if (isNaN(d.getTime())) return '';
        return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    // =============== UMUM ===============
    var saved = null;      // data tersimpan terakhir dari server
    var logoUrl = '';      // logo yang sedang berlaku (sudah tersimpan)

    function logoHtml(url, size) {
        if (!url) return '<i class="bi bi-mortarboard-fill"></i>';
        return '<img src="' + esc(base + '/' + url.replace(/^\/+/, '')) + '" alt="" style="height:' + size + 'px;width:auto;max-width:170px;object-fit:contain;display:block">';
    }
    function paintLogo() {
        $('stLogoBox').innerHTML = logoHtml(logoUrl, 56);
        $('stPrevLogo').innerHTML = logoHtml(logoUrl, 22);
        $('stLogoRemove').hidden = !logoUrl;
    }
    function counters() {
        $('stDescN').textContent = $('stDesc').value.length + '/160';
        $('stTagN').textContent = $('stTag').value.length + '/200';
    }
    function preview() {
        $('stPrevName').textContent = $('stName').value.trim() || 'Nama aplikasi';
        $('stPrevTag').textContent = $('stTag').value.trim();
        $('stPrevEmail').textContent = $('stEmail').value.trim() || '-';
        counters();
    }
    function fillForm(g) {
        $('stName').value = g.name || '';
        $('stEmail').value = g.email || '';
        $('stDesc').value = g.description || '';
        $('stTag').value = g.tagline || '';
        logoUrl = g.logoUrl || '';
        $('stSavedAt').textContent = g.updatedAt ? 'Disimpan ' + fmtDateTime(g.updatedAt) + (g.updatedBy ? ' oleh ' + g.updatedBy : '') : 'Belum pernah diubah';
        paintLogo();
        preview();
    }
    function showGenError(msg) { $('stError').textContent = msg || ''; $('stError').hidden = !msg; }

    function loadGeneral() {
        var res = call('settings.general.get', {}, true);
        if (res.ok) { saved = res.data; fillForm(saved); }
        else showGenError(res.message);
    }
    ['stName', 'stEmail', 'stDesc', 'stTag'].forEach(function (id) { $(id).addEventListener('input', preview); });

    $('stForm').addEventListener('submit', function (e) {
        e.preventDefault();
        showGenError('');
        var btn = $('stSave');
        btn.disabled = true;
        var res = call('settings.general.save', {
            name: $('stName').value.trim(),
            description: $('stDesc').value.trim(),
            tagline: $('stTag').value.trim(),
            email: $('stEmail').value.trim()
        }, true);
        btn.disabled = false;
        if (!res.ok) { showGenError(res.message); return; }
        saved = res.data;
        fillForm(saved);
        ELIPS.toast(res.message || 'Pengaturan umum disimpan.');
    });
    $('stCancel').addEventListener('click', function () { if (saved) { fillForm(saved); showGenError(''); } });

    $('stLogoPick').addEventListener('click', function () { $('stLogoFile').click(); });
    $('stLogoFile').addEventListener('change', function () {
        var f = this.files && this.files[0];
        this.value = '';
        if (!f) return;
        ELIPS.compressImage(f, { maxBytes: 1024 * 1024, maxDimension: 800 }).then(function (img) {
            var res = call('settings.logo', { dataUrl: img.dataUrl }, true);
            if (!res.ok) { showGenError(res.message); return; }
            showGenError('');
            logoUrl = res.data.logoUrl || '';
            if (saved) saved.logoUrl = logoUrl;
            paintLogo();
            ELIPS.toast(img.compressed
                ? 'Logo dikompres otomatis (' + ELIPS.formatSize(img.originalSize) + ' menjadi ' + ELIPS.formatSize(img.size) + ') dan diperbarui.'
                : (res.message || 'Logo diperbarui.'));
        }).catch(function (err) { showGenError(err.message); });
    });
    $('stLogoRemove').addEventListener('click', function () {
        var res = call('settings.logo', { remove: true }, true);
        if (!res.ok) { showGenError(res.message); return; }
        showGenError('');
        logoUrl = '';
        if (saved) saved.logoUrl = '';
        paintLogo();
        ELIPS.toast(res.message || 'Logo dihapus.');
    });

    // =============== PETA ===============
    var leafletState = 'idle'; // idle | loading | ready | failed
    var leafletWaiters = [];
    function withLeaflet(cb) {
        if (window.L && window.L.map) { cb(true); return; }
        leafletWaiters.push(cb);
        if (leafletState === 'loading') return;
        if (leafletState === 'failed') { flush(false); return; }
        leafletState = 'loading';
        var css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
        document.head.appendChild(css);
        var js = document.createElement('script');
        js.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
        js.onload = function () { leafletState = 'ready'; flush(true); };
        js.onerror = function () { leafletState = 'failed'; flush(false); };
        document.head.appendChild(js);
        function flush(ok) { var w = leafletWaiters.slice(); leafletWaiters = []; w.forEach(function (f) { f(ok); }); }
    }
    var DEFAULT_CENTER = [-2.5, 118]; // Indonesia
    function pin(active) {
        return L.divIcon({ className: 'st-pin' + (active ? ' is-active' : ''), html: '<i></i>', iconSize: [30, 38], iconAnchor: [15, 36] });
    }
    function tiles(map) {
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
    }

    // ---- peta ringkasan ----
    var branches = [];
    var allBranches = [];
    var branchPage = 1;
    var branchPagination = { page: 1, pageSize: 20, total: 0, totalPages: 1 };
    var selectedId = 0;
    var viewMap = null, viewMarkers = {};

    function hasGeo(b) { return b.latitude !== null && b.longitude !== null && b.latitude !== undefined; }

    function paintViewMap() {
        var host = $('stMap');
        if (!allBranches.some(hasGeo)) {
            if (viewMap) { viewMap.remove(); viewMap = null; viewMarkers = {}; }
            host.classList.add('is-empty');
            host.innerHTML = '<div class="st-map-empty"><i class="bi bi-geo-alt"></i><span>Belum ada cabang dengan titik lokasi.</span></div>';
            return;
        }
        host.classList.remove('is-empty');
        withLeaflet(function (ok) {
            if (!ok) {
                host.classList.add('is-empty');
                host.innerHTML = '<div class="st-map-empty"><i class="bi bi-wifi-off"></i><span>Peta tidak dapat dimuat. Koordinat tetap tampil di bawah.</span></div>';
                return;
            }
            if (!viewMap || !host.querySelector('.leaflet-container')) {
                host.innerHTML = '';
                viewMap = L.map(host, { scrollWheelZoom: false, zoomControl: true }).setView(DEFAULT_CENTER, 4);
                tiles(viewMap);
                viewMarkers = {};
            }
            Object.keys(viewMarkers).forEach(function (k) { viewMap.removeLayer(viewMarkers[k]); });
            viewMarkers = {};
            var pts = [];
            allBranches.filter(hasGeo).forEach(function (b) {
                var m = L.marker([b.latitude, b.longitude], { icon: pin(b.id === selectedId), title: b.name }).addTo(viewMap);
                m.on('click', function () { select(b.id); });
                viewMarkers[b.id] = m;
                pts.push([b.latitude, b.longitude]);
            });
            setTimeout(function () {
                viewMap.invalidateSize();
                var sel = allBranches.filter(function (b) { return b.id === selectedId && hasGeo(b); })[0];
                if (sel) viewMap.setView([sel.latitude, sel.longitude], 15);
                else if (pts.length === 1) viewMap.setView(pts[0], 14);
                else viewMap.fitBounds(pts, { padding: [30, 30], maxZoom: 14 });
            }, 30);
        });
    }

    function paintInfo() {
        var b = allBranches.filter(function (x) { return x.id === selectedId; })[0];
        var box = $('stMapInfo');
        if (!b) { box.innerHTML = '<p class="st-hint">Pilih cabang pada tabel untuk melihat lokasinya.</p>'; return; }
        box.innerHTML =
            '<h3>' + esc(b.name) + '</h3>' +
            '<p>' + esc(b.fullAddress || 'Alamat belum diisi') + '</p>' +
            '<dl>' +
            '<dt>Koordinat</dt><dd>' + (hasGeo(b) ? esc(b.latitude.toFixed(6) + ', ' + b.longitude.toFixed(6)) : 'Belum ditandai') + '</dd>' +
            '<dt>Penanggung jawab</dt><dd>' + esc(b.manager || '-') + '</dd>' +
            '<dt>Telepon</dt><dd>' + esc(b.phone || '-') + '</dd>' +
            '<dt>Staf bulan ini</dt><dd>' + b.staffCount + '</dd>' +
            '</dl>' +
            (hasGeo(b) ? '<a class="st-osm" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=' + b.latitude + '&mlon=' + b.longitude + '#map=16/' + b.latitude + '/' + b.longitude + '">Buka di OpenStreetMap <i class="bi bi-box-arrow-up-right"></i></a>' : '');
    }

    function select(id) {
        selectedId = id;
        renderBranches();
        paintInfo();
        Object.keys(viewMarkers).forEach(function (k) { viewMarkers[k].setIcon(pin(Number(k) === id)); });
        var b = allBranches.filter(function (x) { return x.id === id; })[0];
        if (b && hasGeo(b) && viewMap) viewMap.setView([b.latitude, b.longitude], 15);
    }

    // ---- tabel cabang ----
    function renderBranches() {
        var body = $('stBrBody');
        if (!branches.length) {
            body.innerHTML = '<tr><td colspan="5" class="st-empty">Belum ada cabang. Tambahkan cabang pertama.</td></tr>';
            return;
        }
        body.innerHTML = branches.map(function (b) {
            var active = b.status === 'active';
            return '<tr class="st-row' + (b.id === selectedId ? ' is-selected' : '') + '" data-id="' + b.id + '">' +
                '<td><div class="st-name">' + esc(b.name) + '</div><small>' + esc(b.code) + (b.manager ? ' · ' + esc(b.manager) : '') + '</small></td>' +
                '<td class="st-addr"><div>' + esc(b.address || '-') + '</div><small>' + esc([b.subdistrict, b.city, b.province, b.postalCode].filter(Boolean).join(', ')) +
                (hasGeo(b) ? '' : ' <span class="ar-chip is-mute">Tanpa titik</span>') + '</small></td>' +
                '<td class="lm-r">' + b.classCount + '</td>' +
                '<td><span class="ar-chip ' + (active ? 'is-ok' : 'is-mute') + '">' + (active ? 'Aktif' : 'Nonaktif') + '</span></td>' +
                '<td class="st-act">' +
                '<button type="button" class="btn btn-ghost" data-act="edit" title="Ubah cabang" aria-label="Ubah ' + esc(b.name) + '"><i class="bi bi-pencil"></i></button>' +
                '<button type="button" class="btn btn-ghost" data-act="status" title="' + (active ? 'Nonaktifkan' : 'Aktifkan') + '" aria-label="' + (active ? 'Nonaktifkan' : 'Aktifkan') + ' ' + esc(b.name) + '"><i class="bi ' + (active ? 'bi-toggle-on' : 'bi-toggle-off') + '"></i></button>' +
                '<button type="button" class="btn btn-ghost lm-danger" data-act="del" title="Hapus cabang" aria-label="Hapus ' + esc(b.name) + '"><i class="bi bi-trash"></i></button>' +
                '</td></tr>';
        }).join('');
        if (ELIPS.pagination && $('stBrPager')) {
            ELIPS.pagination.render('stBrPager', {
                page: branchPagination.page,
                pageSize: branchPagination.pageSize,
                total: branchPagination.total
            }, function (next) {
                branchPage = next;
                loadBranches(true);
            });
        }
    }

    function loadBranches(keepSelection) {
        var res = call('settings.branches', { page: branchPage, pageSize: 20 }, true);
        if (!res.ok) {
            $('stBrBody').innerHTML = '<tr><td colspan="5" class="st-empty">' + esc(res.message) + '</td></tr>';
            return;
        }
        branches = res.data.branches || [];
        allBranches = res.data.allBranches || branches;
        branchPagination = res.data.pagination || { page: branchPage, pageSize: 20, total: branches.length, totalPages: 1 };
        branchPage = branchPagination.page || branchPage;
        if (!keepSelection || !allBranches.some(function (b) { return b.id === selectedId; })) {
            var first = allBranches.filter(hasGeo)[0] || allBranches[0];
            selectedId = first ? first.id : 0;
        }
        renderBranches();
        paintInfo();
        paintViewMap();
    }

    $('stBrBody').addEventListener('click', function (e) {
        var tr = e.target.closest('tr[data-id]');
        if (!tr) return;
        var id = Number(tr.getAttribute('data-id'));
        var btn = e.target.closest('button[data-act]');
        if (!btn) { select(id); return; }
        var b = branches.filter(function (x) { return x.id === id; })[0];
        if (!b) return;
        var act = btn.getAttribute('data-act');
        if (act === 'edit') { openModal(b); return; }
        if (act === 'status') {
            var res = call('branch.status', { id: id, status: b.status === 'active' ? 'inactive' : 'active' });
            if (res.ok) { ELIPS.toast(res.message); loadBranches(true); }
        } else if (act === 'del') {
            if (!window.confirm('Hapus cabang "' + b.name + '"? Cabang yang masih dipakai kelas tidak dapat dihapus.')) return;
            var r2 = call('branch.delete', { id: id });
            if (r2.ok) { ELIPS.toast(r2.message); loadBranches(false); }
        }
    });

    // ---- modal tambah/ubah ----
    var editId = 0, editMap = null, editMarker = null, modalOpener = null;
    var F = { name: 'stBrName', code: 'stBrCode', manager: 'stBrManager', phone: 'stBrPhone', address: 'stBrAddress', subdistrict: 'stBrSub', city: 'stBrCity', province: 'stBrProv', postalCode: 'stBrPost', status: 'stBrStatus', notes: 'stBrNotes' };

    function setPoint(lat, lng, fly) {
        $('stLat').value = (lat === null || lat === '' ? '' : Number(lat).toFixed(6));
        $('stLng').value = (lng === null || lng === '' ? '' : Number(lng).toFixed(6));
        if (!editMap) return;
        if (lat === null || lat === '') {
            if (editMarker) { editMap.removeLayer(editMarker); editMarker = null; }
            return;
        }
        var ll = [Number(lat), Number(lng)];
        if (!editMarker) {
            editMarker = L.marker(ll, { draggable: true, icon: pin(true) }).addTo(editMap);
            editMarker.on('dragend', function () { var p = editMarker.getLatLng(); setPoint(p.lat, p.lng, false); });
        } else editMarker.setLatLng(ll);
        if (fly) editMap.setView(ll, Math.max(editMap.getZoom(), 15));
    }
    function typedPoint() {
        var la = parseFloat(String($('stLat').value).replace(',', '.')), lo = parseFloat(String($('stLng').value).replace(',', '.'));
        return (isNaN(la) || isNaN(lo)) ? null : [la, lo];
    }
    function readGeoFields() {
        var p = typedPoint();
        if (p && editMap) setPoint(p[0], p[1], true);
    }
    $('stLat').addEventListener('change', readGeoFields);
    $('stLng').addEventListener('change', readGeoFields);
    $('stGeoClear').addEventListener('click', function () { setPoint(null, null, false); });

    function openModal(b) {
        editId = b ? b.id : 0;
        modalOpener = document.activeElement;
        $('stBrModalTitle').textContent = b ? 'Ubah cabang' : 'Tambah cabang';
        Object.keys(F).forEach(function (k) { $(F[k]).value = b ? (b[k] === null || b[k] === undefined ? '' : b[k]) : (k === 'status' ? 'active' : ''); });
        $('stBrError').hidden = true;
        $('stGeoQ').value = '';
        $('stLat').value = b && hasGeo(b) ? b.latitude.toFixed(6) : '';
        $('stLng').value = b && hasGeo(b) ? b.longitude.toFixed(6) : '';
        $('stBrModal').hidden = false;
        $('stBrName').focus();
        var host = $('stMapEdit');
        withLeaflet(function (ok) {
            if (!ok) {
                host.classList.add('is-empty');
                host.innerHTML = '<div class="st-map-empty"><i class="bi bi-wifi-off"></i><span>Peta tidak dapat dimuat. Isi lintang dan bujur secara manual.</span></div>';
                return;
            }
            host.classList.remove('is-empty');
            if (editMap) { editMap.remove(); editMap = null; editMarker = null; }
            host.innerHTML = '';
            editMap = L.map(host, { scrollWheelZoom: true }).setView(DEFAULT_CENTER, 4);
            tiles(editMap);
            editMap.on('click', function (ev) { setPoint(ev.latlng.lat, ev.latlng.lng, false); });
            var p = typedPoint();
            if (p) { setPoint(p[0], p[1], false); editMap.setView(p, 16); }
            setTimeout(function () { editMap.invalidateSize(); }, 60);
        });
    }
    function closeModal() {
        $('stBrModal').hidden = true;
        if (editMap) { editMap.remove(); editMap = null; editMarker = null; }
        if (modalOpener && modalOpener.focus) modalOpener.focus();
    }
    $('stBrAdd').addEventListener('click', function () { openModal(null); });
    $('stBrClose').addEventListener('click', closeModal);
    $('stBrCancel').addEventListener('click', closeModal);
    $('stBrModal').addEventListener('click', function (e) { if (e.target === $('stBrModal')) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('stBrModal').hidden) closeModal(); });

    // pencarian alamat (Nominatim / OpenStreetMap)
    function geoSearch() {
        var q = $('stGeoQ').value.trim();
        if (!q) {
            q = [$('stBrAddress').value, $('stBrSub').value, $('stBrCity').value, $('stBrProv').value, $('stBrPost').value].map(function (s) { return s.trim(); }).filter(Boolean).join(', ');
        }
        if (!q) { $('stGeoHint').textContent = 'Ketik alamat atau tempat yang dicari.'; return; }
        $('stGeoHint').textContent = 'Mencari lokasi…';
        fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q=' + encodeURIComponent(q), { headers: { 'Accept': 'application/json' } })
            .then(function (r) { return r.json(); })
            .then(function (list) {
                if (!list || !list.length) { $('stGeoHint').textContent = 'Lokasi tidak ditemukan. Klik langsung pada peta untuk menandai.'; return; }
                setPoint(parseFloat(list[0].lat), parseFloat(list[0].lon), true);
                $('stGeoHint').textContent = 'Ditemukan: ' + list[0].display_name + '. Seret pin bila perlu disesuaikan.';
            })
            .catch(function () { $('stGeoHint').textContent = 'Pencarian tidak dapat dijalankan. Klik peta atau isi koordinat manual.'; });
    }
    $('stGeoGo').addEventListener('click', geoSearch);
    $('stGeoQ').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); geoSearch(); } });

    $('stBrSave').addEventListener('click', function () {
        var data = {};
        Object.keys(F).forEach(function (k) { data[k] = $(F[k]).value.trim(); });
        var err = $('stBrError');
        if (!data.name) { err.textContent = 'Nama cabang wajib diisi.'; err.hidden = false; return; }
        var p = typedPoint();
        if (($('stLat').value.trim() || $('stLng').value.trim()) && !p) { err.textContent = 'Lintang dan bujur harus berupa angka.'; err.hidden = false; return; }
        data.latitude = p ? p[0] : null;
        data.longitude = p ? p[1] : null;
        err.hidden = true;
        $('stBrSave').disabled = true;
        var res = editId ? call('branch.update', { id: editId, data: data }, true) : call('branch.create', data, true);
        $('stBrSave').disabled = false;
        if (!res.ok) { err.textContent = res.message; err.hidden = false; return; }
        var newId = (res.data && res.data.id) ? Number(res.data.id) : editId;
        closeModal();
        ELIPS.toast(res.message || 'Cabang disimpan.');
        selectedId = newId || selectedId;
        loadBranches(true);
    });

    loadGeneral();
    loadBranches(false);
});