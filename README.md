# Pelican Pedal Club

ペリカンが自転車で海辺の「Lagoon Loop」を走る、キーボード操作の3Dゲームです。スタートラインに戻ると1周のタイムが記録されます。

[ブラウザで遊ぶ](https://kuurenu.github.io/pelican-bike-astra63/)

| 操作 | キー |
| --- | --- |
| ペダルをこぐ・加速 | W または ↑ を長押し |
| 左右にハンドルを切る | A・D または ←・→ |
| ブレーキ | S または ↓ |
| スタート位置に戻る | R |

## ローカルで遊ぶ

Python 3 のあるPCで、このリポジトリのフォルダーから次のコマンドを実行します。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

WebGL 2 が使えるブラウザで [ローカル版を開く](http://127.0.0.1:8000/)。遊ぶためのAPIキーは不要です。

## 制作

ゲーム本体の `index.html` は、OpenAIのResponses APIで `gpt-6.3-astra` が生成しました。初回のブラウザテスト後、同じモデルがタブ用アイコンのHTMLを1行追加しました。ゲーム生成に使用した英文は次のとおりです。

> Create a small Three.js cycling scene starring a pelican. Give the player clear keyboard controls, a follow camera and a reset action. Build one complete rideable route before adding decoration. Open it in a browser and check movement, collisions and console errors. Report how to run it locally.

配布形式として、ホストが用意するThree.jsを読み込む単一のHTMLを指定しました。[プロンプトの出典](https://aiidelist.com/blog/opus-5-5-pelican-bike#article-content)

Three.js r180を同梱しています。[Three.jsのライセンス](vendor/LICENSE)
