<?php
// 設定ファイル
define('DATA_DIR', __DIR__ . '/../data/');
define('UPLOADS_DIR', __DIR__ . '/../uploads/');
define('NOTES_FILE', DATA_DIR . 'notes.json');
define('MAX_FILE_SIZE', 1024 * 1024 * 1024); // 1GB

// 禁止されたMIMEタイプ（セキュリティのため）
define('FORBIDDEN_MIME_TYPES', [
    'application/x-php',
    'application/x-executable',
    'application/x-sharedlib',
    'application/x-msdownload',
    'application/x-msdos-program',
    'application/x-msi',
    'application/x-ms-shortcut',
    'application/x-shellscript',
    'text/x-php',
    'text/x-shellscript'
]);

// JSONレスポンスヘッダー
header('Content-Type: application/json; charset=utf-8');

// エラーハンドリング
function sendError($message, $code = 400) {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

function sendSuccess($data = null) {
    echo json_encode(['ok' => true, 'data' => $data], JSON_UNESCAPED_UNICODE);
    exit;
}

