// Direktori: assets/js/pages/activate-karyawan.js
// ELIPS LMS - skrip halaman activate-karyawan.php
// Alur: isi nama lengkap + no telp + buat sandi -> akun aktif -> dashboard karyawan.
document.addEventListener('DOMContentLoaded', function () {
    var token = new URLSearchParams(window.location.search).get('token') || '';
    var $ = function (id) { return document.getElementById(id); };

    function showError(message) {
        $('actIntro').textContent = '';
        $('actBody').hidden = true;
        $('actError').hidden = false;
        $('actErrorText').textContent = message;
    }

    function setError(el, message) {
        el.textContent = message || '';
        el.hidden = !message;
    }

    if (!token) {
        showError('Link aktivasi tidak lengkap. Gunakan link persis seperti yang dikirim admin.');
        return;
    }

    var info = ELIPS.api.call('employee.activationInfo', { token: token });
    if (!info.ok) {
        showError(info.message || 'Link aktivasi tidak valid.');
        return;
    }

    var data = info.data || {};
    var pre = data.prefill || {};
    $('actIntro').textContent = 'Lengkapi data dan buat sandi untuk mengaktifkan akun Anda' + (data.divisionLabel ? ' (' + ELIPS.escapeHtml(data.divisionLabel) + ')' : '') + '.';
    $('actBody').hidden = false;

    if (pre.fullName) $('fullName').value = pre.fullName;
    if (pre.phone) $('phone').value = pre.phone;

    ELIPS.passwordRules.attach($('password'), $('pwRules'));
    ELIPS.passwordRules.bindToggles($('actForm'));

    $('actForm').addEventListener('submit', function (event) {
        event.preventDefault();
        var fullName = $('fullName').value.trim();
        var phone = $('phone').value.trim();
        var password = $('password').value;
        var confirm = $('passwordConfirm').value;

        if (!fullName) {
            setError($('actFormError'), 'Nama lengkap wajib diisi.');
            $('fullName').focus();
            return;
        }
        if (!phone) {
            setError($('actFormError'), 'No. telepon wajib diisi.');
            $('phone').focus();
            return;
        }
        if (!ELIPS.passwordRules.allValid(password)) {
            setError($('actFormError'), 'Sandi belum memenuhi semua aturan.');
            $('password').focus();
            return;
        }
        if (password !== confirm) {
            setError($('actFormError'), 'Konfirmasi sandi tidak sama.');
            $('passwordConfirm').focus();
            return;
        }

        setError($('actFormError'), '');
        $('actSubmit').disabled = true;

        var result = ELIPS.api.call('employee.activationComplete', {
            token: token,
            fullName: fullName,
            phone: phone,
            password: password,
            passwordConfirm: confirm
        });
        if (!result.ok) {
            $('actSubmit').disabled = false;
            setError($('actFormError'), result.message || 'Gagal mengaktifkan akun.');
            return;
        }

        ELIPS.toast('Akun aktif. Selamat datang!');
        var redirect = (result.data && result.data.redirect) ? result.data.redirect : 'employee/shared/dashboard.php';
        window.location.href = ELIPS.basePathPrefix() + redirect;
    });
});
