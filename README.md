# FauxSearch
となりの世界のインターネット - Google風フェイク検索エンジン

FauxSearchは、Google風のUIで完全にAI生成されたフェイクコンテンツを提供する芸術作品です。検索結果からリンク先ページまで、すべてが瞬時にAIによって生成されます。

## 🎯 プロジェクト概要

- **コンセプト**: Google風検索体験をフェイクで置き換え、情報信頼性・生成AI・検索汚染を批評的に味わう
- **技術スタック**: 
  - Frontend: Nuxt 3 (CSR) + Vue 3
  - Backend: Cloudflare Workers + Hono
  - AI: Gemini 2.5 Flash-Lite (Cloudflare AI Gateway経由)
  - 画像生成: Gemini 2.0 Flash Preview

## 🏗️ プロジェクト構造

```
another-internet/
├── frontend/          # Nuxt CSRアプリ
│   ├── pages/         # ルーティング（index, search, page）
│   ├── components/    # Google風UIコンポーネント
│   ├── assets/css/    # スタイル
│   └── layouts/       # レイアウト
├── backend/           # Cloudflare Workers API
│   ├── src/           # Hono API実装
│   │   ├── index.ts   # メインアプリ
│   │   ├── routes.ts  # APIルート
│   │   ├── ai-client.ts # AI統合
│   │   └── middleware.ts # ミドルウェア
│   └── wrangler.toml  # Workers設定
└── shared/            # 共通型定義
    └── types.ts
```

## 🚀 開発環境セットアップ

### 前提条件
- Bun >= 1.0
- Node.js >= 18
- Cloudflare account
- Google Gemini API key

### 1. 依存関係のインストール

```bash
# プロジェクトルートで
bun install

# フロントエンド
cd frontend && bun install

# バックエンド
cd ../backend && bun install
```

### 2. 環境変数の設定

**backend/wrangler.toml** を編集:
```toml
[vars]
AI_GATEWAY_URL = "https://gateway.ai.cloudflare.com/v1/YOUR_ACCOUNT_ID/YOUR_GATEWAY_ID/google-ai-studio"

# Smart Placement設定 (最適なエッジロケーション自動選択)
[placement]
mode = "smart"
```

Gemini API keyをsecretsに設定:
```bash
cd backend
wrangler secret put GEMINI_KEY
# プロンプトでAPIキーを入力
```

### 3. Cloudflare AI Gatewayの設定

1. Cloudflareダッシュボードで AI Gateway を作成
2. Provider: Google AI Studio を選択
3. キャッシュ設定: TTL 30日（2,592,000秒）
4. Gateway URLをwrangler.tomlに設定
   - 形式: `https://gateway.ai.cloudflare.com/v1/YOUR_ACCOUNT_ID/YOUR_GATEWAY_ID/google-ai-studio`
   - **重要**: URLに `/v1/` パスが含まれていることを確認

### 4. 開発サーバーの起動

```bash
# 両方のサーバーを同時起動
bun run dev

# または個別に起動
bun run dev:frontend  # localhost:3000
bun run dev:backend   # localhost:8787
```

## 📦 本番デプロイ

### 1. バックエンドのデプロイ

```bash
cd backend
wrangler deploy
```

### 2. フロントエンドのビルド・デプロイ

```bash
cd frontend
# API_BASE_URLを本番URLに設定
echo "API_BASE_URL=https://your-worker.your-subdomain.workers.dev" > .env
bun run build
```

生成された`dist/`フォルダをCloudflare Pages等にデプロイ

## 🔧 設定

### AI Generation Parameters
- **Text Model**: gemini-2.5-flash-lite
- **Image Model**: gemini-2.0-flash-preview-image-generation  
- **Temperature**: 0.7 (創造性と一貫性のバランス)
- **Top-P**: 0.9
- **Top-K**: 40
- **Cache TTL**: 30日

### Security Features
- XSS対策 (CSP meta tag embedded in generated HTML)
- CORS設定
- Request logging with R2 storage
- Rate limiting (AI Gateway)
- Enhanced error handling for API failures

## 📊 API仕様

### POST /search
```json
{
  "query": "検索クエリ",
  "n": 8
}
```

Response:
```json
{
  "results": [
    {
      "title": "記事タイトル",
      "snippet": "要約（160文字以内）",
      "pseudoUrl": "https://example.com/path",
      "publishedAt": "2025-08-02T10:00:00Z"
    }
  ]
}
```

### POST /page
```json
{
  "query": "元の検索クエリ",
  "idx": 2
}
```

Response:
```json
{
  "html": "<!DOCTYPE html>..."
}
```

### GET /imgen
AI画像生成エンドポイント（Gemini 2.0 Flash Preview使用）
```
GET /imgen?prompt=URL_ENCODED_DESCRIPTION
```

Response:
- Content-Type: image/png
- 生成された画像のバイナリデータ

## ⚠️ 倫理的配慮

- すべてのコンテンツは完全に架空です
- フッターに「自動生成・架空の情報」を明記
- 教育・芸術目的の作品です
- 本物の検索エンジンとしての使用は意図していません

## 📋 最新仕様確認・修正履歴

### 2025-08-04: Smart Placement・画像生成機能統合
以下の新機能・改善を実施:

1. **Smart Placement対応**: Cloudflare Workers Smart Placementを有効化
   - 最適なエッジロケーションの自動選択
   - レスポンス速度とユーザー体験の向上
2. **AI画像生成機能**: Gemini 2.0 Flash Preview完全統合
   - `/imgen` エンドポイント追加
   - 外部サービス依存を排除し、完全自前実装
   - 検索結果・記事内画像の品質向上
3. **プロンプト最適化**: より自然な日本語コンテンツ生成
4. **レスポンシブ対応強化**: UIの改善とモバイル対応向上

### 2025-08-02: o3による技術仕様検証・修正
以下の重要な修正を実施:

1. **エンドポイントURL修正**: `/models/...` → `/v1/models/...`
2. **認証ヘッダー修正**: `Authorization: Bearer` → `x-goog-api-key`
3. **GenerationConfig修正**: `response_mime_type` → `responseMimeType` (camelCase)
4. **エラーハンドリング強化**: 
   - SERVICE_PROVISIONING エラー対応
   - RATE_LIMIT エラー対応（Retry-After処理）
   - PRECONDITION_ERROR 詳細分類
5. **セキュリティ強化**: CSPをHTML生成時のmeta tagに埋め込み

### レートリミット情報
- **Free Tier**: 15 RPM / 1,000 RPD / 250k TPM
- **有料Tier**: より高い制限値に拡張可能
- **最大トークン**: 入力 1,048,576 / 出力 65,536

## 🐛 トラブルシューティング

### よくある問題

1. **SERVICE_PROVISIONING**: "Service agents are being provisioned"
   - 1-2分待ってから再試行
   - 新しいGoogleプロジェクトでよく発生

2. **RATE_LIMIT**: レート制限超過
   - Free Tier: 15 RPM / 1,000 RPD / 250k TPM
   - Retry-Afterヘッダーに従って待機
   - 有料プランへのアップグレードを検討

3. **REGION_ERROR**: Gemini APIがリージョンでサポートされていない
   - Workersの実行リージョンを確認
   - AI Gatewayの設定を見直し

4. **認証エラー**: x-goog-api-key設定問題
   - Gemini API keyが正しく設定されているか確認
   - wrangler secrets listで確認

5. **エンドポイントエラー**: 404 Not Found
   - AI Gateway URLに `/v1/` が含まれているか確認
   - Account IDとGateway IDが正しいか確認

6. **キャッシュが効かない**: 
   - AI Gateway設定でキャッシュが有効化されているか確認
   - `cf-aig-cache-ttl` ヘッダーが正しく設定されているか確認

7. **CORS エラー**:
   - corsMiddlewareが正しく設定されているか確認
   - フロントエンドのAPI_BASE_URLが正しいか確認

## 📝 ライセンス

このプロジェクトは教育・芸術目的で作成されています。商業利用は想定していません。
