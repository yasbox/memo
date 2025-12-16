<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/utils.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed', 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$order = $input['order'] ?? [];

if (empty($order) || !is_array($order)) {
    sendError('Order array is required');
}

$notes = loadNotes();

// IDをキーとしたマップを作成
$notesMap = [];
foreach ($notes as $note) {
    $notesMap[$note['id']] = $note;
}

// 指定された順序でノートを再構築
$reorderedNotes = [];
foreach ($order as $id) {
    if (isset($notesMap[$id])) {
        $reorderedNotes[] = $notesMap[$id];
        unset($notesMap[$id]);
    }
}

// 残りのノート（順序に含まれていないもの）を追加
foreach ($notesMap as $note) {
    $reorderedNotes[] = $note;
}

if (!saveNotes($reorderedNotes)) {
    sendError('Failed to save order');
}

sendSuccess(['order' => $order]);

