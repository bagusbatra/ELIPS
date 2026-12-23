// ============================================================
// ELIPS LMS - access.js
// Hak akses karyawan di browser. Matriksnya (window.ELIPS_ACCESS)
// disiapkan server di partials/head.php; admin selalu boleh.
//
// Ini hanya merapikan tampilan. Penolakan yang sebenarnya ada di
// server (api/access_rules.php).
// ============================================================

(function (ELIPS) {
    'use strict';
    if (!ELIPS) return;

    const ROLE_FEATURE = { peserta: 'users_peserta', instruktur: 'users_tentor', karyawan: 'users_karyawan' };

    function sessionUser() {
        return (ELIPS.getSessionUser ? ELIPS.getSessionUser() : null)
            || (ELIPS.getCurrentUser ? ELIPS.getCurrentUser() : null);
    }

    function isStaff() {
        const user = sessionUser();
        return !!user && user.role === 'karyawan';
    }

    /** can('courses', 'update'); beberapa pilihan: can('courses:update|curriculum:update'). */
    function can(rule, action) {
        const user = sessionUser();
        if (!user) return false;
        if (user.role === 'admin') return true;
        if (user.role !== 'karyawan') return false;
        const access = window.ELIPS_ACCESS || {};
        return String(rule).split('|').some(function (part) {
            const pair = part.split(':');
            return (access[pair[0]] || []).indexOf(pair[1] || action || 'view') !== -1;
        });
    }

    /** Boleh tidaknya sebuah aktivitas terhadap akun dengan role tertentu. */
    function canRole(role, action) {
        const user = sessionUser();
        if (user && user.role === 'admin') return true;
        return !!ROLE_FEATURE[role] && can(ROLE_FEATURE[role], action || 'view');
    }

    ELIPS.can = can;
    ELIPS.canRole = canRole;
    if (!isStaff()) return;

    // Halaman admin meminta role admin; karyawan yang sudah diloloskan server boleh lanjut.
    const originalRequireRole = ELIPS.requireRole;
    ELIPS.requireRole = function (role) {
        if (role === 'admin' && window.ELIPS_PAGE_GRANTED) return sessionUser();
        return originalRequireRole(role);
    };

    // ---------- Sembunyikan tombol yang tidak diizinkan ----------

    const ADD_CLASS = 'curriculum:create|schedule:create';
    const EDIT_CLASS = 'curriculum:update|courses:update';
    const CLOSE_CLASS = 'curriculum:update|schedule:update|courses:update';
    const ENROLL = 'users_peserta:update|curriculum:update';
    const MODULE = 'curriculum:update|courses:update';

    function userRowRules() {
        const rules = [];
        Object.keys(ROLE_FEATURE).forEach(function (role) {
            const row = '#usersTableBody tr[data-role="' + role + '"] ';
            const feature = ROLE_FEATURE[role];
            rules.push([row + '[onclick^="openUserModal"]', feature + ':update']);
            rules.push([row + '[onclick^="resetUserDevice"]', feature + ':update']);
            rules.push([row + '[onclick^="deleteUser"]', feature + ':delete']);
        });
        return rules;
    }

    const RULES = {
        'admin/users': userRowRules().concat([
            ['[data-act="tentor-link"]', 'users_tentor:create|users_tentor:update'],
            ['[data-act="employee-link"]', 'users_karyawan:create'],
            ['[onclick^="openAssignModal"]', 'users_tentor:update'],
            ['[onclick^="openResetModal"]', 'users_peserta:update'],
            ['#enrollSave', ENROLL],
            ['[onclick^="removeEnrollment"]', 'users_peserta:delete|curriculum:delete'],
            ['[onclick^="sendRegActivation"], #regBulkSend', 'users_peserta:create'],
            ['[onclick^="openRegCancelModal"]', 'users_peserta:update']
        ]),
        'admin/courses': [
            ['#courseAddBtn', 'courses:create'],
            ['#courseSaveBtn', 'courses:create|courses:update'],
            ['[data-act="edit"], [data-act="draft"], [data-act="publish"], [data-act="archive"]', 'courses:update'],
            ['[data-act="delete"]', 'courses:delete'],
            ['[data-act="cls-new"]', ADD_CLASS],
            ['[data-act="cls-close"], [data-act="cls-reopen"]', CLOSE_CLASS],
            ['#clsSaveBtn', ADD_CLASS + '|' + EDIT_CLASS]
        ],
        'admin/course-publish': [
            ['#cpbSave, #cpbPublish, #cpbUnpublish, #cpbAddModule, #cpbPasteBtn, #cpbPasteApply, #cpbCopyApply, [data-act^="m-"], [data-act^="l-"]', 'courses:update'],
            ['#cpbNewAngkatan, #angSubmit', 'courses:create|courses:update|curriculum:create']
        ],
        'admin/academic': [
            ['[onclick="openVersionModal()"], [onclick^="cloneVersion"]', 'curriculum:create'],
            ['[onclick^="openVersionModal("]:not([onclick="openVersionModal()"]), [onclick^="publishVersion"], [onclick^="retireVersion"]', 'curriculum:update'],
            ['[onclick^="removeVersion"], [onclick^="removeClass"]', 'curriculum:delete'],
            ['[onclick="saveVersion()"]', 'curriculum:create|curriculum:update'],
            ['[onclick="openClassModal()"]', ADD_CLASS],
            ['[onclick="saveClass()"]', ADD_CLASS + '|' + EDIT_CLASS],
            ['[onclick^="openClassModal("]:not([onclick="openClassModal()"])', EDIT_CLASS],
            ['[onchange^="changeClassStatus"], [onclick="saveInstructor()"], [onclick="saveMaterialSettings()"]', 'curriculum:update'],
            ['[onclick="addRosterStudents()"]', ENROLL],
            ['[onclick^="removeRosterEnrollment"]', 'users_peserta:delete|curriculum:delete'],
            ['[onclick="openSessionModal()"], [onclick="openBulkSessionModal()"], [onclick="saveBulkSessions()"]', 'schedule:create|curriculum:create'],
            ['[onclick^="openSessionModal("]:not([onclick="openSessionModal()"]), [onclick^="cancelSession"]', 'schedule:update'],
            ['[onclick="saveSession()"]', 'schedule:create|schedule:update|curriculum:create'],
            ['[onclick="saveAttendance()"]', 'schedule:update|curriculum:update'],
            ['[onclick^="removeSession"]', 'schedule:delete']
        ],
        'admin/schedule': [
            ['[onclick="openSessionForm()"], .wk-chip.is-add', 'schedule:create|curriculum:create'],
            ['[data-act="edit"], [data-act="resched"], [data-act="cancel"], [data-act="done"], [onclick^="openSessionForm("]:not([onclick="openSessionForm()"]), [onclick^="openRescheduleForm"], [onclick^="cancelSessionFromDetail"], [onclick^="completeSessionFromDetail"]', 'schedule:update'],
            ['#sessionFormSubmit', 'schedule:create|schedule:update|curriculum:create'],
            ['[data-act="delete"], [onclick^="deleteSessionFromDetail"]', 'schedule:delete']
        ],
        'finance/payments': [
            ['#payTargetBtn, #finBankForm [type="submit"]', 'payment_settings:update'],
            ['#finRecordBtn, #finPaidBtn', 'payments:create'],
            ['#finSetNumberBtn, [data-quick], [data-approve], [data-reject]', 'payments:update'],
            ['[data-void]', 'payments:delete']
        ],
        'admin/certificates': [
            ['[data-issue-one]', 'certificates:create'],
            ['[data-approve], [data-cert-pickup-open]', 'certificates:update']
        ],
        'admin/letters': [
            ['#lmAdd', 'letters:create'],
            ['[data-edit], #lmDetailEdit, #lmDetailNext', 'letters:update'],
            ['#lmModalSave', 'letters:create|letters:update'],
            ['#lmDetailDelete', 'letters:delete']
        ],
        'admin/shifts': [
            ['#shCopy, [data-act="copyday"], [data-act="add"]', 'shifts:create'],
            ['[data-act="edit"]', 'shifts:update'],
            ['#shModalSave', 'shifts:create|shifts:update'],
            ['[data-act="del"]', 'shifts:delete']
        ],
        'admin/settings': [
            ['.st-general, .hm-card', 'settings_general:view'],
            ['#stSave, #stCancel, #stLogoPick, #stLogoRemove, #hmSave, #hmCancel, #hmProfPick, #hmProfReset, .hm-card [data-act]', 'settings_general:update'],
            ['.st-branches', 'settings_branches:view'],
            ['#stBrAdd', 'settings_branches:create'],
            ['.st-branches [data-act="edit"], .st-branches [data-act="status"]', 'settings_branches:update'],
            ['#stBrSave', 'settings_branches:create|settings_branches:update'],
            ['.st-branches [data-act="del"]', 'settings_branches:delete']
        ],
        'admin/grading-certificates': [
            ['section[aria-labelledby="gcT1"]', 'predicates:view'],
            ['section[aria-labelledby="gcT2"], section[aria-labelledby="gcT3"], .gc-prev-card', 'certificate_rules:view'],
            ['#gcPredAdd, #gcPredReset, #gcPredSave, [data-del]', 'predicates:update'],
            ['#gcRuleSave, #gcCertSave, #gcCertCancel', 'certificate_rules:update']
        ],
        'admin/dashboard': [
            ['[data-ds="link"]', 'users_peserta:create'],
            ['[data-ds="attend"], [data-ds="move"]', 'schedule:update'],
            ['[data-ds="issue"]', 'certificates:create'],
            ['[data-ds="approve"], [data-cert-pickup-open]', 'certificates:update'],
            ['.ds-root a[href$="payments.php"]', 'payments:view'],
            ['#marketingTargetButton', 'marketing_campaigns:update'],
            ['#marketingLeadAddButton, [data-marketing-action="followup"]', 'marketing_clients:create'],
            ['[data-marketing-action="edit"]', 'marketing_clients:update'],
            ['[data-marketing-action="delete"]', 'marketing_clients:delete']
        ],
        'employee/marketing/campaigns': [
            ['#campaignAddButton', 'marketing_campaigns:create'],
            ['[data-campaign-action="edit"]', 'marketing_campaigns:update'],
            ['[data-campaign-action="delete"]', 'marketing_campaigns:delete']
        ],
        'employee/marketing/tasks': [
            ['#taskAddButton', 'marketing_tasks:create'],
            ['[data-task-action="edit"], [data-task-action="toggle"]', 'marketing_tasks:update'],
            ['[data-task-action="delete"]', 'marketing_tasks:delete']
        ],
        'employee/marketing/clients': [
            ['#clientAddButton', 'marketing_clients:create'],
            ['[data-client-action="edit"]', 'marketing_clients:update'],
            ['[data-client-action="delete"]', 'marketing_clients:delete']
        ]
    };

    const css = (RULES[window.ELIPS_PAGE_KEY] || [])
        .filter(function (rule) { return !can(rule[1]); })
        .map(function (rule) { return rule[0] + ' { display: none !important; }'; })
        .join('\n');
    if (css) {
        const style = document.createElement('style');
        style.id = 'elipsAccessStyle';
        style.textContent = css;
        document.head.appendChild(style);
    }
})(window.ELIPS);