<?php
// Direktori: api/snapshot_scope.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - batas data snapshot per pengguna
//
// Snapshot dikirim ke browser, jadi apa pun yang ada di dalamnya bisa
// dibaca pengguna lewat tab Network walau tidak ditampilkan. Berkas ini
// menyaringnya di server:
//   admin       : semua
//   karyawan    : disaring lagi sesuai Hak Akses (lanjutan access_rules.php)
//   instruktur  : peserta dan nilai dari kursus/kelas yang diampunya
//   peserta     : data miliknya sendiri + katalog
//   tanpa login : katalog publik saja
// Koleksi baru yang berisi data orang WAJIB ditambahkan di sini.
// ============================================================

/** Koleksi yang barisnya milik seorang peserta (studentId / enrollmentId). */
const ELIPS_STUDENT_ROWS = [
    'attendances', 'attendanceCorrections', 'grades', 'gradeComponentScores', 'gradeCorrections',
    'completedLessons', 'classLessonProgress', 'classMaterialProgress',
    'submissions', 'examParticipants', 'examResults',
];

/** Saring baris yang $keep-nya true, indeks dirapikan agar tetap array JSON. */
function elips_scope_rows(array $rows, callable $keep): array
{
    return array_values(array_filter($rows, $keep));
}

/** @return array<int,true> */
function elips_scope_set(array $values): array
{
    $set = [];
    foreach ($values as $v) {
        if ($v !== null) $set[(int) $v] = true;
    }
    return $set;
}

/** Akun orang lain hanya dibawa nama dan perannya (tanpa email/telepon). */
function elips_scope_name_only(array $u): array
{
    return array_merge($u, ['email' => '', 'phone' => '', 'division' => '', 'createdAt' => null, 'updatedAt' => null]);
}

/** Baris milik peserta: cocokkan enrollmentId, atau studentId bila tanpa enrollment. */
function elips_scope_owned(array $row, array $enrollmentIds, array $studentIds): bool
{
    if (!empty($row['enrollmentId'])) return isset($enrollmentIds[(int) $row['enrollmentId']]);
    return isset($studentIds[(int) ($row['studentId'] ?? 0)]);
}

function elips_scope_snapshot(array $data): array
{
    $user = elips_session_user();
    $role = $user['role'] ?? '';

    if ($role === 'admin') return $data;
    if ($role === 'karyawan') return elips_scope_karyawan($data, $user);
    if ($role === 'instruktur') return elips_scope_instruktur($data, (int) $user['id']);
    if ($role === 'peserta') return elips_scope_peserta($data, (int) $user['id']);
    return elips_scope_public($data);
}

/** Karyawan: access_rules.php sudah menyaring akun, audit, notifikasi, sertifikat. */
function elips_scope_karyawan(array $data, array $user): array
{
    $academic = ['courses', 'curriculum', 'schedule', 'certificates', 'analytics'];
    if (!elips_can_view_any($user, $academic)) {
        foreach (array_merge(ELIPS_STUDENT_ROWS, [
            'assignments', 'assignmentFiles', 'assignmentRubrics', 'submissionFiles', 'submissionReviews',
            'exams', 'classMaterials', 'classInstructorHistories',
        ]) as $key) {
            $data[$key] = [];
        }
        $data['lessons'] = array_map(static fn (array $l): array => array_merge($l, ['content' => '']), $data['lessons']);
        if (!elips_can_view_any($user, ['users_peserta', 'payments'])) $data['enrollments'] = [];
    }
    return $data;
}

function elips_scope_instruktur(array $data, int $self): array
{
    // Cakupan sama dengan yang dipakai layar tentor: kursus yang ia ampu + kelas yang ia ajar.
    $ownCourses = elips_scope_set(array_column(array_filter($data['courses'], static fn ($c) => (int) ($c['instructorId'] ?? 0) === $self), 'id'));
    $ownClasses = [];
    foreach ($data['classes'] as $c) {
        if ((int) ($c['instructorId'] ?? 0) === $self || isset($ownCourses[(int) $c['courseId']])) $ownClasses[(int) $c['id']] = true;
    }
    $taughtCourses = $ownCourses;
    foreach ($data['classes'] as $c) {
        if (isset($ownClasses[(int) $c['id']])) $taughtCourses[(int) $c['courseId']] = true;
    }

    $data['enrollments'] = elips_scope_rows($data['enrollments'], static fn ($e) =>
        isset($ownCourses[(int) $e['courseId']]) || ($e['classId'] !== null && isset($ownClasses[(int) $e['classId']])));
    $enrollmentIds = elips_scope_set(array_column($data['enrollments'], 'id'));
    $studentIds = elips_scope_set(array_column($data['enrollments'], 'studentId'));

    foreach (ELIPS_STUDENT_ROWS as $key) {
        $data[$key] = elips_scope_rows($data[$key], static fn ($r) => elips_scope_owned($r, $enrollmentIds, $studentIds));
    }
    $data['certificates'] = elips_scope_rows($data['certificates'], static fn ($r) =>
        isset($taughtCourses[(int) $r['courseId']]) && isset($studentIds[(int) $r['studentId']]));

    $users = [];
    foreach ($data['users'] as $u) {
        if ((int) $u['id'] === $self || isset($studentIds[(int) $u['id']])) $users[] = $u;
        elseif ($u['role'] === 'instruktur') $users[] = elips_scope_name_only($u);
    }
    $data['users'] = $users;

    $data = elips_scope_class_content($data, $ownClasses);
    $data['classSessions'] = elips_scope_rows($data['classSessions'], static fn ($s) =>
        isset($ownClasses[(int) $s['classId']]) || (int) ($s['instructorId'] ?? 0) === $self);
    $data['classInstructorHistories'] = elips_scope_rows($data['classInstructorHistories'], static fn ($h) => isset($ownClasses[(int) $h['classId']]));
    $data['lessons'] = array_map(static fn (array $l): array =>
        isset($taughtCourses[(int) $l['courseId']]) ? $l : array_merge($l, ['content' => '']), $data['lessons']);
    $data['auditLogs'] = [];
    $data['notifications'] = elips_scope_rows($data['notifications'], static fn ($n) => (int) ($n['recipientId'] ?? 0) === $self);
    return $data;
}

/** Materi, tugas, ujian, beserta turunannya, hanya untuk kelas di $classIds. */
function elips_scope_class_content(array $data, array $classIds): array
{
    foreach (['classMaterials', 'classMaterialSettings', 'assignments', 'exams'] as $key) {
        $data[$key] = elips_scope_rows($data[$key], static fn ($r) => isset($classIds[(int) ($r['classId'] ?? 0)]));
    }
    $assignmentIds = elips_scope_set(array_column($data['assignments'], 'id'));
    foreach (['assignmentFiles', 'assignmentRubrics'] as $key) {
        $data[$key] = elips_scope_rows($data[$key], static fn ($r) => isset($assignmentIds[(int) $r['assignmentId']]));
    }
    $submissionIds = elips_scope_set(array_column($data['submissions'], 'id'));
    foreach (['submissionFiles', 'submissionReviews'] as $key) {
        $data[$key] = elips_scope_rows($data[$key], static fn ($r) => isset($submissionIds[(int) $r['submissionId']]));
    }
    return $data;
}

function elips_scope_peserta(array $data, int $self): array
{
    $data['enrollments'] = elips_scope_rows($data['enrollments'], static fn ($e) => (int) $e['studentId'] === $self);
    $enrollmentIds = elips_scope_set(array_column($data['enrollments'], 'id'));
    $myCourses = elips_scope_set(array_column($data['enrollments'], 'courseId'));
    $myClasses = elips_scope_set(array_column($data['enrollments'], 'classId'));

    foreach (ELIPS_STUDENT_ROWS as $key) {
        $data[$key] = elips_scope_rows($data[$key], static fn ($r) => elips_scope_owned($r, $enrollmentIds, [$self => true]));
    }
    $data['certificates'] = elips_scope_rows($data['certificates'], static fn ($r) => (int) $r['studentId'] === $self);

    $data = elips_scope_class_content($data, $myClasses);
    foreach (['assignments', 'exams'] as $key) {
        $data[$key] = elips_scope_rows($data[$key], static fn ($r) => $r['status'] !== 'draft');
    }
    $data['classSessions'] = elips_scope_rows($data['classSessions'], static fn ($s) => isset($myClasses[(int) $s['classId']]));

    $data = elips_scope_catalog($data, $myCourses, $myClasses);
    $users = [];
    foreach ($data['users'] as $u) {
        if ((int) $u['id'] === $self) $users[] = $u;
        elseif ($u['role'] === 'instruktur') $users[] = elips_scope_name_only($u);
    }
    $data['users'] = $users;
    $data['notifications'] = elips_scope_rows($data['notifications'], static fn ($n) => (int) ($n['recipientId'] ?? 0) === $self);
    $data['auditLogs'] = [];
    $data['classInstructorHistories'] = [];
    return $data;
}

/** Kursus terbit (ditambah yang diikuti), isi materi hanya untuk kursus yang diikuti. */
function elips_scope_catalog(array $data, array $myCourses, array $myClasses): array
{
    $data['courses'] = elips_scope_rows($data['courses'], static fn ($c) => $c['status'] === 'published' || isset($myCourses[(int) $c['id']]));
    $visible = elips_scope_set(array_column($data['courses'], 'id'));
    foreach (['modules', 'lessons', 'curriculumVersions', 'classes', 'gradeSchemes'] as $key) {
        $data[$key] = elips_scope_rows($data[$key], static fn ($r) => isset($visible[(int) $r['courseId']]));
    }
    $schemeIds = elips_scope_set(array_column($data['gradeSchemes'], 'id'));
    $data['gradeSchemeComponents'] = elips_scope_rows($data['gradeSchemeComponents'], static fn ($r) => isset($schemeIds[(int) $r['schemeId']]));
    $data['lessons'] = array_map(static fn (array $l): array =>
        isset($myCourses[(int) $l['courseId']]) ? $l : array_merge($l, ['content' => '']), $data['lessons']);
    $data['classes'] = array_map(static fn (array $c): array =>
        isset($myClasses[(int) $c['id']]) ? $c : array_merge($c, ['notes' => '', 'createdBy' => null, 'updatedBy' => null]), $data['classes']);
    return $data;
}

function elips_scope_public(array $data): array
{
    $data = elips_scope_catalog($data, [], []);
    $teachers = elips_scope_set(array_merge(
        array_column($data['courses'], 'instructorId'),
        array_column($data['classes'], 'instructorId')
    ));
    $data['users'] = array_map('elips_scope_name_only', elips_scope_rows($data['users'], static fn ($u) =>
        $u['role'] === 'instruktur' && isset($teachers[(int) $u['id']])));

    $public = ['users', 'branches', 'categories', 'courses', 'curriculumVersions', 'classes', 'modules', 'lessons'];
    foreach (array_keys($data) as $key) {
        if (!in_array($key, $public, true)) $data[$key] = [];
    }
    return $data;
}