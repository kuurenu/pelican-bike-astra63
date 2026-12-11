# Pelican Post — Coral Key

郵便配達のペリカンになって、灯台と港を結ぶ502 mの海岸コースを自転車で1周します。道路に浮かぶ12通の手紙を集め、コーンと縁石を避けてスタートラインに戻ると、タイムと回収数が表示されます。

[ブラウザで遊ぶ](https://kuurenu.github.io/pelican-bike-astra63/)

| 操作 | キー |
| --- | --- |
| ペダルをこぐ・加速 | W または ↑ を長押し |
| 左右にハンドルを切る | A・D または ←・→ |
| ブレーキ | S または ↓ |
| ベルを鳴らす | Space |
| 近い追従カメラと広角の追従カメラを切り替える | C |
| スタート位置に戻る | R |

画面下のボタンはタッチ操作にも対応します。Pedalを押し続けると加速します。

## ローカルで遊ぶ

Python 3 のあるPCで、このリポジトリのフォルダーから次のコマンドを実行します。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

WebGL 2 が使えるブラウザで [ローカル版を開く](http://127.0.0.1:8000/)。遊ぶためのAPIキーは不要です。

## 制作

ゲーム本体の `index.html` は、OpenAIのResponses APIで `gpt-6.3-astra` が新規生成したHTMLです。API応答で確認した推論設定は `max`、推論トークン数は45,251でした。生成に使用した英文は次のとおりです。

> Create a small Three.js cycling scene starring a pelican. Give the player clear keyboard controls, a follow camera and a reset action. Build one complete rideable route before adding decoration. Open it in a browser and check movement, collisions and console errors. Report how to run it locally.

この英文に加え、実装上の指示でペリカンのペダリング、走行・追従カメラ・衝突の作り込みと、同梱のThree.jsを読み込む単一HTMLでの納品を指定しました。[プロンプトの出典](https://aiidelist.com/blog/opus-5-5-pelican-bike#article-content)

モデルが同梱したブラウザ診断では、コースの継ぎ目、コーンとの衝突、手紙の二重回収、WebGLでの描画など15項目を確認できます。[診断を実行](https://kuurenu.github.io/pelican-bike-astra63/?check=1)

Three.js r180を同梱しています。[Three.jsのライセンス](vendor/LICENSE)
