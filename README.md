# Pelican Post | 新宿スカイ便

**[新宿駅南口から出発する](https://kuurenu.github.io/pelican-bike-astra63/)**

![新宿駅の南口で自転車に乗るペリカン](south.jpg)

ペリカンの郵便屋さんと一緒に、新宿駅を中心とした東西約2.87 km、南北約2.94 kmの街を探検できます。自転車で甲州街道を走ったり、歩いて歌舞伎町の門をくぐったり、空からビルの屋上へ降りたり。街に10通、空に2通の手紙が浮かんでいます。回収は自由で、制限時間はありません。

## 東口から出発する

[東口の駅前広場](https://kuurenu.github.io/pelican-bike-astra63/#spot=2)では、金色のライオンと地下階段の間を抜けると東改札です。反対を向くと、横断歩道の先の[曲面ビジョン](https://kuurenu.github.io/pelican-bike-astra63/#spot=17)からペリカンが顔を出します。[中央東口](https://kuurenu.github.io/pelican-bike-astra63/#spot=20)にはタクシー乗り場と銀色のオブジェがあります。

![新宿駅東口の駅舎とライオン像](east-gate.jpg)

[新宿通り](https://kuurenu.github.io/pelican-bike-astra63/#spot=18)で W を押すと紀伊國屋書店とビックカメラの間を進めます。通りの先まで行くと、[新宿三丁目](https://kuurenu.github.io/pelican-bike-astra63/#spot=19)の交差点に伊勢丹が見えてきます。

![新宿通りの両側に並ぶ店と袖看板](shinjuku-dori.jpg)

地図の番号を URL の末尾に `#spot=18` のように付けると、その場所からスタートできます。移動直後は目印が見えるカメラになり、走り出すと三人称のカメラに戻ります。R キーで南口に戻れます。

## 東南口の高架を探検する

**M** で地図を開き、**16「甲州街道 高架下」** を選んで W を押し続けると、柱の間を通って坂を上れます。**9「新宿駅 東南口」** からは、観光案内所横の大階段を上り、東南改札の手前で黄色い案内に沿って左へ曲がると甲州街道に出ます。**8「新宿駅 新南口」** から飛び立つとバスタ新宿とミライナタワーが見えます。

![東南口広場から見た新宿観光案内所と大階段](crossing.jpg)

## 遊び方

| 操作 | キーボード・マウス |
| --- | --- |
| 前進・左旋回・右旋回 | W・A・D、または ↑・←・→ |
| ブレーキ、徒歩では後退 | S または ↓ |
| 歩く・自転車に乗る | Z・X |
| 離陸・着地 | F |
| 飛行中に上昇・下降 | E または Space・Q または Shift |
| ベル | 地上で Space |
| 一人称・三人称・追尾・自由カメラ | 1・2・3・4、または C で順番に切り替え |
| マウスで見回す | ゲーム画面をクリック、または T。ボタンを離したまま操作できます |
| カーソルに戻す | T または Esc。地図と遊び方を開いたときも解除します |
| ズーム | 自由カメラでホイール |
| 地図・目的地の選択 | M またはミニマップ |
| 手紙をリセットして南口へ戻る | R |
| 遊び方 | H または「？」 |

初期設定では、マウスを右に動かすと右、上に動かすと上を向きます。自由カメラは進行方向を保ちます。ブラウザが視点操作を許可しない場合は、ドラッグでも見回せます。**H → キー設定** で18項目に英数字を割り当てたり、感度を25〜250%に調整したりできます。既に使っているキーを選ぶと割り当てが入れ替わります。設定はこのブラウザに保存されます。

徒歩は約45 cm、自転車は約32 cmまでの段差を乗り越えます。高い段差や屋上からはそのまま降りられ、途中で F を押すと飛べます。飛行中に Z か X を押すと、着地後の移動方法を選べます。高さは甲州街道の路面を 0 m として表示し、上限は320 mです。

行き先は新大久保、初台、千駄ケ谷、国立競技場、新宿大ガード西など24か所。地図の番号や一覧で移動しても集めた手紙は残ります。「手紙」に切り替えると残りの封筒が表示されます。青い輪の2通は駅の上空45 mと都庁のツインタワーの間の180 mにあります。

タッチ画面では左右の操作ボタンを長押しします。画面下で移動方法、カメラボタンで視点を選択できます。スワイプで見回し、2本指でズームできます。

![西新宿に向かって羽ばたくペリカン](air.jpg)

## ローカルで遊ぶ

Python 3 がある環境で、このリポジトリのルートから次のコマンドを実行します。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

WebGL 2 対応のブラウザで [ローカル版を開く](http://127.0.0.1:8000/)。Three.js と地図データは同梱しています。プレイにアカウントや API キーは必要ありません。

## 地図の出典と加工

- 建物は国土交通省都市局の 3D都市モデル（Project PLATEAU）[新宿区](https://www.geospatial.jp/ckan/dataset/plateau-13104-shinjuku-ku-2023)・[中野区](https://www.geospatial.jp/ckan/dataset/plateau-13114-nakano-ku-2023)の CityGML（2023年度）を加工して作成しました。[PLATEAU サイトポリシー](https://www.mlit.go.jp/plateau/site-policy/)
- 道路・鉄道・御苑の池は [国土地理院最適化ベクトルタイル](https://github.com/gsi-cyberjapan/optimal_bvmap) の道路中心線・鉄道中心線・水域を加工して作成しました。[地理院タイル一覧](https://maps.gsi.go.jp/development/ichiran.html)
- 新宿駅付近を原点とするメートル座標に変換し、建物の輪郭と高さ、道路の幅、線路を簡略化して `shinjuku.json` に収録しました。ファイルには周辺部を含め、建物の輪郭21,949件、道路7,480区間、線路131区間を収録しています。地図ファイルの南北幅は約2.82 kmで、読み込み時に国立競技場の南端まで115 m広げています。
- 店舗名と位置の一部には [Overture Maps Foundation の Places](https://docs.overturemaps.org/guides/places/)（2026-11-18.0）を加工して使用しています。[提供元と利用条件](https://docs.overturemaps.org/attribution/)に基づき、Meta・Microsoft・Uberall のデータには [CDLA Permissive 2.0](vendor/CDLA-Permissive-2.0.txt)、AllThePlaces のデータには [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) が適用されます。
- 範囲内で照合した施設情報は22,392件。施設の種類、座標、信頼度などで絞り、1,296棟に2,006件の候補を紐づけました。住宅などへの誤配置を避け、道路との位置関係や建物の陰、壁の長さに合わせて表示する店を選んでいます。この版では自動配置した1,167棟に1,435種類の名前が表示されます。個別に造形した場所は自動割り当ての対象から外しています。各店舗の営業状況、入居階、入口の向きを全件確認したものではありません。
- 甲州街道と東南口広場の立体交差は[新宿観光振興協会の写真](https://www.kanko-shinjuku.jp/special/-/article_1767.html)、新南口は[JR東日本の図面](https://www.jreast.co.jp/press/2015/20150901.pdf)・[駅前広場の資料](https://www.jreast.co.jp/press/2016/tokyo/20160706_t01.pdf)・[設計会社の竣工写真](https://www.jred.co.jp/projects/p015.html)を参考に、ゲーム用に造形しました。高架下との高低差7.5 mはゲーム内の設定です。その他の地形は主に平面で、地下街やビル内部は省略しています。
- 周辺の建築は[国立競技場の施設案内](https://www.jpnsport.go.jp/nationalstadium/about/facility/index.html)・[東京体育館の改修資料](https://www.sports-tokyo-info.metro.tokyo.lg.jp/2020games/toutaiKouji.pdf)・[新宿大ガード付近の写真](https://tetsudoulab.com/yamanote-toritetsu-25shinjuku-oogaado/)を参考にしました。
- 駅舎、都庁、コクーンタワー、代々木の時計塔などは形状を調整しています。看板・店名、街路樹、公園の景観、列車の運行、移動範囲外の遠景にはゲーム用の創作が含まれます。現地の経路案内には使用できません。

### 地区ごとの資料と再現範囲

| 場所 | ゲームで見られるもの |
| --- | --- |
| [新宿駅東口と中央東口](east-station-sources.md) | 駅舎、交番、地下階段、ライオン像、タクシー乗り場、花柄の広場 |
| [東口の交差点から新宿三丁目](shinjuku-dori-sources.md) | 曲面ビジョン、屋台、建て替え区画、書店や百貨店の外壁 |
| [歌舞伎町、東新宿、大久保](north-sources.md) | 一番街とセントラルロード、ゴールデン街、大久保通り、東新宿駅A3広場 |
| [西口、西新宿、初台](west-sources.md) | バス乗り場、再開発区域、都庁の二層の道、中央公園、東京オペラシティ |
| [新宿御苑](garden-sources.md) | 園路、池と橋、プラタナス並木、バラ花壇、茶室、大温室 |
| [サザンテラス、高島屋、代々木](yoyogi-sources.md) | 線路を渡れるイーストデッキ、百貨店、代々木駅の各出入口 |

## 構成とテスト

元の島のコース「Coral Key」のペリカン、自転車、手紙を引き継ぎ、新宿での自由移動に合わせて街と遊び方を作り直しました。以前の版は [Git の履歴](https://github.com/kuurenu/pelican-bike-astra63/tree/543244f86faff1ca7ab146547a2099e1a347294b) に残っています。

- `index.html`・`game.css`・`game.mjs`・`controls.mjs` が画面、入力、地図、手紙を担当します。
- `actor.mjs` で自転車、足の動き、翼、スカーフを描画します。
- `district.mjs`・`city.mjs` で都市を組み立て、`travel.mjs` で移動、衝突判定、視点を計算します。
- `crossing*.mjs` は東南口の高架と斜面、`south*.mjs` は新南口、`oguard.mjs` は大ガード、`outer.mjs` は周辺の駅と競技場、`street-detail.mjs` は看板や道路標示を担当します。
- `east-station.mjs`・`shinjuku-dori.mjs`・`north.mjs`・`west.mjs`・`garden.mjs`・`yoyogi.mjs` は各地区の建物、街路や植栽を担当します。
- Node.js で `node --test` を実行すると、データ、移動、着地、衝突、カメラのテストが走ります。

[Three.js r180 のライセンス](vendor/LICENSE)
