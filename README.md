# Memo

シンプルなメモ帳アプリ（DBなし / PHP+JavaScript / Basic認証）

## 機能

- URLまたはテキストを登録（URL形式は自動的にリンク化）
- ファイルアップロード対応（ドラッグ&ドロップ可）
- 一覧表示・削除
- レスポンシブデザイン

## セットアップ

### 前提条件

- Docker Desktop

### 起動方法

```bash
docker-compose up -d --build
```

ブラウザで `http://localhost:8080` にアクセス

**デフォルト認証情報:**
- ユーザー名: `admin`
- パスワード: `password`

### パスワード変更

```bash
docker run --rm httpd:2.4 htpasswd -nbB admin 新しいパスワード > htpasswd
docker-compose restart
```

### 停止方法

```bash
docker-compose down
```

## 技術スタック

- PHP 8.2
- Apache
- JavaScript（依存なし）
- JSONファイル保存（DBなし）
