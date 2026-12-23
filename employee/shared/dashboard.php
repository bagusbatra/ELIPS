<?php
// Direktori: employee/shared/dashboard.php
// Tampilannya sama dengan admin/dashboard.php (partials/dashboard/admin-main.php);
// bagian yang muncul mengikuti Hak Akses divisi karyawan.
require_once __DIR__ . '/../../includes/bootstrap.php';
elips_guard(['roles' => ['karyawan']]);
$u = elips_current_user() ?? [];
$can = static function (string $feature, string $action = 'view') use ($u): bool {
    return elips_can($u, $feature, $action);
};
$dsTitle = 'Dashboard Karyawan';
$dsCert = $can('certificates', 'update');
$dsCalendar = $can('schedule');
$dsShow = [
    'students' => $can('users_peserta'),
    'schedule' => $can('schedule'),
    'certificates' => $can('certificates') || $can('payments'),
];
$dsMarketing = elips_can_view_any($u, ['marketing_campaigns', 'marketing_tasks', 'marketing_clients', 'marketing_reports']);
// Data marketing hanya diminta bila daftar lead memang boleh dilihat.
$scripts = ['@crud', 'ui', 'attendance', 'certificate-pickup', 'pages/admin/dashboard-shortcuts'];
if ($dsMarketing) {
    $scripts = array_merge($scripts, ['crud-marketing', 'pages/employee/shared/dashboard']);
}
$page = [
    'page_script' => 'admin/dashboard',
    'roles' => ['karyawan'],
    'title' => 'Dashboard Karyawan - ELIPS LMS',
    'area' => 'employee',
    'scripts' => $scripts,
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'css' => ['dashboard-glass', 'dashboard-shortcuts'],
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
partial('dashboard/admin-main', compact('dsTitle', 'dsCert', 'dsCalendar', 'dsMarketing', 'dsShow'));
end_layout();