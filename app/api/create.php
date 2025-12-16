<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/utils.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed', 405);
}

$type = $_POST['type'] ?? '';
$title = trim($_POST['title'] ?? '');
$content = trim($_POST['content'] ?? '');

// 種別チェック
if (!in_array($type, ['content', 'image', 'file'])) {
    sendError('Invalid type');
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
} elseif ($type === 'image' || $type === 'file') {
    $fileKey = $type === 'image' ? 'image' : 'file';
    if (!isset($_FILES[$fileKey])) {
        sendError('File is required');
    }
    
    if ($_FILES[$fileKey]['error'] !== UPLOAD_ERR_OK) {
        $errorMessages = [
            UPLOAD_ERR_INI_SIZE => 'File size exceeds server limit',
            UPLOAD_ERR_FORM_SIZE => 'File size exceeds form limit',
            UPLOAD_ERR_PARTIAL => 'File upload was partial',
            UPLOAD_ERR_NO_FILE => 'No file was uploaded',
            UPLOAD_ERR_NO_TMP_DIR => 'Missing temporary folder',
            UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk',
            UPLOAD_ERR_EXTENSION => 'File upload stopped by extension'
        ];
        $errorCode = $_FILES[$fileKey]['error'];
        $errorMessage = $errorMessages[$errorCode] ?? 'File upload failed (error code: ' . $errorCode . ')';
        sendError($errorMessage);
    }
    
    $file = $_FILES[$fileKey];
    
    // サイズチェック
    if ($file['size'] > MAX_FILE_SIZE) {
        $maxSizeMB = round(MAX_FILE_SIZE / 1024 / 1024, 1);
        $fileSizeMB = round($file['size'] / 1024 / 1024, 1);
        sendError("ファイルサイズが大きすぎます。最大{$maxSizeMB}MBまでアップロード可能です（現在: {$fileSizeMB}MB）");
    }
    
    // MIMEタイプチェック
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mimeType = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
    
    // 禁止されたMIMEタイプをチェック
    if (in_array($mimeType, FORBIDDEN_MIME_TYPES)) {
        sendError('このファイルタイプはアップロードできません');
    }
    
    // 拡張子を取得（元のファイル名から）
    $originalName = $file['name'];
    $ext = pathinfo($originalName, PATHINFO_EXTENSION);
    if (empty($ext)) {
        // MIMEタイプから拡張子を推測
        $mimeToExt = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            'image/gif' => 'gif',
            'application/pdf' => 'pdf',
            'application/zip' => 'zip',
            'text/plain' => 'txt',
            'text/csv' => 'csv',
            'application/vnd.ms-excel' => 'xls',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' => 'xlsx',
            'application/msword' => 'doc',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx'
        ];
        $ext = $mimeToExt[$mimeType] ?? 'bin';
    }
}

// ID生成
$id = generateId();
$now = date('c');

// ファイルアップロード処理
$fileData = null;
if ($type === 'image' || $type === 'file') {
    $filename = $id . '.' . $ext;
    $uploadPath = UPLOADS_DIR . $filename;
    
    if (!move_uploaded_file($file['tmp_name'], $uploadPath)) {
        sendError('Failed to save file');
    }
    
    $fileData = [
        'path' => '/uploads/' . $filename,
        'original_name' => $file['name'],
        'mime' => $mimeType,
        'size' => $file['size']
    ];
}

// ノート作成
$note = [
    'id' => $id,
    'type' => $type,
    'title' => $title ?: null,
    'content' => $type === 'content' ? $content : null,
    'image' => ($type === 'image') ? $fileData : null, // 後方互換性のため
    'file' => ($type === 'file') ? $fileData : null,
    'created_at' => $now,
    'updated_at' => $now
];

// 保存
$notes = loadNotes();
// 新しいノートを先頭に追加（新しい順を維持）
array_unshift($notes, $note);

if (!saveNotes($notes)) {
    // ファイルをアップロード済みの場合は削除
    if ($fileData) {
        @unlink(UPLOADS_DIR . $filename);
    }
    sendError('Failed to save note');
}

sendSuccess($note);
