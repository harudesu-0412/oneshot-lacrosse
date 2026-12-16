# ONE SHOT SIXES

公開先は https://oneshot-sixes.pages.dev/ 。GitHub の main で編集用ソースを管理します。

## 作業手順

1. 作業前に git status と git fetch origin を実行し、未保存の変更を保護して origin/main の更新を取り込みます。他の人が更新していたら差分を確認し、強制プッシュを避けます。
2. 試合・描画・音声・通信は sixes-src/game.js、画面・CSS は sixes-src/base.html を編集します。アイコン、manifest.webmanifest、sw.js は sixes/ 内が原本です。
3. Node.js 24 と Chrome がある環境で以下を実行します。

    cd sixes-src
    npm ci
    npm run build
    npm test

4. 編集したソースだけをコミットします。main へ push または PR をマージすると .github/workflows/sixes.yml がビルド・テスト・公開・本番照合を実行します。PR では公開しません。Actions の deploy の結果まで確認してください。

## 注意点

- sixes-src/dist/ は一時的なビルド出力です。sixes/index.html は旧 GitHub Pages 用の配布版です。いずれも直接編集しません。ルートの index.html は別ゲームです。
- 公開対象は Cloudflare Pages の oneshot-sixes です。旧 GitHub Pages と ChatGPT Sites は自動更新対象外です。
- 通信の変更はホストとゲストの両方、2人・4人の部屋、試合開始・退出を確認します。レイアウトはスマホ横向きでも確認します。
- API トークン、アカウント情報、個人用メモはリポジトリに入れません。Actions のシークレット CLOUDFLARE_API_TOKEN と変数 CLOUDFLARE_ACCOUNT_ID を使用します。
- 公開失敗時は原因を直した後、Actions の SIXES から main を選び Run workflow で最新版を再公開できます。
