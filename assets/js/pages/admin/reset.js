// Direktori: assets/js/pages/admin/reset.js
// ELIPS LMS - skrip halaman admin/reset.php (reset data)
// ---------- FUNGSI SEMENTARA: reset seluruh data (api/maintenance.php) ----------
var RESET_PHRASE = 'HAPUS SEMUA DATA';

// Buang sisa data demo lama di browser (localStorage "elips_*") agar tidak
// tampil kembali bila aplikasi sempat jatuh ke mode lokal.
function clearStaleLocalData() {
    try {
        Object.keys(localStorage).forEach(function (key) {
            if (key.indexOf('elips_') === 0 && key !== 'elips_session') {
                localStorage.removeItem(key);
            }
        });
    } catch (err) { /* abaikan */ }
}

function initResetData() {
    var modal = document.getElementById('resetDataModal');
    if (!modal) return;
    var phrase = document.getElementById('resetPhrase');
    var password = document.getElementById('resetPassword');
    var confirmBtn = document.getElementById('resetDataConfirm');
    var error = document.getElementById('resetDataError');

    function showError(message) {
        error.textContent = message || '';
        error.hidden = !message;
    }
    function refresh() {
        confirmBtn.disabled = phrase.value.trim() !== RESET_PHRASE || password.value === '';
    }
    function open() {
        phrase.value = '';
        password.value = '';
        document.getElementById('resetKeepSettings').checked = false;
        showError('');
        refresh();
        modal.hidden = false;
        password.focus();
    }
    function close() { modal.hidden = true; }

    document.getElementById('resetDataOpen').addEventListener('click', open);
    document.getElementById('resetDataCancel').addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
    phrase.addEventListener('input', refresh);
    password.addEventListener('input', refresh);

    confirmBtn.addEventListener('click', function () {
        showError('');
        confirmBtn.disabled = true;
        var result = ELIPS.api.call('system.resetData', {
            password: password.value,
            confirm: phrase.value.trim(),
            keepSettings: document.getElementById('resetKeepSettings').checked
        });
        if (!result.ok) {
            showError(result.message);
            refresh();
            return;
        }
        close();
        ELIPS.toast(result.message);
        clearStaleLocalData();
        setTimeout(function () { window.location.reload(); }, 1200);
    });
}

document.addEventListener('DOMContentLoaded', function () {
    ELIPS.requireRole('admin');
    initResetData();
});