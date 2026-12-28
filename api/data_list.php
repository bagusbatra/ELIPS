<?php
// Direktori: api/data_list.php
// Endpoint list generik server-side (20/halaman) untuk koleksi snapshot admin.
// Filter, pencarian, sorting, dan pemotongan halaman dilakukan di server;
// client hanya menerima 20 record + metadata pagination.

const ELIPS_DATA_LIST_COLLECTIONS = [
    'users', 'branches', 'categories', 'courses', 'curriculumVersions',
    'classes', 'classInstructorHistories', 'enrollments', 'classSessions',
    'modules', 'lessons', 'grades', 'predicateRanges', 'gradeSchemes',
    'gradeSchemeComponents', 'certificates', 'assignments', 'submissions',
    'exams', 'examResults', 'marketingLeads', 'marketingActions', 'paymentInvoices',
    'courseRegistrations', 'marketingCampaigns', 'marketingClients', 'marketingTasks',
    'marketingFollowups', 'financeInvoices', 'financeStudentAggregates',
    'staffAttendanceHistory', 'permissionFeatures',
];

function elips_data_list_str(array $row): string
{
    $parts = [];
    foreach ($row as $k => $v) {
        if ($k === 'content' || $k === 'body' || $k === 'description' || $k === 'notes') continue;
        if (is_scalar($v)) $parts[] = (string) $v;
    }
    return mb_strtolower(implode(' ', $parts));
}

/** Agregat tagihan per siswa untuk laporan keuangan (sumber: payment.invoices). */
function elips_data_list_finance_aggregates(array $p): array
{
    $res = elips_action_payment_invoices(['all' => true]);
    if (!$res['ok']) return $res;
    $map = [];
    foreach (($res['data']['items'] ?? []) as $inv) {
        if (!is_array($inv)) continue;
        $key = (string) ($inv['studentId'] ?? ($inv['studentEmail'] ?? ($inv['studentName'] ?? '0')));
        if ($key === '') $key = '0';
        if (!isset($map[$key])) {
            $map[$key] = [
                'id' => $key,
                'studentId' => $inv['studentId'] ?? null,
                'name' => (string) ($inv['studentName'] ?? 'Siswa'),
                'email' => (string) ($inv['studentEmail'] ?? ''),
                'phone' => (string) ($inv['studentPhone'] ?? ''),
                'due' => 0.0, 'paid' => 0.0, 'remaining' => 0.0,
                'invoices' => 0, 'paidCount' => 0, 'openCount' => 0,
            ];
        }
        $row = &$map[$key];
        $row['due'] += (float) ($inv['amountDue'] ?? 0);
        $row['paid'] += (float) ($inv['amountPaid'] ?? 0);
        $row['remaining'] += (float) ($inv['remaining'] ?? 0);
        $row['invoices'] += 1;
        if (($inv['status'] ?? '') === 'paid') $row['paidCount']++; else $row['openCount']++;
        unset($row);
    }
    return elips_ok('', ['items' => array_values($map)]);
}

function elips_action_data_list(array $p): array
{
    elips_require_login();
    $collection = trim((string) ($p['collection'] ?? ''));
    if (!in_array($collection, ELIPS_DATA_LIST_COLLECTIONS, true)) {
        return elips_fail('Koleksi data tidak valid.');
    }
    // Koleksi akun & marketing hanya untuk admin / karyawan berhak akses.
    if (in_array($collection, ['users', 'marketingLeads', 'marketingActions', 'courseRegistrations'], true)) {
        elips_require_admin_or_operasional();
    }
    if (in_array($collection, ['marketingCampaigns', 'marketingClients', 'marketingTasks', 'marketingFollowups'], true)) {
        elips_require_marketing_access();
    }
    if ($collection === 'permissionFeatures') {
        elips_require_admin();
    }

    $virtual = [
        'paymentInvoices' => 'elips_action_payment_mine',
        'courseRegistrations' => 'elips_action_course_registration_list',
        'marketingCampaigns' => 'elips_action_marketing_campaign_list',
        'marketingClients' => 'elips_action_marketing_client_list',
        'marketingTasks' => 'elips_action_marketing_task_list',
        'marketingFollowups' => 'elips_marketing_dashboard',
        'financeInvoices' => 'elips_action_payment_invoices',
        'financeStudentAggregates' => 'elips_data_list_finance_aggregates',
        'staffAttendanceHistory' => 'elips_action_staff_attendance_list',
        'permissionFeatures' => 'elips_action_permission_get',
    ];
    if (isset($virtual[$collection])) {
        $args = in_array($collection, ['financeInvoices', 'financeStudentAggregates'], true)
            ? ['all' => true]
            : ($collection === 'staffAttendanceHistory' ? ['limit' => 100] : $p);
        unset($args['collection'], $args['localItems']);
        $res = $virtual[$collection]($args);
        if (!$res['ok']) return $res;
        $data = $res['data'] ?? [];
        $dataKeys = [
            'financeInvoices' => 'items',
            'paymentInvoices' => 'invoices',
            'marketingCampaigns' => 'campaigns',
            'marketingClients' => 'clients',
            'marketingTasks' => 'tasks',
            'marketingFollowups' => 'followups',
            'permissionFeatures' => 'features',
        ];
        $dataKey = $dataKeys[$collection] ?? '';
        if (is_array($data) && $dataKey !== '' && isset($data[$dataKey])) {
            $items = $data[$dataKey];
        } elseif (is_array($data) && isset($data['items'])) {
            $items = $data['items'];
        } elseif (is_array($data)) {
            // Beberapa action mengembalikan array row langsung (mis. course.registration.list).
            $items = array_values(array_filter($data, static fn ($v) => is_array($v)));
        } else {
            $items = [];
        }
        if ($collection === 'marketingFollowups' && is_array($items)) {
            $seen = [];
            foreach ($items as &$row) {
                if (!is_array($row)) continue;
                $base = implode('|', [
                    (string) ($row['leadId'] ?? ''), (string) ($row['followupDate'] ?? ''),
                    (string) ($row['channel'] ?? ''), (string) ($row['outcome'] ?? ''),
                    (string) ($row['nextDate'] ?? ''), (string) ($row['note'] ?? ''),
                ]);
                $n = isset($seen[$base]) ? $seen[$base] + 1 : 0;
                $seen[$base] = $n;
                $row['_key'] = $base . '#' . $n;
            }
            unset($row);
        }
    } elseif ($collection === 'marketingLeads' || $collection === 'marketingActions') {
        $dash = elips_marketing_dashboard($p);
        if (!$dash['ok']) return $dash;
        $data = $dash['data'] ?? [];
        $items = $collection === 'marketingLeads'
            ? ($data['leads'] ?? [])
            : array_merge($data['overdueFollowups'] ?? [], $data['todayFollowups'] ?? []);
    } else {
        $snap = elips_snapshot();
        $items = isset($snap[$collection]) && is_array($snap[$collection]) ? $snap[$collection] : [];
    }
    return elips_data_list_paginate($items, $p);
}

/** Koleksi publik (tanpa login): hanya data yang memang boleh dilihat pengunjung. */
function elips_action_public_list(array $p): array
{
    $collection = trim((string) ($p['collection'] ?? ''));
    if ($collection === 'courseClasses') {
        $res = elips_action_course_classes($p);
        if (!$res['ok']) return $res;
        $items = $res['data'] ?? [];
    } elseif ($collection === 'courseModules') {
        $courseId = (int) ($p['courseId'] ?? 0);
        $course = $courseId > 0 ? elips_course_row($courseId) : null;
        if (!$course || ($course['status'] ?? '') !== 'published') {
            return elips_fail('Pelatihan tidak ditemukan.');
        }
        $snap = elips_snapshot();
        $items = [];
        foreach (($snap['modules'] ?? []) as $mod) {
            if (!is_array($mod) || (int) ($mod['courseId'] ?? 0) !== $courseId) continue;
            $items[] = ['id' => $mod['id'] ?? null, 'title' => (string) ($mod['title'] ?? '')];
        }
    } elseif ($collection === 'certificateTranscript') {
        $res = elips_action_cert_verify(['token' => $p['token'] ?? '', 'number' => $p['number'] ?? '']);
        if (!$res['ok']) return $res;
        $cert = $res['data']['certificate'] ?? [];
        $items = [];
        $no = 0;
        foreach (($cert['groups'] ?? []) as $group) {
            if (!is_array($group)) continue;
            foreach (($group['items'] ?? []) as $row) {
                if (!is_array($row)) continue;
                $no++;
                $items[] = [
                    'id' => $no,
                    'group' => (string) ($group['title'] ?? ''),
                    'title' => (string) ($row['title'] ?? ''),
                    'score' => (string) ($row['score'] ?? ''),
                    'letter' => (string) ($row['letter'] ?? ''),
                    'jp' => (string) ($row['jp'] ?? ''),
                ];
            }
        }
    } else {
        return elips_fail('Koleksi data tidak valid.');
    }
    return elips_data_list_paginate($items, $p);
}

/** Filter, urutan, dan pemotongan halaman (20/halaman) untuk koleksi apa pun. */
function elips_data_list_paginate(array $items, array $p): array
{
    $page = max(1, (int) ($p['page'] ?? 1));
    $pageSize = (int) ($p['pageSize'] ?? 20);
    if ($pageSize < 1) $pageSize = 20;
    if ($pageSize > 20) $pageSize = 20;
    $all = !empty($p['all']);

    // Daftar id kosong eksplisit berarti tidak ada hasil (filter tanpa kecocokan).
    if (array_key_exists('ids', $p) && is_array($p['ids']) && !$p['ids']) {
        return elips_ok('', [
            'items' => [],
            'pagination' => ['page' => 1, 'pageSize' => $pageSize, 'total' => 0, 'totalPages' => 1, 'hasPrev' => false, 'hasNext' => false],
        ]);
    }
    if (empty($items)) {
        return elips_ok('', [
            'items' => [],
            'pagination' => ['page' => 1, 'pageSize' => $pageSize, 'total' => 0, 'totalPages' => 1, 'hasPrev' => false, 'hasNext' => false],
        ]);
    }

    // Filter exact per field: { role: 'peserta', status: 'aktif', courseId: 3 }
    $filter = $p['filter'] ?? [];
    if (is_string($filter)) {
        $decoded = json_decode($filter, true);
        $filter = is_array($decoded) ? $decoded : [];
    }
    if (is_array($filter) && $filter) {
        $items = array_values(array_filter($items, static function ($row) use ($filter) {
            if (!is_array($row)) return false;
            foreach ($filter as $key => $val) {
                if ($val === '' || $val === null || $val === 'all') continue;
                $actual = $row[$key] ?? null;
                if (is_numeric($val) && is_numeric($actual)) {
                    if ((float) $actual !== (float) $val) return false;
                } elseif (mb_strtolower((string) $actual) !== mb_strtolower((string) $val)) {
                    return false;
                }
            }
            return true;
        }));
    }

    // Daftar role yang diizinkan Hak Akses / daftar id hasil filter khusus.
    $parseList = static function ($val, bool $lower = false): array {
        if (is_string($val)) $val = explode(',', $val);
        if (!is_array($val)) return [];
        $out = array_values(array_filter(array_map(static function ($v) {
            return is_scalar($v) ? trim((string) $v) : '';
        }, $val), static fn ($v) => $v !== ''));
        return $lower ? array_map('mb_strtolower', $out) : $out;
    };
    $roles = $parseList($p['roles'] ?? []);
    if ($roles) {
        $roles = array_map('mb_strtolower', $roles);
        $items = array_values(array_filter($items, static function ($row) use ($roles) {
            return is_array($row) && in_array(mb_strtolower((string) ($row['role'] ?? '')), $roles, true);
        }));
    }
    $keyField = trim((string) ($p['keyField'] ?? 'id'));
    if ($keyField === '') $keyField = 'id';
    $ids = $parseList($p['ids'] ?? []);
    if ($ids) {
        $idSet = array_flip($ids);
        $items = array_values(array_filter($items, static function ($row) use ($idSet, $keyField) {
            return is_array($row) && isset($idSet[(string) ($row[$keyField] ?? '')]);
        }));
    }

    $q = mb_strtolower(trim((string) ($p['q'] ?? '')));
    if ($q !== '') {
        $fields = $parseList($p['fields'] ?? [], true);
        $items = array_values(array_filter($items, static function ($row) use ($q, $fields) {
            if (!is_array($row)) return false;
            $hay = $fields ? [] : elips_data_list_str($row);
            if ($fields) {
                $lowerRow = array_change_key_case($row, CASE_LOWER);
                foreach ($fields as $f) {
                    if (isset($lowerRow[$f]) && is_scalar($lowerRow[$f])) $hay[] = (string) $lowerRow[$f];
                }
                $hay = mb_strtolower(implode(' ', $hay));
            }
            return mb_strpos($hay, $q) !== false;
        }));
    }

    // Urutan eksplisit berdasarkan daftar id (mis. sort gabungan/hitung turunan).
    $orderIds = $parseList($p['orderIds'] ?? []);
    if ($orderIds) {
        $rank = array_flip($orderIds);
        usort($items, static function ($a, $b) use ($rank, $keyField) {
            $ka = $rank[(string) ($a[$keyField] ?? '')] ?? 1000000000;
            $kb = $rank[(string) ($b[$keyField] ?? '')] ?? 1000000000;
            return $ka <=> $kb;
        });
    } else {
    $sort = trim((string) ($p['sort'] ?? 'id'));
    $dir = strtolower(trim((string) ($p['dir'] ?? 'asc'))) === 'desc' ? -1 : 1;
    if ($sort === '') $sort = 'id';
    usort($items, static function ($a, $b) use ($sort, $dir) {
        $va = is_array($a) ? ($a[$sort] ?? null) : null;
        $vb = is_array($b) ? ($b[$sort] ?? null) : null;
        if (is_numeric($va) && is_numeric($vb)) {
            $cmp = (float) $va <=> (float) $vb;
        } else {
            $cmp = strcasecmp((string) $va, (string) $vb);
        }
        if ($cmp !== 0) return $cmp * $dir;
        $ia = is_array($a) ? (int) ($a['id'] ?? 0) : 0;
        $ib = is_array($b) ? (int) ($b['id'] ?? 0) : 0;
        return $ia <=> $ib;
    });
    }

    $total = count($items);
    $totalPages = max(1, (int) ceil($total / $pageSize));
    if ($page > $totalPages) $page = $totalPages;
    $offset = ($page - 1) * $pageSize;
    $pageItems = $all ? $items : array_slice($items, $offset, $pageSize);

    return elips_ok('', [
        'items' => $pageItems,
        'pagination' => [
            'page' => $all ? 1 : $page,
            'pageSize' => $all ? max(1, $total) : $pageSize,
            'total' => $total,
            'totalPages' => $all ? 1 : $totalPages,
            'hasPrev' => !$all && $page > 1,
            'hasNext' => !$all && $page < $totalPages,
        ],
    ]);
}