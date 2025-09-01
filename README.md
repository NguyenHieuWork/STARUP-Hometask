# 旅行費用精算アプリ

友人との旅行費用を簡単に精算するためのWebアプリケーションです。

## 機能

### 基本機能（国内旅行）
- **参加者管理**: 旅行参加者の追加・削除
- **費用管理**: 誰がいくら何に払ったかの記録
- **自動精算**: 総費用を割り勘して、誰が誰にいくら払えば良いかを自動計算

### 追加機能（海外旅行）
- **多通貨対応**: 複数の通貨での支払いに対応
- **リアルタイム為替レート**: https://open.er-api.com/v6/ APIを使用
- **自動通貨変換**: 基準通貨に自動変換して精算計算

## 技術スタック

- **フレームワーク**: Next.js 14 (App Router)
- **言語**: TypeScript
- **スタイリング**: TailwindCSS
- **コンテナ化**: Docker
- **為替レートAPI**: exchangerate.host

## セットアップ

### 開発環境

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev
```

### Docker環境

```bash
# Docker Composeで起動
docker-compose up --build

# バックグラウンドで起動
docker-compose up -d --build
```

## 使用方法

1. **参加者を追加**: 旅行参加者の名前を入力して追加
2. **費用を記録**: 費用の説明、金額、通貨、支払い者を入力
3. **精算確認**: 自動計算された精算結果を確認
4. **基準通貨変更**: 必要に応じて基準通貨を変更（為替レートが自動更新）

## 開発

### プロジェクト構造

```
src/
├── app/                 # Next.js App Router
│   ├── page.tsx        # メインページ
│   └── layout.tsx      # レイアウト
├── components/          # Reactコンポーネント
│   ├── PersonForm.tsx  # 参加者追加フォーム
│   ├── ExpenseForm.tsx # 費用追加フォーム
│   ├── ExpenseList.tsx # 費用一覧
│   ├── TripOverview.tsx # 旅行概要
│   └── SettlementSummary.tsx # 精算結果
├── types/               # TypeScript型定義
│   └── index.ts
└── utils/               # ユーティリティ関数
    └── calculations.ts  # 精算計算ロジック
```

### 主要な計算ロジック

- **費用精算アルゴリズム**: 各人の支払い総額を計算し、最も多く支払った人から最も少なく支払った人へ精算
- **通貨変換**: 基準通貨に統一して計算
- **小数点処理**: 小数点以下2桁に丸めて正確な計算

## テスト

```bash
# テストの実行
npm test

# 型チェック
npm run type-check

# リント
npm run lint
```

## ビルド

```bash
# 本番ビルド
npm run build

# 本番サーバー起動
npm start
```
