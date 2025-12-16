<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/utils.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed', 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$id = $input['id'] ?? '';
$title = trim($input['title'] ?? '');
$type = $input['type'] ?? '';
$content = trim($input['content'] ?? '');

if (empty($id)) {
    sendError('ID is required');
}

// 種別チェック
if (!in_array($type, ['content', 'image'])) {
    sendError('Invalid type');
}

$notes = loadNotes();
$found = false;
$noteIndex = null;

// ノートを検索
foreach ($notes as $index => $note) {
    if ($note['id'] === $id) {
        $found = true;
        $noteIndex = $index;
        break;
    }
}

if (!$found) {
    sendError('Note not found', 400);
}

// 画像タイプは編集不可
if ($notes[$noteIndex]['type'] === 'image') {
    sendError('Image type notes cannot be edited');
}

// バリデーション
if ($type === 'content') {
    if (empty($content)) {
        sendError('Content is required');
    }
    
    // URL形式の場合は検証
    if (validateUrl($content)) {
        // URLとして保存
    } else {
        // テキストとして保存
    }
}

// ノートを更新
$notes[$noteIndex]['title'] = $title ?: null;
$notes[$noteIndex]['content'] = $content;
$notes[$noteIndex]['updated_at'] = date('c');

if (!saveNotes($notes)) {
    sendError('Failed to update note');
}

sendSuccess($notes[$noteIndex]);

