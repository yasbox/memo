<?php
require_once __DIR__ . '/config.php';

/**
 * JSONファイルを読み込む
 */
function loadNotes() {
    if (!file_exists(NOTES_FILE)) {
        return [];
    }
    
    $content = file_get_contents(NOTES_FILE);
    if ($content === false) {
        return [];
    }
    
    $data = json_decode($content, true);
    return is_array($data) ? $data : [];
}

/**
 * JSONファイルに保存する（ファイルロック使用）
 */
function saveNotes($notes) {
    $tempFile = NOTES_FILE . '.tmp';
    
    // テンポラリファイルに書き込み
    $fp = fopen($tempFile, 'w');
    if (!$fp) {
        return false;
    }
    
    if (flock($fp, LOCK_EX)) {
        fwrite($fp, json_encode($notes, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
        flock($fp, LOCK_UN);
        fclose($fp);
        
        // アトミックにリネーム
        return rename($tempFile, NOTES_FILE);
    }
    
    fclose($fp);
    return false;
}

/**
 * IDを生成
 */
function generateId() {
    $date = date('Ymd_His');
    $random = bin2hex(random_bytes(4));
    return $date . '_' . $random;
}

/**
 * HTMLエスケープ
 */
function h($str) {
    return htmlspecialchars($str, ENT_QUOTES, 'UTF-8');
}

/**
 * URL検証
 */
function validateUrl($url) {
    if (empty($url)) {
        return false;
    }
    
    if (!filter_var($url, FILTER_VALIDATE_URL)) {
        return false;
    }
    
    $parsed = parse_url($url);
    if (!isset($parsed['scheme'])) {
        return false;
    }
    
    return in_array(strtolower($parsed['scheme']), ['http', 'https']);
}

