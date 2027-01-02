# 宣伝文句
  26624種の変則将棋で遊べます (安X、X面、勝利条件、開始局面、実質同様のルール区別せず)  
  安X、X面を区別すれば9x9盤では 10^177オーダーの変則将棋で遊べる、と言えます  
## 26624通りの根拠
- Mini/Maxi/MustCapture/MustNotCaptureの4つ以下の順列で以下のものが13通り
  - MiniとMaxiを同時に含まない
  - MustCaptureとMustNotCaptureを同時に含まない
- (なし)/Andernach/AntiAndernach/SuperAndernachで4通り
- 他のルールが9種類 (Annan, Taimen, Tenkyo, Madrasi, Circe, AntiCirce, PWC, Rifle, Koko)で2^9通り
- 掛けると 13 * 4 * 2^9 = 26624 通り
## 10^177オーダーの根拠  
  9x9盤で
- deltaの各要素は-8以上8以下の整数で指定すると意味を成すため289か所
- Annanでは\[0, 0\]も意味を成すので2^289くらい
- Taimenでは\[0, 0\]は意味をなさないので2^288くらい
- 掛けると2^577くらい
- 26624通りのうち安XとX面の4倍を戻して6656
- 掛けた 2 ^ 577 * 6656 は 3.3 * 10^177 くらい
# 現在実装している変則将棋
- 合法手の変更 (`moves`)
  - 安南 (`Annan`)
    - `delta`を指定することで安Xとして使える
  - 安北 (`Anhoku`)
  - 安東西 (`Antouzai`)
  - 安騎 (`Anki`)
  - 対面 (`Taimen`)
    - `delta`を指定することでX面として使える
  - 背面 (`Haimen`)
  - 騎面 (`Kimen`)
  - 対背面 (`Taihaimen`)
  - 十字面 (`Jujimen`)
  - 点鏡 (`Tenkyo`)
  - マドラシ (`Madrasi`)
  - 取る一手 (`MustCapture`)
  - 禁欲 (`MustNotCapture`)
  - マキシ (`Maxi`)
    - 厳密には双方マキシ
  - ミニ (`Mini`)
    - 厳密には双方ミニ
  - キルケ (`Circe`)
  - アンチキルケ (`AntiCirce`)
  - PWC (`PWC`)
  - ライフル (`Rifle`)
  - Koko (`Koko`)
- 勝利条件の変更 (`winning`)
  どのルールでも`winner`を指定すると条件を満たしたときの勝者を手番に応じて変えられます
  - 詰 (`Mate`、デフォルト `current`)
  - ステイルメイト (`Stalemate`、デフォルト `draw`)
  - 王手 (`Check`、デフォルト `current`)
  - N回王手 (`N-Check`、デフォルト `current`)
    - Nは`need`に指定
  - トライルール (`Try`、デフォルト トライした側)
    - ゴール地点を`square`で変更可能
  1. 引き分けを1つでも満たしていれば引き分け
  2. 両者とも勝ちの条件を満たしていれば引き分け
  3. 片方のみ条件を満たしていれば満たしている側の勝ち
  4. そうでなければ勝敗は決定しない
- 移動時の処理の変更 (`in_move`)
  - Andernach (`Andernach`)
  - AntiAndernach (`AntiAndernach`)
  - 全Andernach (`SuperAndernach`)
# 入力方法
- 指し手
  USIです。
  例えば2六歩 (27)なら`2g2f`です。
- ルール
  - 追加
    `add <rule_type> <rule_detail_json>`  
    また、  
    `add <rule_type> {"type": <rule>, <key>: <value>}`  
    を  
    `add <rule_type> <rule> <key>=<value>`  
    と書くことも可能。
    - 例
      安東西南北  
        `add moves {"type": "Annan", "delta": [[-1, 0], [1, 0], [0, -1], [0, 1]]}`  
        または  
        `add moves Annan delta=[[-1, 0], [1, 0], [0, -1], [0, 1]]`
  - 削除  
    `delete <rule_type> <rule_index>`
    - 例
      winningの0番目を削除  
        `delete winning 0`
  - 再スタート
    本将棋の開始局面から  
      `restart`  
    5五将棋の開始局面から  
      `restart Minishogi`  
    安南将棋の開始局面から (ルールは変更されない)  
      `restart Annan`  
    その他の局面  
      `restart <sfen>`  
    - 例
      安南将棋の開始局面から (別の表記)  
        `restart lnsgkgsnl/1r5b1/p1ppppp1p/1p5p1/9/1P5P1/P1PPPPP1P/1B5R1/LNSGKGSNL b - 1`
- 駒
  - 追加  
    `add piece <piece_name> <piece_sfen> <piece_betza>`
  - 削除  
    `delete piece <piece_sfen>`
- ルールのロード  
  rules_jsonをコピーしたい場合は"Copy rule as JSON"と書かれているボタンをタップしてください。  
  `load <rules_json>`
# その他
- 利き二歩  
    現在は利き二歩有効のみ、利き二歩無効は未実装
