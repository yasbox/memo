<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/utils.php';

$notes = loadNotes();

// 並び順を保持（JSONファイルの順序をそのまま返す）
// インデックスを再設定
$notes = array_values($notes);

sendSuccess($notes);

