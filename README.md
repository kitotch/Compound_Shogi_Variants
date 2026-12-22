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
# その他
- promotion, non_promotion, board_size_x, board_size_yはグローバル変数になっているので注意
