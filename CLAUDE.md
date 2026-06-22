@AGENTS.md

# value_clock

時給・日給から「今この瞬間に稼いでいる額」をリアルタイム表示する時計アプリ。

## 技術スタック

- **Next.js 16.2.9** (App Router) / React 19 / TypeScript
- **Tailwind CSS v4** (@tailwindcss/postcss)
- **Radix UI** (Checkbox, Dialog, Label, Progress, Select, Slider, Switch, Tabs)
- **Recharts** (月次グラフ)
- **date-fns** (日付処理)
- **Playwright** (E2Eテスト)

## 起動方法

```bash
npm run dev    # 開発サーバー起動 (http://localhost:3000)
npm run build  # プロダクションビルド
npm run start  # プロダクションサーバー起動
npm run lint   # ESLint
```

## ディレクトリ構成

```
app/
  page.tsx          # メイン画面（リアルタイム時計）
  monthly/page.tsx  # 月次サマリー画面
  settings/page.tsx # 設定画面
  stopwatch/page.tsx# ストップウォッチ画面
components/
  ComparableItems.tsx  # 「〇〇が買える」比較アイテム表示
  MilestoneAlert.tsx   # マイルストーン達成アラート
  Navigation.tsx       # 画面間ナビゲーション
  QualityChecklist.tsx # 品質チェックリスト
  Stopwatch.tsx        # ストップウォッチUI
  ui/                  # 汎用UIコンポーネント
hooks/
  useAppData.ts    # アプリ全体のデータ管理
  useClock.ts      # 時計ロジック
  useStopwatch.ts  # ストップウォッチロジック
lib/
  calculations.ts  # 収益計算ロジック
  data.ts          # 初期データ・定数
  milestones.ts    # マイルストーン定義
  storage.ts       # localStorage永続化
  types.ts         # 型定義
  utils.ts         # ユーティリティ
```
