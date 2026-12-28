<?php
// Direktori: partials/dashboard/marketing.php
// Lead, follow-up, dan target pada dashboard karyawan yang punya akses Marketing.
$dsUser = elips_current_user();
?>
            <div id="marketingArea">
                <div class="dashboard-section marketing-hero">
                    <div class="dashboard-section-header">
                        <div>
                            <h2 class="dashboard-section-title">
                                <i class="bi bi-funnel"></i> Ringkasan Marketing
                            </h2>
                            <p class="form-hint" style="margin: 0.25rem 0 0;">
                                Pantau lead, follow-up, dan target bulan ini.
                            </p>
                        </div>
                        <div class="modal-actions">
<?php if (elips_can($dsUser, 'marketing_campaigns')): ?>
                            <a href="<?= url('employee/marketing/campaigns') ?>" class="btn btn-outline">
                                <i class="bi bi-megaphone"></i> Kelola Campaign
                            </a>
<?php endif; ?>
<?php if (elips_can($dsUser, 'marketing_tasks')): ?>
                            <a href="<?= url('employee/marketing/tasks') ?>" class="btn btn-outline">
                                <i class="bi bi-check2-square"></i> Kelola Task
                            </a>
<?php endif; ?>
<?php if (elips_can($dsUser, 'marketing_clients')): ?>
                            <a href="<?= url('employee/marketing/clients') ?>" class="btn btn-outline">
                                <i class="bi bi-people"></i> Kelola Client
                            </a>
<?php endif; ?>
<?php if (elips_can($dsUser, 'marketing_reports')): ?>
                            <a href="<?= url('employee/marketing/reports') ?>" class="btn btn-outline">
                                <i class="bi bi-file-earmark-bar-graph"></i> Lihat Report
                            </a>
<?php endif; ?>
                            <button class="btn btn-outline" type="button" id="marketingTargetButton">
                                <i class="bi bi-bullseye"></i> Atur Target
                            </button>
                            <button class="btn btn-primary" type="button" id="marketingLeadAddButton">
                                <i class="bi bi-plus-lg"></i> Tambah Lead
                            </button>
                        </div>
                    </div>
                    <div class="dashboard-section-body">
                        <div class="marketing-stats">
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Lead Aktif</span>
                                <span class="marketing-stat-value" id="marketingStatActive">0</span>
                                <span class="marketing-stat-hint" id="marketingStatActiveHint">0 lead baru</span>
                            </div>
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Follow-up Hari Ini</span>
                                <span class="marketing-stat-value" id="marketingStatFollowups">0</span>
                                <span class="marketing-stat-hint" id="marketingStatFollowupsHint">Tidak ada jadwal</span>
                            </div>
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Pendaftaran Bulan Ini</span>
                                <span class="marketing-stat-value" id="marketingStatEnrollments">0</span>
                                <span class="marketing-stat-hint" id="marketingStatEnrollmentsHint">Target 0 pendaftaran</span>
                            </div>
                        </div>
                        <div class="marketing-progress-grid">
                            <div class="marketing-progress-card">
                                <div class="marketing-progress-head">
                                    <span>Pendaftaran</span>
                                    <strong id="marketingProgressEnrollmentLabel">0 / 0</strong>
                                </div>
                                <div class="marketing-progress-track">
                                    <div class="marketing-progress-bar" id="marketingProgressEnrollment"></div>
                                </div>
                            </div>
                            <div class="marketing-progress-card">
                                <div class="marketing-progress-head">
                                    <span>Pendapatan</span>
                                    <strong id="marketingProgressRevenueLabel">Rp0 / Rp0</strong>
                                </div>
                                <div class="marketing-progress-track">
                                    <div class="marketing-progress-bar blue" id="marketingProgressRevenue"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Aksi Hari Ini</h2>
                        <span class="badge badge-warning" id="marketingActionCount">0 follow-up</span>
                    </div>
                    <div class="dashboard-section-body" id="marketingActionList">
                        <div class="attendance-empty">Memuat agenda follow-up&hellip;</div>
                    </div>
                    <div id="marketingActionPager" class="lm-pager"></div>
                </div>

                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Pipeline Lead</h2>
                    </div>
                    <div class="dashboard-section-body">
                        <div class="marketing-pipeline" id="marketingPipeline"></div>
                    </div>
                </div>

                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Daftar Lead</h2>
                        <button class="btn btn-ghost" type="button" id="marketingLeadRefresh">
                            <i class="bi bi-arrow-clockwise"></i> Muat Ulang
                        </button>
                    </div>
                    <div class="dashboard-section-body" style="padding: 0; overflow-x: auto;">
                        <table class="dashboard-table marketing-lead-table">
                            <thead>
                                <tr>
                                    <th>Nama / Kontak</th>
                                    <th>Sumber</th>
                                    <th>Status</th>
                                    <th>Follow-up</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody id="marketingLeadBody">
                                <tr><td colspan="5" style="text-align: center; color: var(--text-secondary);">Memuat lead&hellip;</td></tr>
                            </tbody>
                        </table>
                        <div id="marketingLeadPager" class="lm-pager"></div>
                    </div>
                </div>
            </div>