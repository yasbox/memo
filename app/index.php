<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Personal URL Memo</title>
    <link rel="stylesheet" href="assets/style.css">
</head>
<body>
    <div class="app-container">
        <header class="app-header">
            <div class="header-content">
                <h1 class="app-title">Memo</h1>
                <p class="app-subtitle">Personal URL Memo</p>
            </div>
        </header>

        <main class="main-content">
            <!-- 一覧 -->
            <div class="notes-container">
                <div id="notesList" class="notes-list">
                    <div class="loading-state">
                        <div class="spinner"></div>
                        <p>読み込み中...</p>
                    </div>
                </div>
            </div>
        </main>

        <!-- フローティングアクションボタン -->
        <button class="fab" id="addButton" aria-label="追加">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
        </button>

        <!-- モーダル -->
        <div class="modal-overlay" id="modalOverlay">
            <div class="modal-container">
                <div class="modal-header">
                    <h2 class="modal-title">新規登録</h2>
                    <button class="modal-close" id="modalClose" aria-label="閉じる">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="noteForm" enctype="multipart/form-data">
                        <div class="form-group">
                            <label for="title" class="form-label">タイトル <span class="optional">（任意）</span></label>
                            <input type="text" id="title" name="title" class="form-input" placeholder="タイトルを入力">
                        </div>

                        <div class="form-group">
                            <label for="content" class="form-label">URLまたはテキスト</label>
                            <textarea id="content" name="content" class="form-textarea" rows="4" placeholder="URLまたはテキストを入力"></textarea>
                            <p class="form-hint">URL形式の場合は自動的にリンクになります</p>
                        </div>

                        <div class="form-divider">
                            <span>または</span>
                        </div>

                        <div class="form-group" id="imageGroup">
                            <label for="file" class="form-label">ファイル</label>
                            <div class="file-input-wrapper" id="dropZone">
                                <input type="file" id="file" name="file" class="form-file">
                                <label for="file" class="file-input-label">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                        <polyline points="17 8 12 3 7 8"></polyline>
                                        <line x1="12" y1="3" x2="12" y2="15"></line>
                                    </svg>
                                    <span id="dropZoneText">ファイルを選択またはドラッグ&ドロップ</span>
                                </label>
                            </div>
                        </div>

                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" id="cancelButton">キャンセル</button>
                            <button type="submit" class="btn btn-primary">
                                <span>登録</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <script src="assets/app.js"></script>
</body>
</html>
