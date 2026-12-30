# PF-01 公開要件・対象読者・稼働時間

- Notion タスク: https://app.notion.com/p/3d8c972c2bcb814994dde80721785aa3
- 計画ページ: https://app.notion.com/p/3d8c972c2bcb810caa4ffdf69afa97d9
- 状態: 確定（2026-09-11、本人判断）

## 1. 目的と優先順位

| 項目 | 決定 |
|---|---|
| 主目的 | デザインの依頼・協業が主。音楽活動紹介は従（サブコンテンツ） |
| 対象読者（優先順） | 1. 企業の採用担当・デザイン責任者 2. プロジェクト単位で依頼するクライアント・協業相手 3. デザイナーコミュニティ・同業者 |
| 対応言語 | 日本語・英語の完全二言語 |

Music セクションはプロフィール補強として扱い、Home では Works/About/Contact を優先する。

## 2. 公開必須ページ

- Home
- Works 一覧・詳細（代表事例 2 件を初期範囲）
- About（経歴・強み・価値観・働き方・音楽との関係・依頼導線）
- Music（プロフィール、公開可能な演奏メディア 1〜3 点、活動/依頼情報。サブ扱い）
- Contact
- 補助AI（任意で開く導線。通常閲覧は AI なしで完結）
- 既存 Blog: 棚卸し（PF-02）で移行 / 外部リンク / アーカイブを決定

すべて日英で用意する。

## 3. 日程と稼働

| 項目 | 決定 |
|---|---|
| 公開目標日 | **未定**。DS v1 完成後（2026-11 末）に再見積もりして決める |
| 週の稼働時間 | 5〜10 時間 |
| 期限の扱い | 伸ばしてよい。稼働と二言語化の工数に合わせて調整 |
| 費用上限 | 月 3,000 円以内（Figma・ドメイン・配信・AI API の合計）。無料枠中心 |
| 週次レビュー | 週 1 回 Claude Code で Notion Task DB の進捗を確認し、次の着手を決める |

### 計画からの変更点

- 計画の前提（日本語のみ・週 10 時間・2027-04-15 公開）から、二言語化と稼働減で工数が増えるため、公開日を未定に変更。
- 2026-09〜11 の Design System フェーズ（PF-07〜16）はスケジュールを維持する。12 月以降の PF-02〜40 は DS v1 完成時に日程を引き直す。
- 英語化は「別見積もり」だったものを初期公開範囲に含める。PF-08（書体・レイアウト規則）と PF-25（コンテンツモデル）は最初から二言語前提で設計する。

## 4. 成功指標

1. Design System が実際に機能すること（トークン → Figma → コード → AI の接続が再現できる）
2. 品質指標: p75 で LCP 2.5s / INP 200ms / CLS 0.1 以下、WCAG 2.2 AA の重大問題ゼロ
3. アクセス数・滞在・作品詳細ページへの到達率
4. ギャラリーサイトへの掲載、アワード受賞

問い合わせ件数は主目的に直結するが、母数が小さいため主要指標としては扱わない。

## 5. Design System v1 の利用範囲（最小）

計画の記述を採用。PF-07 以降の前提。

- 代表的な文章（見出し・本文・リード・キャプション）。日英両方の書体・行間・字間を含む
- 作品カード（Works 一覧）
- 音楽メディア（演奏メディアの埋め込み / プレイヤー）
- ナビゲーション、Contact 導線、言語切替

2026-12-30の決定（本人）: ナビゲーション（Header）と音楽メディアは、公開サイトだけで使うので、部品としては作らずサイトの側で組む。デザインシステムには、どのプロダクトでも使う部品だけを置く。

## 6. Design System v1 の完成条件

- [ ] 公開で使う共通部品の 100% にトークン・Figma・実装・Storybook の対応がある。Figma と実装の対応は、部品ページで Figma のセットと Code layer（実装）を並べて確かめる（2026-11-09 決定、§8）
- [ ] 公開で使う共通部品の Figma ページに Spec が埋め込まれ、本文が `docs/components/<部品>.md` と一致する。向きは repo → Figma の一方向（2026-11-09 決定、§8）
- [ ] トークン変更 → 生成 → Figma 反映/差分確認 → 実装/Storybook → CI の検証手順を再現できる
- [ ] AI が既存部品と定義済みトークンで代表セクションを構築でき、型・基本 a11y 検査に合格する
- [ ] 公開で使う共通部品を A2UI 1.0（Google の生成 UI のオープンプロトコル）のカタログとして登録でき、A2UI のメッセージ（JSON）をその部品で描画できる。Storybook に JSON から描画する例があり、CI の検査に通る（2026-11-25 決定、DEV-609。補助AI が A2UI で返すところは範囲外。これを足したので v1 の完成は 11 月末より後ろにずれる見込み）

## 7. 費用上限が DS の技術選定に与える制約

- Figma: 現行契約（Professional）の範囲で運用。REST Variables API（Enterprise）と Code Connect（Organization 以上）は使わない（PF-10 で確認済み、`docs/pf-10-figma.md`「制約」）
- Figma の AI クレジット: プランに含まれる分だけで運用し、追加購入はしない。超えそうなら作業を止めて相談する（2026-11-09 決定）。Code layers と Specs での消費は §8
- 配信: 無料プラン前提（Vercel Hobby / Cloudflare Pages など）。PF-04 で比較
- AI API: 従量課金に上限を設定。補助AI の試作（PF-06）は上限内で設計
- Storybook ホスティング: 無料枠（GitHub Pages / Chromatic 無料枠など）
- A2UI: オープンソースのレンダラーと SDK だけを使い、追加の費用をかけない（2026-11-25、DEV-609）

## 8. Figma の Code layers と Specs の使い方（2026-11-09 決定）

Config India 2026（2026-10）で open beta になった 2 つの機能を、§6 の完成条件を確かめる手段に使う。決定は本人（2026-11-09、main タブ）。手順と Figma 側の案は `docs/pf-10-figma.md`「Code layers と Specs（2026-11-09 案）」。

| 機能 | 使い方 | 向き |
|---|---|---|
| Code layers | 部品ページに実装を並べる。`packages/ui`（Storybook）を Figma MCP で code layer として import し、Figma のセットの隣に置いて見比べる | repo → Figma（見るだけ。code layer 側で実装を直さない） |
| Specs | 部品ページに Spec を埋め込み、`docs/components/<部品>.md` の写しを置く。正本は repo のまま | repo → Figma の一方向（PF-05 の同期方針と同じ向き） |

費用（§7）: AI クレジットはプランに含まれる分だけで運用する。公式ヘルプ（2026-11-09 確認）の記述は次のとおり。

- Code layers: MCP からの import はクレジットを消費しない。open beta 中も、作成・編集（Figma Make の agent への指示）はクレジットを消費する。消費量は作業の複雑さで変わる。ヘルプには無料期間の記述は無い
- Specs: 手で書く・直すのはクレジットを消費しない。Figma の agent を使うと消費する
- 未確認: Figma MCP の `use_figma`（figma-spec スキル）で Spec を書くとき、MCP で import するとき、Play でプレビューするときにクレジットを消費するか。2026-11-12 の Button の試し（DEV-339）では、新しい Mac の Chrome が Figma にサインインできず使う前の残量を読めなかったので、比べていない。次の部品で同期するときに前後の残量を比べる

使える条件（公式ヘルプ、2026-11-09 確認）:

- 両方とも Starter・Professional・Organization・Enterprise で使える。書く・直すにはファイルの編集権限が要る
- Code layers を MCP で import するには Full seat が要る。import には 10 分以上かかることがあり、プロジェクトによっては手直しが要る
- Code layers に入れられるのは、install と run ができ、入口と build スクリプトを持つ Web アプリ（3 GB 未満）。public のリポジトリは、Figma の画面からなら GitHub をつながなくても URL で clone できる（push と PR はできない）。MCP の import は URL の clone ではなく、手元のプロジェクトを圧縮してアップロードする方式（2026-11-12 に DEV-339 で確認）

Button で試した結果（2026-11-12、DEV-339。手順と詳細は `docs/pf-10-figma.md`「Code layers と Specs」）:

- seat: `whoami` で hicard（Professional）は Full seat、`specs_enabled` と `code_layers_enabled` は true
- Storybook（npm workspaces のモノレポ）は code layer として import でき、Play で表示された。ただしそのままでは通らない。(1) プロジェクトの根に `.figma/make/` の 4 つのスクリプト（install / dev / deploy-preview / deploy）が要る。(2) Figma の除外リストに `build` と `dist` があり、`packages/tokens/build`（Style Dictionary の処理本体）が送られない。試しでは一時的な写しの中だけで `sd-build` に改名して通した。続けて使うなら repo 側の対応が要る（pf-10 の案）
- Spec: `docs/components/button.md` の写しを埋め込み、`getContent` の本文が末尾の改行を除いて手元の Markdown と完全に一致した。一致の基準は「両側の末尾の空白を除いた本文が文字単位で同じ」とする
- code layer の中で Figma variables は参照できない。Plugin API の型 `CODE_INSTANCE` は塗りも変数の束縛も持たず、ヘルプにも変数の記述は無い。トークンは repo の CSS 変数（`--ac-*`）として code layer に入る
- Plugin API（`use_figma`）から code layer は作れない。`figma` に作る関数が無い。作るのは MCP の `send_code_to_figma` だけ。位置の移動は Plugin API でできる
- Dev Mode: ヘルプに記述が無く、Dev Mode の画面では確かめていない（未確認）。Code Connect は Organization 以上なので使わない

出典:

- Code layers: https://help.figma.com/hc/en-us/articles/44193259600535
- Git と code layers（動くリポジトリの条件）: https://help.figma.com/hc/en-us/articles/44220165255063
- Specs: https://help.figma.com/hc/en-us/articles/44049066011671
