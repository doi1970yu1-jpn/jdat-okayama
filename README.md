# JDATツール 岡山県歯科医師会版（試験版）

災害時の歯科口腔保健ラピッドアセスメントの入力・集計ツールです。富山県歯科医師会が作成したツールをもとに改変しています。

- `nyuryoku/` : アセスメント入力
- `nyuryoku/hinanjo.js` : 岡山県内の指定避難所の一覧。[国土地理院「指定避難所データ」](https://hinanmap.gsi.go.jp/hinanjocp/hinanbasho/koukaidate.html)（2026年12月26日取得）を加工して作成。最新でない場合や載っていない避難所があるため、必ず市町村に確認してください 電話番号は「おかやまオープンデータカタログ」の避難場所・公共施設・子育て施設などの一覧（2019〜2025年ごろ、主に2022年。公共データ利用規約 第1.0版）を加工して作成。名前と場所が一致し、番号が食い違わない約3分の2の避難所だけに入れています。出典：[4422](https://www.okayama-opendata.jp/datasets/4422)、[497](https://www.okayama-opendata.jp/datasets/497)、[4375](https://www.okayama-opendata.jp/datasets/4375)、[1405](https://www.okayama-opendata.jp/datasets/1405)、[4373](https://www.okayama-opendata.jp/datasets/4373)、[721](https://www.okayama-opendata.jp/datasets/721)、[906](https://www.okayama-opendata.jp/datasets/906)、[4695](https://www.okayama-opendata.jp/datasets/4695)、[1414](https://www.okayama-opendata.jp/datasets/1414)、[1434](https://www.okayama-opendata.jp/datasets/1434)、[198](https://www.okayama-opendata.jp/datasets/198)、[3693](https://www.okayama-opendata.jp/datasets/3693)、[4425](https://www.okayama-opendata.jp/datasets/4425)、[1645](https://www.okayama-opendata.jp/datasets/1645)、[678](https://www.okayama-opendata.jp/datasets/678)、[179](https://www.okayama-opendata.jp/datasets/179)、[3694](https://www.okayama-opendata.jp/datasets/3694)、[4342](https://www.okayama-opendata.jp/datasets/4342)
- `soukatsu/` : 総括表の自動集計
- `hayami/` : 避難所巡回の手引き。巡回・検診の心得と、薬・持病と歯科治療の注意（監修前の案）
- `tsukaikata/` : 使い方・練習。報告の流れ、ファイルの渡し方
- `ugoki/` : 当日の動き（メンバー用・リーダー用の確認表。監修前の案）
- `kenshu/` : 研修・資料（日本歯科医師会のホームページの案内）
- `hozon/` : データの保存（どこに残るか、控えの作り方と戻し方）

試験版のため、架空のデータだけを使ってください。このリポジトリに入力データを置かないでください。
