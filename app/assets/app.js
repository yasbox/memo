// API エンドポイント
const API_BASE = '/api';

// DOM要素
const noteForm = document.getElementById('noteForm');
const titleInput = document.getElementById('title');
const contentInput = document.getElementById('content');
const fileInput = document.getElementById('file');
const notesList = document.getElementById('notesList');
const addButton = document.getElementById('addButton');
const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');
const cancelButton = document.getElementById('cancelButton');
const modalTitle = document.querySelector('.modal-title');

// 編集モード管理
let editingNoteId = null;
let allNotes = [];

// URL判定関数
function isValidUrl(string) {
    try {
        const url = new URL(string.trim());
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

// モーダルの開閉
function openModal(noteId = null) {
    // 引数がイベントオブジェクトの場合は無視（新規登録時はnullを渡す）
    if (noteId && typeof noteId === 'object' && noteId.target) {
        noteId = null; // 新規登録モードとして扱う
    }
    
    editingNoteId = noteId;
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    if (noteId && typeof noteId === 'string') {
        // 編集モード
        modalTitle.textContent = '編集';
        const note = allNotes.find(n => n.id === noteId);
        if (note) {
            titleInput.value = note.title || '';
            if (note.type === 'content') {
                contentInput.value = note.content || '';
                contentInput.style.display = 'block';
                const formDivider = document.querySelector('.form-divider');
                if (formDivider) {
                    formDivider.style.display = 'block';
                }
                const imageGroup = document.getElementById('imageGroup');
                if (imageGroup) {
                    imageGroup.style.display = 'none';
                }
            } else {
                // 画像タイプは編集不可（contentのみ編集可能）
                contentInput.value = '';
                contentInput.style.display = 'none';
                const formDivider = document.querySelector('.form-divider');
                if (formDivider) {
                    formDivider.style.display = 'none';
                }
                const imageGroup = document.getElementById('imageGroup');
                if (imageGroup) {
                    imageGroup.style.display = 'none';
                }
            }
        }
    } else {
        // 新規登録モード
        modalTitle.textContent = '新規登録';
        noteForm.reset();
        contentInput.style.display = 'block';
        const formDivider = document.querySelector('.form-divider');
        if (formDivider) {
            formDivider.style.display = 'block';
        }
        const imageGroup = document.getElementById('imageGroup');
        if (imageGroup) {
            imageGroup.style.display = 'block';
        }
    }
    
    // 最初の入力にフォーカス
    setTimeout(() => {
        titleInput.focus();
    }, 100);
}

function closeModal() {
    editingNoteId = null;
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
    noteForm.reset();
    
    // ドロップゾーンの表示をリセット
    const dropZone = document.getElementById('dropZone');
    if (dropZone) {
        dropZone.classList.remove('drag-over');
    }
    const dropZoneText = document.getElementById('dropZoneText');
    if (dropZoneText) {
        dropZoneText.textContent = 'ファイルを選択またはドラッグ&ドロップ';
    }
    
    // 要素が存在する場合のみスタイルを変更
    if (contentInput) {
        contentInput.style.display = 'block';
    }
    const formDivider = document.querySelector('.form-divider');
    if (formDivider) {
        formDivider.style.display = 'block';
    }
    const imageGroup = document.getElementById('imageGroup');
    if (imageGroup) {
        imageGroup.style.display = 'none';
    }
}

addButton.addEventListener('click', () => openModal());
modalClose.addEventListener('click', closeModal);
cancelButton.addEventListener('click', closeModal);

// 画像ドラッグアンドドロップ機能
const dropZone = document.getElementById('dropZone');
const dropZoneText = document.getElementById('dropZoneText');

if (dropZone && fileInput) {
    // ドラッグオーバー時の処理
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    // ドラッグオーバー時のハイライト
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.add('drag-over');
        }, false);
    });

    // ドラッグリーブ時のハイライト解除
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.remove('drag-over');
        }, false);
    });

    // ドロップ時の処理
    dropZone.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;

        if (files.length > 0) {
            const file = files[0];
            // FileListをDataTransferで作成してinputに設定
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(file);
            fileInput.files = dataTransfer.files;
            
            // ファイル名を表示
            if (dropZoneText) {
                dropZoneText.textContent = file.name;
            }
        }
    }
}

// ファイル選択時の処理
if (fileInput) {
    fileInput.addEventListener('change', function(e) {
        if (e.target.files && e.target.files.length > 0) {
            if (dropZoneText) {
                dropZoneText.textContent = e.target.files[0].name;
            }
        } else {
            if (dropZoneText) {
                dropZoneText.textContent = 'ファイルを選択またはドラッグ&ドロップ';
            }
        }
    });
}

// モーダル外クリックで閉じる
modalOverlay.addEventListener('click', function(e) {
    if (e.target === modalOverlay) {
        closeModal();
    }
});

// ESCキーで閉じる
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
        closeModal();
    }
});

// ファイル選択時の表示は既にfileInputのイベントリスナーで処理済み

// フォーム送信
noteForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const submitButton = this.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    submitButton.disabled = true;
    
    if (editingNoteId) {
        // 編集モード
        submitButton.innerHTML = '<span>更新中...</span>';
        
        const title = titleInput.value.trim();
        const content = contentInput.value.trim();
        
        // バリデーション
        if (!content) {
            alert('URL/テキストを入力してください');
            submitButton.disabled = false;
            submitButton.innerHTML = originalText;
            return;
        }
        
        try {
            const url = `${API_BASE}/update.php`;
            const requestData = {
                id: editingNoteId,
                title: title,
                type: 'content',
                content: content
            };
            
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.ok) {
                closeModal();
                await loadNotes();
                showNotification('更新しました', 'success');
            } else {
                alert('エラー: ' + result.error);
            }
        } catch (error) {
            alert('エラーが発生しました: ' + error.message);
        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML = originalText;
        }
    } else {
        // 新規登録モード
        submitButton.innerHTML = '<span>登録中...</span>';
        
        const content = contentInput.value.trim();
        const hasFile = fileInput.files && fileInput.files.length > 0;
        
        // バリデーション
        if (!content && !hasFile) {
            alert('URL/テキストまたはファイルを入力してください');
            submitButton.disabled = false;
            submitButton.innerHTML = originalText;
            return;
        }
        
        const formData = new FormData();
        const title = titleInput.value.trim();
        
        if (title) {
            formData.append('title', title);
        }
        
        if (hasFile) {
            const file = fileInput.files[0];
            // 画像の場合は'image'、それ以外は'file'として送信
            const fileType = file.type.startsWith('image/') ? 'image' : 'file';
            formData.append('type', fileType);
            if (fileType === 'image') {
                formData.append('image', file);
            } else {
                formData.append('file', file);
            }
        } else {
            formData.append('type', 'content');
            formData.append('content', content);
        }
        
        try {
            const url = `${API_BASE}/create.php`;
            const response = await fetch(url, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || `HTTP error! status: ${response.status}`);
            }
            
            if (result.ok) {
                closeModal();
                await loadNotes();
                showNotification('登録しました', 'success');
            } else {
                alert('エラー: ' + (result.error || '不明なエラー'));
            }
        } catch (error) {
            alert('エラーが発生しました: ' + error.message);
        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML = originalText;
        }
    }
});

// ノート一覧を読み込む
async function loadNotes() {
    try {
        notesList.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>読み込み中...</p>
            </div>
        `;
        
        const response = await fetch(`${API_BASE}/list.php`);
        const result = await response.json();
        
        if (result.ok) {
            displayNotes(result.data);
        } else {
            notesList.innerHTML = `<div class="error">エラー: ${escapeHtml(result.error)}</div>`;
        }
    } catch (error) {
        notesList.innerHTML = `<div class="error">エラーが発生しました: ${escapeHtml(error.message)}</div>`;
    }
}

// ノートを表示
function displayNotes(notes) {
    allNotes = notes; // 編集用に保存
    
    if (notes.length === 0) {
        notesList.innerHTML = '<div class="empty">ノートがありません</div>';
        return;
    }
    
    notesList.innerHTML = notes.map(note => createNoteElement(note)).join('');
    
    // 削除ボタンと編集ボタンのイベントリスナーを設定
    notes.forEach(note => {
        const noteId = note.id; // クロージャーで確実にIDを保持
        
        const deleteBtn = document.getElementById(`delete-${noteId}`);
        if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();
                deleteNote(noteId);
            });
            deleteBtn.addEventListener('mousedown', (e) => {
                e.stopPropagation();
            });
        }
        
        const editBtn = document.getElementById(`edit-${noteId}`);
        if (editBtn) {
            editBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();
                openModal(noteId);
            });
            editBtn.addEventListener('mousedown', (e) => {
                e.stopPropagation();
            });
        }
    });
    
    // ドラッグ&ドロップのイベントリスナーを設定
    setupDragAndDrop();
}

// ノート要素を作成
function createNoteElement(note) {
    let content = '';
    
    if (note.type === 'image' && note.image) {
        content = `<a href="${escapeHtml(note.image.path)}" target="_blank" rel="noopener noreferrer" class="note-image-link"><img src="${escapeHtml(note.image.path)}" alt="" class="note-image" loading="lazy"></a>`;
    } else if (note.type === 'file' && note.file) {
        const fileName = escapeHtml(note.file.original_name || 'ファイル');
        const fileSize = note.file.size ? ` (${formatFileSize(note.file.size)})` : '';
        content = `<a href="${escapeHtml(note.file.path)}" target="_blank" rel="noopener noreferrer" class="note-file-link" download>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            <span>${fileName}${fileSize}</span>
        </a>`;
    } else if (note.type === 'content' && note.content) {
        const contentText = escapeHtml(note.content);
        if (isValidUrl(note.content)) {
            content = `<a href="${escapeHtml(note.content)}" target="_blank" rel="noopener noreferrer" class="note-link">${contentText}</a>`;
        } else {
            // テキストを省略表示（最大5行、約250文字）
            const truncatedText = contentText.length > 250 ? contentText.substring(0, 250) + '...' : contentText;
            // JSON.stringifyでエスケープしてdata属性に保存
            const contentJson = JSON.stringify(note.content);
            content = `<a href="#" class="text-content-link" data-content-id="${note.id}" onclick="event.preventDefault(); openTextContentById('${note.id}'); return false;">
                <div class="text-content">${truncatedText.replace(/\n/g, '<br>')}</div>
            </a>`;
        }
    }
    
    const title = note.title ? escapeHtml(note.title) : '';
    const displayTitle = title ? `<div class="note-title">${title}</div>` : '';
    
    const editButton = note.type === 'content' ? `
        <button class="note-edit" id="edit-${note.id}" aria-label="編集">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
        </button>
    ` : '';
    
    return `
        <div class="note-item" data-id="${note.id}" draggable="true">
            <div class="note-actions-top">
                ${editButton}
                <button class="note-delete" id="delete-${note.id}" aria-label="削除">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            ${displayTitle}
            <div class="note-content">${content}</div>
        </div>
    `;
}

// ノートを削除
async function deleteNote(id) {
    if (!confirm('このノートを削除しますか？')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/delete.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: id })
        });
        
        const result = await response.json();
        
        if (result.ok) {
            // 一覧を再読み込み
            await loadNotes();
            showNotification('削除しました', 'success');
        } else {
            alert('エラー: ' + result.error);
        }
    } catch (error) {
        alert('エラーが発生しました: ' + error.message);
    }
}

// 通知表示（シンプルな実装）
function showNotification(message, type = 'info') {
    // 簡単な実装（必要に応じて拡張可能）
}

// ドラッグ&ドロップの設定
let draggedElement = null;
let draggedOverElement = null;

function setupDragAndDrop() {
    const items = document.querySelectorAll('.note-item');
    
    items.forEach(item => {
        // ドラッグ開始
        item.addEventListener('dragstart', function(e) {
            // 削除ボタン、編集ボタン、リンク、画像からのドラッグは無視
            if (e.target.closest('.note-delete') || 
                e.target.closest('.note-edit') ||
                e.target.closest('.note-actions-top') ||
                e.target.closest('a') || 
                e.target.closest('img')) {
                e.preventDefault();
                return false;
            }
            draggedElement = this;
            this.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/html', this.innerHTML);
        });
        
        // ドラッグ終了
        item.addEventListener('dragend', function(e) {
            this.classList.remove('dragging');
            // ドロップゾーンのハイライトをクリア
            document.querySelectorAll('.note-item').forEach(el => {
                el.classList.remove('drag-over');
            });
        });
        
        // ドラッグオーバー（他の要素の上に来た時）
        item.addEventListener('dragover', function(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            
            if (draggedElement && draggedElement !== this) {
                this.classList.add('drag-over');
                draggedOverElement = this;
            }
        });
        
        // ドラッグリーブ（他の要素から離れた時）
        item.addEventListener('dragleave', function(e) {
            this.classList.remove('drag-over');
        });
        
        // ドロップ
        item.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            
            if (draggedElement && draggedElement !== this) {
                const allItems = Array.from(document.querySelectorAll('.note-item'));
                const draggedIndex = allItems.indexOf(draggedElement);
                const targetIndex = allItems.indexOf(this);
                
                if (draggedIndex < targetIndex) {
                    this.parentNode.insertBefore(draggedElement, this.nextSibling);
                } else {
                    this.parentNode.insertBefore(draggedElement, this);
                }
                
                // 順序を保存
                saveOrder();
            }
        });
    });
}

// 順序を保存
async function saveOrder() {
    const items = Array.from(document.querySelectorAll('.note-item'));
    const order = items.map(item => item.dataset.id);
    
    if (order.length === 0) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/reorder.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ order: order })
        });
        
        const result = await response.json();
        
        if (!result.ok) {
            alert('順序の保存に失敗しました。ページを再読み込みします。');
            await loadNotes();
        }
    } catch (error) {
        alert('順序の保存中にエラーが発生しました。ページを再読み込みします。');
        await loadNotes();
    }
}

// ファイルサイズをフォーマット
function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// HTMLエスケープ
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// テキストコンテンツを別タブで開く（IDから取得）
function openTextContentById(noteId) {
    const note = allNotes.find(n => n.id === noteId);
    if (note && note.type === 'content' && note.content) {
        openTextContent(note.content);
    }
}

// テキストコンテンツを別タブで開く
function openTextContent(text) {
    const newWindow = window.open('', '_blank');
    if (newWindow) {
        newWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>テキスト内容</title>
                <style>
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
                        line-height: 1.6;
                        color: #111827;
                        background: #f3f4f6;
                        padding: 40px 20px;
                        margin: 0;
                        max-width: 800px;
                        margin: 0 auto;
                    }
                    pre {
                        background: #ffffff;
                        padding: 24px;
                        border-radius: 8px;
                        border: 1px solid #e5e7eb;
                        white-space: pre-wrap;
                        word-wrap: break-word;
                        font-size: 15px;
                        line-height: 1.7;
                        box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
                    }
                </style>
            </head>
            <body>
                <pre>${escapeHtml(text)}</pre>
            </body>
            </html>
        `);
        newWindow.document.close();
    }
}

// 初期読み込み
loadNotes();
