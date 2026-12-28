// Direktori: assets/js/pages/verify-certificate.js
// ELIPS LMS - skrip halaman verify-certificate.php (publik, tanpa login).
// Target QR: verify-certificate.php?c=TOKEN. Data diambil dari server (aksi cert.verify).
document.addEventListener('DOMContentLoaded', function () {
    const verifyBtn = document.getElementById('verifyBtn');
    const verifyInput = document.getElementById('verifyInput');
    const verifyResult = document.getElementById('verifyResult');
    const verifyTranscriptPager = document.getElementById('verifyTranscriptPager');
    const base = (ELIPS.api && ELIPS.api.base) || 'api/index.php';
    const esc = ELIPS.escapeHtml;
    let currentCert = null;
    let transcriptPage = 1;

    function clearPager() {
        if (ELIPS.pagination) ELIPS.pagination.render(verifyTranscriptPager, { page: 1, pageSize: 20, total: 0, totalPages: 1 });
        else if (verifyTranscriptPager) verifyTranscriptPager.innerHTML = '';
    }

    function showInvalid(message) {
        clearPager();
        currentCert = null;
        verifyResult.className = 'verify-result show invalid';
        verifyResult.innerHTML = '<div class="verify-result-header"><i class="bi bi-x-circle-fill" style="font-size: 1.25rem;"></i>' +
            '<span>Sertifikat Tidak Valid</span></div><div class="verify-result-details"><div>' + esc(message) + '</div></div>';
    }

    function fmtDate(iso) {
        return iso ? ELIPS.formatDate(iso) : '-';
    }

    function showValid(c) {
        currentCert = c;
        transcriptPage = 1;
        renderCert();
    }

    function renderCert() {
        const c = currentCert;
        if (!c) return;
        const flat = [];
        (c.groups || []).forEach(function (g) {
            (g.items || []).forEach(function (it, i) {
                flat.push({
                    id: flat.length + 1, no: i + 1, group: g.title || '', title: it.title || '',
                    score: Math.round(it.score), letter: it.letter || '', jp: it.jp || ''
                });
            });
        });
        // Seluruh nilai sudah ada di respons cert.verify, jadi halaman dipotong di browser
        // (tidak memverifikasi ulang ke server setiap ganti halaman).
        const totalPages = Math.max(1, Math.ceil(flat.length / 20));
        transcriptPage = Math.min(Math.max(1, transcriptPage), totalPages);
        const visible = flat.slice((transcriptPage - 1) * 20, transcriptPage * 20);
        const paged = { pagination: { page: transcriptPage, pageSize: 20, total: flat.length, totalPages: totalPages } };
        if (ELIPS.pagination) ELIPS.pagination.render(verifyTranscriptPager, paged.pagination, function (next) {
            transcriptPage = next;
            renderCert();
        });
        let lastGroup = null;
        const rows = visible.map(function (it) {
            let head = '';
            if (it.group !== lastGroup) {
                lastGroup = it.group;
                head = '<tr><td colspan="4" style="padding-top:.75rem"><strong>' + esc(it.group) + '</strong></td></tr>';
            }
            return head + '<tr><td>' + esc(it.no) + '</td><td>' + esc(it.title) + '</td><td style="text-align:center">' + esc(it.score) +
                ' (' + esc(it.letter) + ')</td><td style="text-align:center">' + esc(it.jp) + '</td></tr>';
        }).join('');
        const expired = c.expired;
        verifyResult.className = 'verify-result show ' + (expired ? 'invalid' : 'valid');
        verifyResult.innerHTML = [
            '<div class="verify-result-header"><i class="bi bi-' + (expired ? 'exclamation-triangle-fill' : 'check-circle-fill') + '" style="font-size: 1.25rem;"></i>',
            '<span>' + (expired ? 'Sertifikat Asli - Masa Berlaku Berakhir' : 'Sertifikat Asli & Valid') + '</span></div>',
            '<div class="verify-result-details">',
            '<div><strong>Nomor Sertifikat:</strong> ' + esc(c.number) + '</div>',
            '<div><strong>Nama Peserta:</strong> ' + esc(c.name) + '</div>',
            '<div><strong>Kursus:</strong> ' + esc(c.course) + '</div>',
            '<div><strong>Predikat:</strong> ' + esc(c.predicateLabel) + ' (rata-rata ' + esc(Math.round(c.average)) + ', ' + esc(c.averageLetter) + ')</div>',
            '<div><strong>Durasi Pembelajaran:</strong> ' + esc(c.totalJp) + ' jam</div>',
            '<div><strong>Tanggal Terbit:</strong> ' + fmtDate(c.issuedAt) + '</div>',
            '<div><strong>Berlaku s/d:</strong> ' + esc(c.validText) + '</div>',
            '<table style="width:100%;margin-top:1rem;font-size:.875rem;border-collapse:collapse"><thead><tr><th style="text-align:left">No</th>' +
                '<th style="text-align:left">Materi</th><th>Nilai</th><th>JP</th></tr></thead><tbody>' + rows + '</tbody></table>',
            '</div>'
        ].join('');
    }

    function verify(params) {
        verifyResult.className = 'verify-result';
        clearPager();
        fetch(base, {
            method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'cert.verify', payload: params })
        }).then(function (r) { return r.json(); }).then(function (b) {
            if (!b.ok) { showInvalid(b.message || 'Sertifikat tidak ditemukan.'); return; }
            showValid(b.data.certificate);
        }).catch(function () { showInvalid('Tidak dapat menghubungi server.'); });
    }

    function fromInput() {
        const value = verifyInput.value.trim();
        if (!value) { ELIPS.toast('Masukkan nomor sertifikat terlebih dahulu'); return; }
        verify({ number: value });
    }

    verifyBtn.addEventListener('click', fromInput);
    verifyInput.addEventListener('keypress', function (e) { if (e.key === 'Enter') fromInput(); });

    const q = new URLSearchParams(window.location.search);
    if (q.get('c')) {
        verify({ token: q.get('c') });
    } else if (q.get('no')) {
        verifyInput.value = q.get('no');
        verify({ number: q.get('no') });
    }
});