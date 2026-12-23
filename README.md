# 現在実装している関数
## betza_to_vector_moves(betza_moves)
- 駒名とbetza's funny notationのObjectから駒名と移動方法を返す
  - 引数にないpromotionとnon_promotionも使っているので注意
- 対応している記法
  - 基本原子 W F D N A H C Z G R B Q K
  - 修飾子 f ff
## leaper_moves(board, turn, x, y, delta)
- 歩、桂、銀のようなleaperの移動可能地点を返す
## rider_moves(board, turn, x, y, delta)
- 香、角、飛のようなriderの移動可能地点を返す
## get_rule_delta(item, turn)
- 利きを借りる駒の所属と相対位置を返す
## gen_moves(board, hand, turn, rule, legal_res = true)
- 局面とルールから指せる手を返す
  - legal_res = trueなら合法手のみ、
  - legal_res = falseなら王手放置の反則を無視して指せる手も含む
## is_legal_move(board, hand, turn, rule, move)
- moveが合法手か返す
## checkCheck(board, hand, turn, rule)
- 局面で相手玉に王手がかかっているか返す
## is_game_over(board, hand, turn, rule)
- 終局判定
## decodeSFEN(sfen)
- 本将棋の駒種を使っているsfenならパース可能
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
- 勝利条件の変更 (`winning`)
  どのルールでも`winner`を指定すると条件を満たしたときの勝者を手番に応じて変えられます
  - 詰 (`Mate`、デフォルト `current`)
  - ステイルメイト (`Stalemate`、デフォルト `draw`)
  - 王手 (`Check`、デフォルト `current`)
  - N回王手 (`N-Check`、デフォルト `current`)
    - Nは`need`に指定
  - トライルール (`Try`、デフォルト トライした側)
    - ゴール地点を`square`で変更可能、現在の実装では勝者を変える際はトライが起こるとトライした側は関係なく手番に応じて勝者が決定される
  1. 引き分けを1つでも満たしていれば引き分け
  2. 両者とも勝ちの条件を満たしていれば引き分け
  3. 片方のみ条件を満たしていれば満たしている側の勝ち
  4. そうでなければ勝敗は決定しない  
# その他
- promotion, non_promotion, board_size_x, board_size_yはグローバル変数になっているので注意
