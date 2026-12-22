// Direktori: assets/js/pages/admin/analytics.js
// ELIPS LMS - skrip halaman admin/analytics.php
// Logika grafik dan filter ada di assets/js/dashboard-analytics.js.
document.addEventListener('DOMContentLoaded', function () {
    if (!ELIPS.requireRole('admin')) return;
    if (window.DashAnalytics) window.DashAnalytics.init();
});