// Direktori: assets/js/certificate-pickup.js
// certificate-pickup.js - modal scan QR/barcode + foto bukti ambil sertifikat
(function () {
    'use strict';
    var state = { stream: null, photo: '', cert: null, scanning: false, detector: null, scanTimer: null };
    var $ = function (id) { return document.getElementById(id); };
    function esc(v) { return (window.ELIPS && ELIPS.escapeHtml) ? ELIPS.escapeHtml(v == null ? '' : String(v)) : String(v == null ? '' : v).replace(/[&<>"']/g, function(m){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m];}); }
    function toast(msg) { if (window.ELIPS && ELIPS.toast) ELIPS.toast(msg); else alert(msg); }
    function base() { return typeof window.ELIPS_BASE === 'string' ? window.ELIPS_BASE : ''; }

    function ensureModal() {
        if ($('certPickupModal')) return;
        var wrap = document.createElement('div');
        wrap.innerHTML = '' +
        '<div id="certPickupModal" class="cp-backdrop" style="display:none" aria-hidden="true">' +
        ' <div class="cp-modal-card" role="dialog" aria-modal="true" aria-label="Ambil Sertifikat">' +
        '  <div class="cp-modal-header">' +
        '   <h3 class="cp-modal-title"><i class="bi bi-qr-code-scan"></i> Ambil Sertifikat</h3>' +
        '   <button type="button" class="cp-modal-close" id="certPickupClose" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>' +
        '  </div>' +
        '  <div class="cp-modal-body">' +
        '   <div class="cp-steps"><span class="cp-step is-active" data-step="1">1. Scan</span><span class="cp-step" data-step="2">2. Foto bukti</span><span class="cp-step" data-step="3">3. Konfirmasi</span></div>' +
        '   <div id="cpAlert" class="cp-alert" style="display:none"></div>' +
        '   <div id="cpStep1">' +
        '    <p class="cp-hint" style="margin-top:0">Scan QR/barcode sertifikat, atau masukkan nomor sertifikat secara manual.</p>' +
        '    <div class="cp-scan-grid">' +
        '     <div class="cp-camera"><video id="cpScanVideo" autoplay playsinline muted></video><div class="cp-camera-empty" id="cpScanEmpty"><i class="bi bi-qr-code-scan"></i><span>Arahkan kamera ke QR sertifikat</span></div></div>' +
        '     <div class="cp-side">' +
        '      <label class="form-label" for="cpCodeInput">Kode / Nomor Sertifikat</label>' +
        '      <input id="cpCodeInput" class="form-input" type="text" placeholder="EC / 000001 / ... atau URL QR">' +
        '      <div class="cp-actions"><button type="button" class="btn btn-outline" id="cpStartScan"><i class="bi bi-camera"></i> Mulai Scan</button><button type="button" class="btn btn-primary" id="cpLookup"><i class="bi bi-search"></i> Cari</button></div>' +
        '      <p class="cp-hint" id="cpScanHint">Scanner QR memakai kamera perangkat. Jika tidak didukung, gunakan input manual.</p>' +
        '     </div>' +
        '    </div>' +
        '   </div>' +
        '   <div id="cpStep2" style="display:none">' +
        '    <div id="cpCertCard" class="cp-cert-card"></div>' +
        '    <div class="cp-scan-grid" style="margin-top:1rem">' +
        '     <div class="cp-camera"><video id="cpPhotoVideo" autoplay playsinline muted></video><img id="cpPhotoPreview" alt="Foto bukti" style="display:none"/><div class="cp-camera-empty" id="cpPhotoEmpty"><i class="bi bi-camera"></i><span>Ambil foto bukti penyerahan</span></div></div>' +
        '     <div class="cp-side">' +
        '      <label class="form-label" for="cpNote">Catatan (opsional)</label>' +
        '      <textarea id="cpNote" class="form-input" rows="3" placeholder="Contoh: Diambil oleh peserta / orang tua"></textarea>' +
        '      <div class="cp-actions"><button type="button" class="btn btn-outline" id="cpStartPhoto"><i class="bi bi-camera"></i> Buka Kamera</button><button type="button" class="btn btn-outline" id="cpCapturePhoto"><i class="bi bi-circle-fill"></i> Ambil Foto</button><button type="button" class="btn btn-outline" id="cpRetakePhoto"><i class="bi bi-arrow-counterclockwise"></i> Ulangi</button></div>' +
        '      <p class="cp-hint">Foto bukti wajib sebelum konfirmasi.</p>' +
        '     </div>' +
        '    </div>' +
        '   </div>' +
        '   <div id="cpStep3" style="display:none">' +
        '    <div class="cp-success"><i class="bi bi-check-circle-fill"></i><h4>Pengambilan tercatat</h4><p id="cpSuccessMsg"></p></div>' +
        '   </div>' +
        '  </div>' +
        '  <div class="cp-modal-footer">' +
        '   <button type="button" class="btn btn-outline" id="cpBack">Kembali</button>' +
        '   <button type="button" class="btn btn-primary" id="cpConfirm"><i class="bi bi-check2-circle"></i> Konfirmasi Diambil</button>' +
        '   <button type="button" class="btn btn-primary" id="cpDone" style="display:none">Selesai</button>' +
        '  </div>' +
        ' </div>' +
        '</div>' +
        '<style id="certPickupStyles">' +
        '#certPickupModal.cp-backdrop{position:fixed;inset:0;z-index:2000;background:rgba(15,23,42,.48);padding:20px 16px;overflow-y:auto;display:none;align-items:center;justify-content:center;}' +
        '#certPickupModal .cp-modal-card{background:#fff;border-radius:18px;max-width:760px;width:min(760px,100%);margin:auto;box-shadow:0 24px 70px rgba(0,0,0,.2);position:relative;overflow:hidden;}' +
        '#certPickupModal .cp-modal-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;border-bottom:1px solid #ece7e2;}' +
        '#certPickupModal .cp-modal-title{margin:0;font-size:1.1rem;font-weight:700;color:#1f2937;display:flex;align-items:center;gap:.55rem;}' +
        '#certPickupModal .cp-modal-close{border:0;background:#f5f1ed;color:#6b7280;width:38px;height:38px;border-radius:10px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;}' +
        '#certPickupModal .cp-modal-close:hover{background:#efe8e1;color:#111827;}' +
        '#certPickupModal .cp-modal-body{padding:20px;}' +
        '#certPickupModal .cp-modal-footer{display:flex;justify-content:flex-end;gap:10px;padding:16px 20px;border-top:1px solid #ece7e2;background:#fcfaf8;flex-wrap:wrap;}' +
        '#certPickupModal .cp-steps{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;}' +
        '#certPickupModal .cp-step{padding:7px 12px;border-radius:999px;background:#f3eeea;color:#7a6a5d;font-size:.82rem;font-weight:600;}' +
        '#certPickupModal .cp-step.is-active{background:#fff1e8;color:#c75a1a;}' +
        '#certPickupModal .cp-alert{margin-bottom:12px;padding:10px 12px;border-radius:10px;background:#fff4f2;color:#b42318;border:1px solid #f7d7d2;font-size:.9rem;}' +
        '#certPickupModal .cp-hint{margin:.65rem 0 0;color:#6b7280;font-size:.84rem;line-height:1.5;}' +
        '#certPickupModal .cp-scan-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:16px;align-items:start;}' +
        '#certPickupModal .cp-camera{position:relative;min-height:280px;background:#111827;border-radius:14px;overflow:hidden;display:flex;align-items:center;justify-content:center;}' +
        '#certPickupModal .cp-camera video,#certPickupModal .cp-camera img{width:100%;height:100%;min-height:280px;object-fit:cover;display:none;}' +
        '#certPickupModal .cp-camera-empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#e5e7eb;text-align:center;padding:20px;}' +
        '#certPickupModal .cp-camera-empty i{font-size:2rem;color:#f3c7aa;}' +
        '#certPickupModal .cp-side{display:flex;flex-direction:column;gap:10px;}' +
        '#certPickupModal .cp-actions{display:flex;gap:8px;flex-wrap:wrap;}' +
        '#certPickupModal .cp-cert-card{padding:14px 16px;border:1px solid #ece7e2;border-radius:14px;background:#fcfaf8;}' +
        '#certPickupModal .cp-cert-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;}' +
        '#certPickupModal .cp-cert-name{font-weight:700;color:#1f2937;font-size:1rem;}' +
        '#certPickupModal .cp-cert-sub{color:#6b7280;font-size:.88rem;margin-top:4px;}' +
        '#certPickupModal .cp-cert-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:10px;font-size:.86rem;color:#4b5563;}' +
        '#certPickupModal .cp-cert-pickup{margin-top:10px;font-size:.86rem;color:#4b5563;}' +
        '#certPickupModal .cp-success{text-align:center;padding:28px 10px;}' +
        '#certPickupModal .cp-success i{font-size:3rem;color:#16a34a;}' +
        '#certPickupModal .cp-success h4{margin:10px 0 6px;font-size:1.2rem;color:#1f2937;}' +
        '#certPickupModal .cp-success p{margin:0;color:#6b7280;}' +
        '@media (max-width: 720px){#certPickupModal .cp-scan-grid{grid-template-columns:1fr;}#certPickupModal .cp-camera,#certPickupModal .cp-camera video,#certPickupModal .cp-camera img{min-height:220px;}#certPickupModal .cp-modal-header,#certPickupModal .cp-modal-body,#certPickupModal .cp-modal-footer{padding-left:16px;padding-right:16px;}}' +
        '</style>';
        document.body.appendChild(wrap.firstChild);
        var style = wrap.querySelector('style');
        if (style) document.head.appendChild(style);
        bindModal();
    }

    function setAlert(msg) { var el=$('cpAlert'); if(!el) return; el.textContent=msg||''; el.style.display=msg?'block':'none'; }
    function showStep(n) {
        $('cpStep1').style.display = n===1?'block':'none';
        $('cpStep2').style.display = n===2?'block':'none';
        $('cpStep3').style.display = n===3?'block':'none';
        Array.prototype.forEach.call(document.querySelectorAll('.cp-step'), function(el){ el.classList.toggle('is-active', Number(el.getAttribute('data-step'))===n); });
        $('cpBack').style.display = n===2?'inline-flex':'none';
        $('cpConfirm').style.display = n===2?'inline-flex':'none';
        $('cpDone').style.display = n===3?'inline-flex':'none';
    }

    function stopStream() {
        if (state.scanTimer) { clearInterval(state.scanTimer); state.scanTimer = null; }
        state.scanning = false;
        if (state.stream) { state.stream.getTracks().forEach(function(t){ try{t.stop();}catch(e){} }); state.stream = null; }
        ['cpScanVideo','cpPhotoVideo'].forEach(function(id){ var v=$(id); if(v){ v.srcObject=null; v.style.display='none'; } });
    }

    async function startCamera(videoId, emptyId, facingMode) {
        stopStream();
        var video=$(videoId), empty=$(emptyId);
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { setAlert('Kamera tidak tersedia di browser ini. Gunakan input manual / unggah.'); return null; }
        try {
            state.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facingMode || 'environment' }, audio: false });
            video.srcObject = state.stream;
            video.style.display='block';
            if(empty) empty.style.display='none';
            await video.play().catch(function(){});
            return video;
        } catch (e) {
            setAlert('Tidak bisa mengakses kamera: ' + (e && e.message ? e.message : 'izin ditolak'));
            return null;
        }
    }

    function normalizeCode(raw) {
        raw = String(raw||'').trim();
        if (!raw) return '';
        try {
            var u = new URL(raw);
            var c = u.searchParams.get('c');
            if (c) return c;
            var no = u.searchParams.get('no');
            if (no) return no;
        } catch(e) {}
        return raw;
    }

    async function startScan() {
        setAlert('');
        var video = await startCamera('cpScanVideo', 'cpScanEmpty', 'environment');
        if (!video) return;
        if ('BarcodeDetector' in window) {
            try { state.detector = new BarcodeDetector({ formats: ['qr_code','code_128','code_39','ean_13','ean_8'] }); }
            catch(e) { try { state.detector = new BarcodeDetector({ formats: ['qr_code'] }); } catch(e2) { state.detector = null; } }
        }
        if (!state.detector) {
            $('cpScanHint').textContent = 'Browser tidak mendukung scan otomatis. Gunakan input manual nomor/URL QR lalu klik Cari.';
            return;
        }
        state.scanning = true;
        $('cpScanHint').textContent = 'Scanner aktif. Arahkan QR ke kamera.';
        state.scanTimer = setInterval(async function(){
            if (!state.scanning || !state.stream) return;
            try {
                var barcodes = await state.detector.detect(video);
                if (barcodes && barcodes.length) {
                    var val = barcodes[0].rawValue || '';
                    if (val) {
                        state.scanning = false;
                        $('cpCodeInput').value = val;
                        stopStream();
                        lookupCode(val);
                    }
                }
            } catch(e) { /* ignore frame errors */ }
        }, 500);
    }

    function lookupCode(code) {
        setAlert('');
        code = normalizeCode(code || $('cpCodeInput').value);
        if (!code) { setAlert('Masukkan atau scan kode sertifikat terlebih dahulu.'); return; }
        var res = ELIPS.api.call('cert.pickup.lookup', { code: code });
        if (!res || !res.ok) { setAlert((res && res.message) || 'Sertifikat tidak ditemukan.'); return; }
        state.cert = res.data && res.data.certificate ? res.data.certificate : null;
        if (!state.cert) { setAlert('Data sertifikat tidak ditemukan.'); return; }
        renderCertCard(state.cert);
        if (!state.cert.isIssued) {
            setAlert('Sertifikat ini belum diterbitkan, sehingga belum bisa dicatat pengambilannya.');
            return;
        }
        if (state.cert.isPickedUp) {
            setAlert('Sertifikat ini sudah tercatat diambil.');
        }
        stopStream();
        state.photo = '';
        $('cpPhotoPreview').style.display='none';
        $('cpPhotoPreview').src='';
        $('cpPhotoEmpty').style.display='flex';
        $('cpNote').value = '';
        showStep(2);
    }

    function renderCertCard(c) {
        var pickup = c.pickup || null;
        var badge = !c.isIssued ? '<span class="badge badge-warning">Belum terbit</span>' : (c.isPickedUp ? '<span class="badge badge-success">Sudah diambil</span>' : '<span class="badge badge-primary">Terbit / Belum diambil</span>');
        var html = '<div class="cp-cert-top"><div><div class="cp-cert-name">'+esc(c.name||'-')+'</div><div class="cp-cert-sub">'+esc(c.course||'-')+(c.className?' · '+esc(c.className):'')+'</div></div>'+badge+'</div>' +
            '<div class="cp-cert-meta"><span><b>Nomor:</b> '+esc(c.number||'-')+'</span><span><b>Terbit:</b> '+esc((window.ELIPS&&ELIPS.formatDate?ELIPS.formatDate(c.issuedAt):c.issuedAt)||'-')+'</span></div>';
        if (pickup) {
            html += '<div class="cp-cert-pickup"><b>Diambil:</b> '+esc((window.ELIPS&&ELIPS.formatDateTime?ELIPS.formatDateTime(pickup.pickedUpAt):pickup.pickedUpAt)||'-')+' oleh '+esc(pickup.pickedUpBy||'-')+(pickup.note?' — '+esc(pickup.note):'')+'</div>';
            if (pickup.hasPhoto && c.id) {
                html += '<div style="margin-top:.5rem"><img src="'+base()+'/api/index.php?action=certificate.pickup_photo&id='+encodeURIComponent(c.id)+'" alt="Bukti ambil" style="max-width:180px;border-radius:8px;border:1px solid #e5e7eb"></div>';
            }
        }
        $('cpCertCard').innerHTML = html;
    }

    async function startPhoto() {
        setAlert('');
        var v = await startCamera('cpPhotoVideo', 'cpPhotoEmpty', 'environment');
        if (v) { $('cpPhotoPreview').style.display='none'; }
    }

    function capturePhoto() {
        var video = $('cpPhotoVideo');
        if (!state.stream || !video || !video.videoWidth) { setAlert('Buka kamera terlebih dahulu.'); return; }
        var canvas = document.createElement('canvas');
        var max = 1280;
        var w = video.videoWidth, h = video.videoHeight;
        var scale = Math.min(1, max / Math.max(w,h));
        canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
        var ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        state.photo = canvas.toDataURL('image/jpeg', 0.82);
        $('cpPhotoPreview').src = state.photo;
        $('cpPhotoPreview').style.display = 'block';
        video.style.display = 'none';
        stopStream();
        setAlert('');
    }

    function retakePhoto() {
        state.photo = '';
        $('cpPhotoPreview').style.display='none';
        $('cpPhotoPreview').src='';
        $('cpPhotoEmpty').style.display='flex';
        startPhoto();
    }

    function confirmPickup() {
        setAlert('');
        if (!state.cert || !state.cert.id) { setAlert('Data sertifikat belum dipilih.'); return; }
        if (!state.cert.isIssued) { setAlert('Sertifikat belum diterbitkan.'); return; }
        if (state.cert.isPickedUp) { setAlert('Sertifikat ini sudah tercatat diambil.'); return; }
        if (!state.photo) { setAlert('Foto bukti wajib diambil sebelum konfirmasi.'); return; }
        var note = $('cpNote').value || '';
        var btn = $('cpConfirm');
        btn.disabled = true; btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Menyimpan...';
        var res = ELIPS.api.call('cert.pickup.confirm', { id: state.cert.id, note: note, photo: state.photo });
        btn.disabled = false; btn.innerHTML = '<i class="bi bi-check2-circle"></i> Konfirmasi Diambil';
        if (!res || !res.ok) { setAlert((res && res.message) || 'Gagal menyimpan pengambilan.'); return; }
        var cert = res.data && res.data.certificate ? res.data.certificate : state.cert;
        state.cert = cert;
        $('cpSuccessMsg').textContent = (res.message || 'Tercatat.') + ' ' + (cert.name ? '(' + cert.name + ')' : '');
        showStep(3);
        toast(res.message || 'Pengambilan sertifikat dicatat.');
        document.dispatchEvent(new CustomEvent('elips:cert-pickup-done', { detail: { certificate: cert } }));
    }

    function resetModal() {
        stopStream();
        state.photo=''; state.cert=null;
        setAlert('');
        $('cpCodeInput').value='';
        $('cpNote').value='';
        $('cpPhotoPreview').style.display='none'; $('cpPhotoPreview').src='';
        $('cpPhotoEmpty').style.display='flex';
        $('cpScanEmpty').style.display='flex';
        showStep(1);
    }

    function openModal() {
        ensureModal();
        resetModal();
        var m=$('certPickupModal');
        m.style.display='flex';
        m.setAttribute('aria-hidden','false');
        document.body.style.overflow='hidden';
        startScan();
    }

    function closeModal() {
        stopStream();
        var m=$('certPickupModal');
        if(m){ m.style.display='none'; m.setAttribute('aria-hidden','true'); }
        document.body.style.overflow='';
    }

    function bindModal() {
        $('certPickupClose').addEventListener('click', closeModal);
        $('cpDone').addEventListener('click', closeModal);
        $('certPickupModal').addEventListener('click', function(e){ if(e.target === $('certPickupModal')) closeModal(); });
        document.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ var m=$('certPickupModal'); if(m && m.style.display !== 'none') closeModal(); } });
        $('cpStartScan').addEventListener('click', startScan);
        $('cpLookup').addEventListener('click', function(){ lookupCode($('cpCodeInput').value); });
        $('cpCodeInput').addEventListener('keydown', function(e){ if(e.key==='Enter'){ e.preventDefault(); lookupCode($('cpCodeInput').value); } });
        $('cpStartPhoto').addEventListener('click', startPhoto);
        $('cpCapturePhoto').addEventListener('click', capturePhoto);
        $('cpRetakePhoto').addEventListener('click', retakePhoto);
        $('cpConfirm').addEventListener('click', confirmPickup);
        $('cpBack').addEventListener('click', function(){ stopStream(); showStep(1); startScan(); });
    }

    function bindButtons() {
        Array.prototype.forEach.call(document.querySelectorAll('[data-cert-pickup-open]'), function(btn){
            if (btn.__certPickupBound) return;
            btn.__certPickupBound = true;
            btn.addEventListener('click', function(e){ e.preventDefault(); openModal(); });
        });
    }

    window.ELIPS_CERT_PICKUP = { open: openModal, close: closeModal };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindButtons); else bindButtons();
    document.addEventListener('DOMContentLoaded', bindButtons);
})();