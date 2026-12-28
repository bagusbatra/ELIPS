// Direktori: assets/js/pages/admin/permissions.js
// ELIPS LMS - hak akses karyawan per divisi (khusus admin).
// Perubahan tiap divisi disimpan sementara di `draft` sampai tombol Simpan ditekan.
document.addEventListener('DOMContentLoaded', function () {
    var user = ELIPS.getSessionUser();
    if (!user || user.role !== 'admin') return;

    var $ = function (id) { return document.getElementById(id); };
    var ACTIONS = ['view', 'create', 'update', 'delete'];
    var LABELS = { view: 'Lihat', create: 'Tambah', update: 'Ubah', delete: 'Hapus' };
    var data = null;     // jawaban server
    var draft = {};      // divisi -> fitur -> [aktivitas]
    var current = 'operasional';

    function esc(v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); }
    function clone(v) { return JSON.parse(JSON.stringify(v)); }
    function setError(message) {
        var el = $('pmError');
        el.textContent = message || '';
        el.hidden = !message;
    }
    function feature(key) {
        return data.features.filter(function (f) { return f.key === key; })[0];
    }
    function sorted(list) {
        return ACTIONS.filter(function (a) { return list.indexOf(a) !== -1; });
    }
    function changedCount(div) {
        return data.features.filter(function (f) {
            return sorted(draft[div][f.key]).join() !== sorted(data.matrix[div][f.key]).join();
        }).length;
    }
    function anyDirty() {
        return !!data && data.divisions.some(function (d) { return changedCount(d.key) > 0; });
    }

    function load() {
        var result = ELIPS.api.call('permission.get', {});
        if (!result.ok) {
            setError(result.message || 'Gagal memuat hak akses.');
            return;
        }
        setError('');
        data = result.data;
        draft = clone(data.matrix);
        render();
    }

    // ---------- Tampilan ----------

    function renderTabs() {
        $('pmTabs').innerHTML = data.divisions.map(function (d) {
            var active = d.key === current;
            return '<button type="button" class="us-tab' + (active ? ' is-active' : '') + '" role="tab" aria-selected="' + active + '" data-div="' + d.key + '">'
                + esc(d.label) + ' <span class="us-chip-n" title="Karyawan aktif">' + d.members + '</span>'
                + (changedCount(d.key) ? '<span class="pm-dot" title="Belum disimpan"></span>' : '')
                + '</button>';
        }).join('');
    }

    var pmPage = 1;
    var pmSig = '';

    function renderRows() {
        var sig = current + '|' + data.features.length + '|' + data.features.map(function (f) { return f.key; }).join(',');
        if (sig !== pmSig) { pmSig = sig; pmPage = 1; }
        var keys = data.features.map(function (f) { return f.key; });
        var paged = ELIPS.pagination ? ELIPS.pagination.dataList('permissionFeatures', { keyField: 'key',
            ids: keys, orderIds: keys, page: pmPage, pageSize: 20, localItems: data.features
        }) : { items: data.features.slice((pmPage - 1) * 20, pmPage * 20), pagination: { page: pmPage, pageSize: 20, total: data.features.length, totalPages: Math.max(1, Math.ceil(data.features.length / 20)) } };
        var visible = paged.items || [];
        pmPage = (paged.pagination && paged.pagination.page) || pmPage;
        if (ELIPS.pagination) ELIPS.pagination.render('pmRowsPager', paged.pagination, function (next) {
            pmPage = next;
            renderRows();
        });
        var group = '';
        $('pmRows').innerHTML = visible.map(function (f) {
            var html = '';
            if (f.group !== group) {
                group = f.group;
                html += '<tr class="pm-group"><th colspan="5" scope="colgroup">' + esc(group) + '</th><th class="pm-all"></th></tr>';
            }
            var have = draft[current][f.key];
            var changed = sorted(have).join() !== sorted(data.matrix[current][f.key]).join();
            html += '<tr data-key="' + f.key + '"' + (changed ? ' class="is-changed"' : '') + '>'
                + '<th scope="row"><span>' + esc(f.label) + '</span><small>' + esc(f.hint) + '</small></th>';
            html += ACTIONS.map(function (a) {
                if (f.actions.indexOf(a) === -1) return '<td><span class="pm-na" title="Tidak ada aktivitas ini">&ndash;</span></td>';
                return '<td><label class="pm-check"><input type="checkbox" data-action="' + a + '"'
                    + (have.indexOf(a) !== -1 ? ' checked' : '')
                    + ' aria-label="' + LABELS[a] + ' ' + esc(f.label) + '"></label></td>';
            }).join('');
            html += '<td class="pm-all"><label class="pm-check"><input type="checkbox" data-action="all"'
                + (have.length === f.actions.length ? ' checked' : '')
                + ' aria-label="Semua aktivitas ' + esc(f.label) + '"></label></td></tr>';
            return html;
        }).join('');

        // Kotak "Semua" setengah tercentang bila hanya sebagian yang dipilih.
        Array.prototype.forEach.call($('pmRows').querySelectorAll('input[data-action="all"]'), function (box) {
            var key = box.closest('tr').getAttribute('data-key');
            var n = draft[current][key].length;
            box.indeterminate = n > 0 && n < feature(key).actions.length;
        });
    }

    function renderStatus() {
        var info = data.divisions.filter(function (d) { return d.key === current; })[0];
        var meta = info.members + ' karyawan aktif';
        if (info.updatedAt) {
            meta += ' · diubah ' + new Date(info.updatedAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })
                + ' WIB' + (info.updatedBy ? ' oleh ' + info.updatedBy : '');
        } else {
            meta += ' · masih memakai akses awal';
        }
        $('pmMeta').textContent = meta;

        var n = changedCount(current);
        $('pmStatus').textContent = n ? n + ' fitur berubah, belum disimpan' : 'Tidak ada perubahan';
        $('pmSave').disabled = !n;
        $('pmCancel').disabled = !n;
        $('pmDefault').disabled = data.features.every(function (f) {
            return sorted(draft[current][f.key]).join() === sorted(data.defaults[current][f.key]).join();
        });
    }

    function render() {
        renderTabs();
        renderRows();
        renderStatus();
    }

    // ---------- Aksi ----------

    $('pmRows').addEventListener('change', function (e) {
        var box = e.target.closest('input[data-action]');
        if (!box) return;
        var key = box.closest('tr').getAttribute('data-key');
        var action = box.getAttribute('data-action');
        var have = draft[current][key].slice();

        if (action === 'all') {
            have = box.checked ? feature(key).actions.slice() : [];
        } else if (box.checked) {
            have.push(action);
            // Tambah/Ubah/Hapus butuh Lihat.
            if (action !== 'view' && have.indexOf('view') === -1) have.push('view');
        } else {
            have = action === 'view' ? [] : have.filter(function (a) { return a !== action; });
        }
        draft[current][key] = sorted(have);
        render();

        var again = $('pmRows').querySelector('tr[data-key="' + key + '"] input[data-action="' + action + '"]');
        if (again) again.focus({ preventScroll: true });
    });

    $('pmTabs').addEventListener('click', function (e) {
        var tab = e.target.closest('[data-div]');
        if (!tab) return;
        current = tab.getAttribute('data-div');
        render();
    });

    $('pmDefault').addEventListener('click', function () {
        draft[current] = clone(data.defaults[current]);
        render();
    });

    $('pmCancel').addEventListener('click', function () {
        draft[current] = clone(data.matrix[current]);
        render();
    });

    $('pmSave').addEventListener('click', function () {
        var button = $('pmSave');
        button.disabled = true;
        var result = ELIPS.api.call('permission.save', { division: current, matrix: draft[current] });
        if (!result.ok) {
            setError(result.message || 'Gagal menyimpan hak akses.');
            button.disabled = false;
            return;
        }
        setError('');
        // Segarkan hanya divisi ini; perubahan belum disimpan di divisi lain tetap ada.
        var fresh = ELIPS.api.call('permission.get', {});
        if (fresh.ok) {
            data = fresh.data;
            draft[current] = clone(data.matrix[current]);
        }
        render();
        ELIPS.toast(result.message);
    });

    window.addEventListener('beforeunload', function (e) {
        if (!anyDirty()) return;
        e.preventDefault();
        e.returnValue = '';
    });

    load();
});