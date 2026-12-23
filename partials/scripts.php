<script src="<?= asset('js/pagination.js') ?>"></script>
<?php foreach (elips_script_list($page) as $name): ?>
    <script src="<?= asset('js/' . $name . '.js') ?>"></script>
<?php endforeach; ?>
