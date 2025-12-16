<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/utils.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed', 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$id = $input['id'] ?? $_POST['id'] ?? '';

if (empty($id)) {
    sendError('ID is required');
}

$notes = loadNotes();
$found = false;
$filePath = null;

foreach ($notes as $key => $note) {
    if ($note['id'] === $id) {
        // ファイルの場合はファイルパスを保存
        if ($note['type'] === 'image' && isset($note['image']['path'])) {
            $filePath = str_replace('/uploads/', UPLOADS_DIR, $note['image']['path']);
        } elseif ($note['type'] === 'file' && isset($note['file']['path'])) {
            $filePath = str_replace('/uploads/', UPLOADS_DIR, $note['file']['path']);
        }
        
        unset($notes[$key]);
        $found = true;
        break;
    }
}

if (!$found) {
    sendError('Note not found', 404);
}

// インデックスを再設定
$notes = array_values($notes);

if (!saveNotes($notes)) {
    sendError('Failed to delete note');
}

// ファイルを削除
if ($filePath && file_exists($filePath)) {
    @unlink($filePath);
}

sendSuccess(['id' => $id]);

