@AGENTS.md

# Genie Secretary プロジェクト

- サロン「Genie」のオーナーけこ専用タスク管理アプリ
- スマホ＆PC両対応のレスポンシブWebアプリ

## 技術スタック

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Prisma 7 + SQLite (better-sqlite3 adapter)
- date-fns + lucide-react

## 開発コマンド

```bash
npm run dev    # 開発サーバー起動 (localhost:3000)
npm run build  # プロダクションビルド
npm run lint   # ESLint チェック
```

## データベース

```bash
npx prisma migrate dev --name <name>  # マイグレーション作成・実行
npx prisma generate                    # クライアント再生成
```

DBファイル: `prisma/dev.db`

## 画面構成

- `/` - ダッシュボード（今日・期限切れ・今週）
- `/tasks` - タスク一覧（フィルター・ソート対応）
- `/completed` - 完了済みタスク履歴
- `/settings` - カテゴリ管理・テーマ設定

## 機能

- P1: カテゴリ分け（色設定付き、CRUD対応）
- P2: 優先度（高/中/低）
- P3: 期限日・期限切れ表示
- P4: 繰り返しタスク（毎日/毎週/毎月）
