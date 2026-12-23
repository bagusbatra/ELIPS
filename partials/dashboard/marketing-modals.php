<?php
// Direktori: partials/dashboard/marketing-modals.php
?>
    <!-- Modal Lead Marketing -->
    <div class="attendance-modal" id="marketingLeadModal" style="display: none;">
        <div class="attendance-modal-card marketing-modal-card">
            <div class="attendance-modal-header">
                <div>
                    <div class="attendance-modal-title" id="marketingLeadModalTitle">Tambah Lead</div>
                    <div class="attendance-modal-subtitle">Catat calon peserta dan jadwal follow-up.</div>
                </div>
                <button class="attendance-modal-close" id="marketingLeadModalClose" type="button" aria-label="Tutup">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>
            <form id="marketingLeadForm">
                <div class="attendance-modal-body marketing-modal-body">
                    <input type="hidden" id="marketingLeadId">
                    <div class="form-group marketing-span-2">
                        <label class="form-label" for="marketingLeadName">Nama Lead *</label>
                        <input class="form-input" type="text" id="marketingLeadName" maxlength="150"
                            placeholder="Contoh: Rina Pratama" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadPhone">Telepon</label>
                        <input class="form-input" type="text" id="marketingLeadPhone" maxlength="30"
                            placeholder="0812xxxxxxx">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadEmail">Email</label>
                        <input class="form-input" type="email" id="marketingLeadEmail" maxlength="190"
                            placeholder="nama@email.com">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadCity">Kota</label>
                        <input class="form-input" type="text" id="marketingLeadCity" maxlength="100"
                            placeholder="Contoh: Bandung">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadSource">Sumber Lead</label>
                        <select class="form-input" id="marketingLeadSource">
                            <option value="walk_in">Walk-in</option>
                            <option value="referensi">Referensi</option>
                            <option value="sekolah">Sekolah</option>
                            <option value="sosial_media">Sosial Media</option>
                            <option value="pameran">Pameran</option>
                            <option value="telemarketing">Telemarketing</option>
                            <option value="lainnya" selected>Lainnya</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadStatus">Status</label>
                        <select class="form-input" id="marketingLeadStatus">
                            <option value="baru" selected>Baru</option>
                            <option value="dihubungi">Dihubungi</option>
                            <option value="prospek">Prospek</option>
                            <option value="terdaftar">Terdaftar</option>
                            <option value="batal">Batal</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadNext">Follow-up Berikutnya</label>
                        <input class="form-input" type="date" id="marketingLeadNext">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadInterest">Minat Kursus</label>
                        <input class="form-input" type="text" id="marketingLeadInterest" maxlength="150"
                            placeholder="Contoh: Bahasa Inggris Dewasa">
                    </div>
                    <div class="form-group marketing-span-2">
                        <label class="form-label" for="marketingLeadCampaign">Campaign</label>
                        <select class="form-input" id="marketingLeadCampaign">
                            <option value="">Tanpa campaign</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadValue">Nilai Pendaftaran (Rp)</label>
                        <input class="form-input" type="number" id="marketingLeadValue" min="0" step="0.01" value="0">
                    </div>
                    <div class="form-group marketing-span-2">
                        <label class="form-label" for="marketingLeadNotes">Catatan</label>
                        <textarea class="form-input marketing-textarea" id="marketingLeadNotes" maxlength="1000"
                            rows="3" placeholder="Kebutuhan, kendala, atau hasil percakapan terakhir."></textarea>
                    </div>
                </div>
                <div class="attendance-modal-actions" style="padding: 0 1.5rem 1.5rem;">
                    <button class="btn btn-outline" id="marketingLeadCancel" type="button">Batal</button>
                    <button class="btn btn-primary" id="marketingLeadSubmit" type="submit">
                        <i class="bi bi-check2-circle"></i> Simpan Lead
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- Modal Follow-up Marketing -->
    <div class="attendance-modal" id="marketingFollowupModal" style="display: none;">
        <div class="attendance-modal-card marketing-modal-card">
            <div class="attendance-modal-header">
                <div>
                    <div class="attendance-modal-title">Catat Follow-up</div>
                    <div class="attendance-modal-subtitle" id="marketingFollowupLeadName">-</div>
                </div>
                <button class="attendance-modal-close" id="marketingFollowupModalClose" type="button" aria-label="Tutup">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>
            <form id="marketingFollowupForm">
                <div class="attendance-modal-body marketing-modal-body">
                    <input type="hidden" id="marketingFollowupId">
                    <input type="hidden" id="marketingFollowupLeadId">
                    <div class="form-group">
                        <label class="form-label" for="marketingFollowupChannel">Kanal</label>
                        <select class="form-input" id="marketingFollowupChannel">
                            <option value="telepon">Telepon</option>
                            <option value="whatsapp">WhatsApp</option>
                            <option value="email">Email</option>
                            <option value="kunjungan">Kunjungan</option>
                            <option value="lainnya">Lainnya</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingFollowupDate">Tanggal Follow-up *</label>
                        <input class="form-input" type="date" id="marketingFollowupDate" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingFollowupOutcome">Hasil Singkat</label>
                        <input class="form-input" type="text" id="marketingFollowupOutcome" maxlength="200"
                            placeholder="Contoh: Tertarik, minta jadwal trial">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingFollowupNext">Follow-up Berikutnya</label>
                        <input class="form-input" type="date" id="marketingFollowupNext">
                    </div>
                    <div class="form-group marketing-span-2">
                        <label class="form-label" for="marketingFollowupNote">Catatan</label>
                        <textarea class="form-input marketing-textarea" id="marketingFollowupNote" maxlength="1000"
                            rows="3" placeholder="Ringkasan percakapan dan langkah berikutnya."></textarea>
                    </div>
                </div>
                <div class="attendance-modal-actions" style="padding: 0 1.5rem 1.5rem;">
                    <button class="btn btn-outline" id="marketingFollowupCancel" type="button">Batal</button>
                    <button class="btn btn-primary" id="marketingFollowupSubmit" type="submit">
                        <i class="bi bi-check2-circle"></i> Simpan Follow-up
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- Modal Target Marketing -->
    <div class="attendance-modal" id="marketingTargetModal" style="display: none;">
        <div class="attendance-modal-card marketing-modal-card">
            <div class="attendance-modal-header">
                <div>
                    <div class="attendance-modal-title">Target Marketing</div>
                    <div class="attendance-modal-subtitle">Tetapkan target bulanan untuk memantau capaian.</div>
                </div>
                <button class="attendance-modal-close" id="marketingTargetModalClose" type="button" aria-label="Tutup">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>
            <form id="marketingTargetForm">
                <div class="attendance-modal-body marketing-modal-body">
                    <div class="form-group">
                        <label class="form-label" for="marketingTargetPeriod">Periode</label>
                        <input class="form-input" type="month" id="marketingTargetPeriod" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingTargetLeads">Target Lead Baru</label>
                        <input class="form-input" type="number" id="marketingTargetLeads" min="0" step="1" value="0">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingTargetFollowups">Target Follow-up</label>
                        <input class="form-input" type="number" id="marketingTargetFollowups" min="0" step="1" value="0">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingTargetEnrollments">Target Pendaftaran</label>
                        <input class="form-input" type="number" id="marketingTargetEnrollments" min="0" step="1" value="0">
                    </div>
                    <div class="form-group marketing-span-2">
                        <label class="form-label" for="marketingTargetRevenue">Target Pendapatan (Rp)</label>
                        <input class="form-input" type="number" id="marketingTargetRevenue" min="0" step="0.01" value="0">
                    </div>
                </div>
                <div class="attendance-modal-actions" style="padding: 0 1.5rem 1.5rem;">
                    <button class="btn btn-outline" id="marketingTargetCancel" type="button">Batal</button>
                    <button class="btn btn-primary" id="marketingTargetSubmit" type="submit">
                        <i class="bi bi-check2-circle"></i> Simpan Target
                    </button>
                </div>
            </form>
        </div>