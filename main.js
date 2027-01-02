const isupper = str => str === str.toUpperCase();
const alphabet = "abcdefghijklmnopqrstuvwxyz";
const Tags = ["move_input", "rule_input"];

const all_rules = {"moves": [{"Annan": "delta"}, "Anhoku", "Antouzai", "Anki", {"Taimen": "delta"}, "Haimen", "Kimen", "Taihaimen", "Jujimen", "Tenkyo", "Madrasi", "MustCapture", "MustNotCapture", "Maxi", "Mini", "Circe", "AntiCirce", "PWC", "Rifle", "Koko"], "winning": [{"Mate": "winner"}, {"Stalemate": "winner"}, {"Check": "winner"}, {"N-Check": ["need", "winner", "count"]}, {"Try": ["square", "winner"]}], "in_move": ["Andernach", "AntiAndernach", "SuperAndernach"]};
const startpos = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";
const minishogi_startpos = "rbsgk/4p/5/P4/KGSBR b - 1";
const annan_startpos = "lnsgkgsnl/1r5b1/p1ppppp1p/1p5p1/9/1P5P1/P1PPPPP1P/1B5R1/LNSGKGSNL b - 1";
let betza_moves = {"pawn": "fW", "lance": "fR", "knight": "ffN", "silver": "FfW", "gold": "WfF", "bishop": "B", "rook": "R", "king": "WF", "promoted_pawn": "WfF", "promoted_lance": "WfF", "promoted_knight": "WfF", "promoted_silver": "WfF", "promoted_bishop": "BW", "promoted_rook": "RF"};
let promotion = {"pawn": "promoted_pawn", "lance": "promoted_lance", "knight": "promoted_knight", "silver": "promoted_silver", "bishop": "promoted_bishop", "rook": "promoted_rook"};
let non_promotion = {"promoted_pawn": "pawn", "promoted_lance": "lance", "promoted_knight": "knight", "promoted_silver": "silver", "promoted_bishop": "bishop", "promoted_rook": "rook"};
let SFEN_to_pieces_name = {
    "P": "pawn", "L": "lance", "N": "knight", "S": "silver", "G": "gold", "B": "bishop", "R": "rook", "K": "king",
    "+P": "promoted_pawn", "+L": "promoted_lance", "+N": "promoted_knight", "+S": "promoted_silver", "+B": "promoted_bishop", "+R": "promoted_rook"
};
let pieces_name_to_SFEN = {
    "pawn": "P", "lance": "L", "knight": "N", "silver": "S", "gold": "G", "bishop": "B", "rook": "R", "king": "K",
    "promoted_pawn": "+P", "promoted_lance": "+L", "promoted_knight": "+N", "promoted_silver": "+S", "promoted_bishop": "+B", "promoted_rook": "+R",
    "": "."
};

function betza_to_vector_moves(betza_moves) {
    const betza_atomic = {"W": [0, 1], "F": [1, 1], "D": [0, 2],"N": [1, 2], "A": [2, 2], "H": [0, 3], "C": [1, 3], "Z": [2, 3], "G": [3, 3]};
    const replace = {"R": ["WW"], "B": ["FF"], "Q": ["WW", "FF"], "K": ["W", "F"]};
    let pieces_move = {};
    function betza_prefix(prefixes, x, y) {
        if (prefixes.length === 0) return true;
        if (prefixes.includes("f")) {
            if (y < 0) return true;
        }
        if (prefixes.includes("ff")) {
            if (y < 0 && Math.abs(y) >= Math.abs(x)) return true;
        }
        if (prefixes.includes("fl")) {
            if (y < 0 && x > 0 && Math.abs(y) >= Math.abs(x)) return true;
        }
        if (prefixes.includes("fr")) {
            if (y < 0 && x < 0 && Math.abs(y) >= Math.abs(x)) return true;
        }
        if (prefixes.includes("fs")) {
            if (y < 0 && Math.abs(y) < Math.abs(x)) return true;
        }
        if (prefixes.includes("fh")) {
            if (y <= 0) return true;
        }
        if (prefixes.includes("b")) {
            if (y > 0) return true;
        }
        if (prefixes.includes("bb")) {
            if (y > 0 && Math.abs(y) >= Math.abs(x)) return true;
        }
        if (prefixes.includes("bl")) {
            if (y > 0 && x > 0 && Math.abs(y) >= Math.abs(x)) return true;
        }
        if (prefixes.includes("br")) {
            if (y > 0 && x < 0 && Math.abs(y) >= Math.abs(x)) return true;
        }
        if (prefixes.includes("bs")) {
            if (y > 0 && Math.abs(y) < Math.abs(x)) return true;
        }
        if (prefixes.includes("bh")) {
            if (y >= 0) return true;
        }
        if (prefixes.includes("l")) {
            if (x > 0) return true;
        }
        if (prefixes.includes("lf")) {
            if (y < 0 && x > 0 && Math.abs(y) < Math.abs(x)) return true;
        }
        if (prefixes.includes("lb")) {
            if (y > 0 && x > 0 && Math.abs(y) < Math.abs(x)) return true;
        }
        if (prefixes.includes("r")) {
            if (x < 0) return true;
        }
        if (prefixes.includes("rf")) {
            if (y < 0 && x < 0 && Math.abs(y) < Math.abs(x)) return true;
        }
        if (prefixes.includes("rb")) {
            if (y > 0 && x < 0 && Math.abs(y) < Math.abs(x)) return true;
        }
        if (prefixes.includes("v")) {
            if (y != 0 && Math.abs(y) >= Math.abs(x)) return true;
        }
        if (prefixes.includes("s")) {
            if (x != 0 && Math.abs(x) >= Math.abs(y)) return true;
        }
        return false;
    }
    function betza_parse(is_rider, prefixes, atomic_str) {
        const [move_x, move_y] = betza_atomic[atomic_str];
        let set1 = new Set();
        for (const i of [-1, 1]) {
            for (const j of [-1, 1]) {
                const [x1, y1] = [move_x * i, move_y * j];
                const str1 = JSON.stringify({"delta": [x1, y1], "move_type": is_rider ? "rider" : "leaper"});
                if (betza_prefix(prefixes, x1, y1)) {
                    set1.add(str1);
                }
                const [x2, y2] = [move_y * i, move_x * j];
                const str2 = JSON.stringify({"delta": [x2, y2], "move_type": is_rider ? "rider" : "leaper"});
                if (betza_prefix(prefixes, x2, y2)) {
                    set1.add(str2);
                }
            }
        }
        let lst = [];
        for (const str of set1) {
            const obj = JSON.parse(str);
            lst.push(obj);
        }
        return lst
    }
    for (const [piece_name, piece_betza] of Object.entries(betza_moves)) {
        let piece_betza_replaced_arr = [];
        let prefix1 = "";
        for (const s of piece_betza) {
            if (isupper(s)) {
                if (Object.hasOwn(replace, s)) {
                    for (const s1 of replace[s]) {
                        piece_betza_replaced_arr.push(prefix1, s1);
                    }
                } else {
                    piece_betza_replaced_arr.push(prefix1, s);
                }
                prefix1 = "";
            } else {
                prefix1 += s;
            }
        }
        const piece_betza_replaced = piece_betza_replaced_arr.join("");
        pieces_move[piece_name] = {"move": []};
        if (Object.hasOwn(promotion, piece_name)) {
            pieces_move[piece_name]["promotion"] = promotion[piece_name];
        }
        if (Object.hasOwn(non_promotion, piece_name)) {
            pieces_move[piece_name]["non_promotion"] = non_promotion[piece_name];
        }
        let prefixes = [];
        let prefix = "";
        let flag = false;
        let flag2 = false;
        let atomic_str = "";
        const opposite = {"f": "b", "l": "r", "b": "f", "r": "l"};
        for (const s of piece_betza_replaced) {
            if (flag) {
                const is_rider = s === atomic_str;
                if (prefix !== "") {
                    prefixes.push(prefix);
                }
                prefix = "";
                pieces_move[piece_name]["move"].push(...betza_parse(is_rider, prefixes, atomic_str));
                prefixes = [];
                flag = false;
                flag2 = s === atomic_str;
            }
            if (isupper(s)) {
                if (!flag2) {
                    flag = true;
                    atomic_str = s;
                }
                flag2 = false;
            } else {
                if (prefix === opposite[s] && prefix !== "h" && prefix !== "s" && prefix !== "") {
                    prefixes.push(prefix);
                    prefix = "";
                }
                prefix += s;
            }
        }
        if (flag) {
            const is_rider = false;
            if (prefix !== "") {
                prefixes.push(prefix);
            }
            prefix = "";
            pieces_move[piece_name]["move"].push(...betza_parse(is_rider, prefixes, atomic_str));
        }
    }
    return pieces_move;
}

function leaper_moves(board, turn, x, y, delta) {
    let [dx, dy] = delta;
    if (turn === 0) {
        dx *= -1;
        dy *= -1;
    }
    const x1 = x + dx;
    const y1 = y + dy;
    let moves = [];
    if (0 <= x1 && x1 < board_size_x && 0 <= y1 && y1 < board_size_y && board[x1][y1]["color"] !== turn) {
        moves.push({"old_x": x, "old_y": y, "is_drop": false, "new_x": x1, "new_y": y1, "dropped_piece": null, "is_promotion": false, "other": {}});
        if ((turn === 1 && (y1 < promote_line || y < promote_line) || turn === 0 && (y1 >= board_size_y - promote_line || y >= board_size_y - promote_line)) && pieces_move[board[x][y]["piece"]]["promotion"] !== undefined) {
            moves.push({"old_x": x, "old_y": y, "is_drop": false, "new_x": x1, "new_y": y1, "dropped_piece": null, "is_promotion": true, "other": {}});
        }
    }
    return moves;
}

function rider_moves(board, turn, x, y, delta) {
    let [dx, dy] = delta;
    if (turn === 0) {
        dx *= -1;
        dy *= -1;
    }
    let x1 = x + dx;
    let y1 = y + dy;
    let moves = [];
    while (0 <= x1 && x1 < board_size_x && 0 <= y1 && y1 < board_size_y && board[x1][y1]["color"] === -1) {
        moves.push({"old_x": x, "old_y": y, "is_drop": false, "new_x": x1, "new_y": y1, "dropped_piece": null, "is_promotion": false, "other": {}});
        if ((turn === 1 && (y1 < promote_line || y < promote_line) || turn === 0 && (y1 >= board_size_y - promote_line || y >= board_size_y - promote_line)) && pieces_move[board[x][y]["piece"]]["promotion"] !== undefined) {
            moves.push({"old_x": x, "old_y": y, "is_drop": false, "new_x": x1, "new_y": y1, "dropped_piece": null, "is_promotion": true, "other": {}});
        }
        x1 += dx;
        y1 += dy;
    }
    if (0 <= x1 && x1 < board_size_x && 0 <= y1 && y1 < board_size_y) {
        if (board[x1][y1]["color"] !== turn) {
            moves.push({"old_x": x, "old_y": y, "is_drop": false, "new_x": x1, "new_y": y1, "dropped_piece": null, "is_promotion": false, "other": {}});
            if ((turn === 1 && (y1 < promote_line || y < promote_line) || turn === 0 && (y1 >= board_size_y - promote_line || y >= board_size_y - promote_line)) && pieces_move[board[x][y]["piece"]]["promotion"] !== undefined) {
                moves.push({"old_x": x, "old_y": y, "is_drop": false, "new_x": x1, "new_y": y1, "dropped_piece": null, "is_promotion": true, "other": {}});
            }
        }
    }
    return moves;
}

function get_rule_delta(item, turn, x, y) {
    let from;
    const opponent = 1 - turn;
    const both = 2;
    let delta = [];
    let square_from = [];
    switch (item["type"]) {
        case "Annan":
            from = turn;
            if (item["delta"] === undefined) {
                delta.push([0, 1]);
            } else {
                delta.push(...item["delta"]);
            }
            break;
        case "Anhoku":
            from = turn;
            delta.push([0, -1]);
            break;
        case "Antouzai":
            from = turn;
            delta.push([-1, 0]);
            delta.push([1, 0]);
            break;
        case "Anki":
            from = turn;
            delta.push([1, 2]);
            delta.push([1, -2]);
            delta.push([-1, 2]);
            delta.push([-1, -2]);
            delta.push([2, 1]);
            delta.push([-2, 1]);
            delta.push([2, -1]);
            delta.push([-2, -1]);
            break;
        case "Taimen":
            from = opponent;
            if (item["delta"] === undefined) {
                delta.push([0, -1]);
            } else {
                delta.push(...item["delta"]);
            }
            break;
        case "Haimen":
            from = opponent;
            delta.push([0, 1]);
            break;
        case "Kimen":
            from = opponent;
            delta.push([1, 2]);
            delta.push([1, -2]);
            delta.push([-1, 2]);
            delta.push([-1, -2]);
            delta.push([2, 1]);
            delta.push([-2, 1]);
            delta.push([2, -1]);
            delta.push([-2, -1]);
            break;
        case "Taihaimen":
            from = opponent;
            delta.push([0, 1], [0, -1]);
            break;
        case "Jujimen":
            from = opponent;
            delta.push([0, 1], [0, -1], [1, 0], [-1, 0]);
            break;
        case "Tenkyo":
            from = both;
            square_from.push([board_size_x - 1 - x, board_size_y - 1 - y]);
            break;
    }
    if (turn === 0) {
        for (let i = 0; i < delta.length; i++) {
            delta[i] = [delta[i][0] * -1, delta[i][1] * -1];
        }
    }
    for (const [dx, dy] of delta) {
        square_from.push([x + dx, y + dy]);
    }
    return [from, square_from];
}

function can_piece_move(board, hand, turn, x, y, rules) {
    for (const rule of rules["moves"]) {
        switch (rule["type"]) {
            case "Madrasi": {
                if (board[x][y]["piece"] === "king") break;
                const moves = gen_moves(board, hand, 1 - turn, rules, false, {"moves": ["Madrasi"], "winning": [], "in_move": []});
                for (const move of moves) {
                    if (!move["is_drop"] && board[x][y]["piece"] === board[move["old_x"]][move["old_y"]]["piece"] && x === move["new_x"] && y === move["new_y"]) {
                        return false;
                    }
                }
                break;
            }
        }
    }
    return true;
}

function gen_moves(board, hand, turn, rules, legal_res = true, ignore = {"moves": [], "winning": [], "in_move": []}) {
    let now_rule = {};
    for (const [key, val] of Object.entries(ignore)) {
        const Arr1 = rules[key].filter(item => !val.includes(item["type"]));
        now_rule[key] = Arr1;
    }
    let moves = [];
    for (let x = 0; x < board_size_x; x++) {
        for (let y = 0; y < board_size_y; y++) {
            if (board[x][y]["color"] === turn) {
                let move_change_flag = true;
                for (let idx = 0; idx < now_rule["moves"].length; idx++) {
                    let item = now_rule["moves"][idx];
                    let [from, delta] = get_rule_delta(item, turn, x, y);
                    for (let idx1 = 0; idx1 < delta.length; idx1++) {
                        let [x1, y1] = delta[idx1];
                        if (0 <= x1 && x1 < board_size_x && 0 <= y1 && y1 < board_size_y && (board[x1][y1]["color"] === from || (board[x1][y1]["color"] !== -1 && from === 2))) {
                            move_change_flag = false;
                            const piece = board[x1][y1]["piece"];
                            if (piece !== "" && can_piece_move(board, hand, turn, x, y, now_rule)) {
                                for (let idx2 = 0; idx2 < pieces_move[piece]["move"].length; idx2++) {
                                    let move = pieces_move[piece]["move"][idx2];
                                    if (move["move_type"] === "leaper") {
                                        moves.push(...leaper_moves(board, turn, x, y, move["delta"]));
                                    } else if (move["move_type"] === "rider") {
                                        moves.push(...rider_moves(board, turn, x, y, move["delta"]));
                                    }
                                }
                            }
                        }
                    }
                }
                if (move_change_flag) {
                    const piece = board[x][y]["piece"];
                    if (piece !== "" && can_piece_move(board, hand, turn, x, y, now_rule)) {
                        for (let idx2 = 0; idx2 < pieces_move[piece]["move"].length; idx2++) {
                            let move = pieces_move[piece]["move"][idx2];
                            if (move["move_type"] === "leaper") {
                                moves.push(...leaper_moves(board, turn, x, y, move["delta"]));
                            } else if (move["move_type"] === "rider") {
                                moves.push(...rider_moves(board, turn, x, y, move["delta"]));
                            }
                        }
                    }
                }
            }
            for (const [piece, num] of Object.entries(hand[turn])) {
                let flag1 = true;
                if (num > 0 && flag1 && board[x][y]["color"] === -1) {
                    moves.push({"is_drop": true, "new_x": x, "new_y": y, "dropped_piece": piece, "other": {}});
                }
            }
        }
    }
    for (const rule of now_rule["moves"]) {
        switch (rule["type"]) {
            case "Circe": {
                let new_moves1 = [];
                for (const move of moves) {
                    const {old_x, old_y, is_drop, new_x, new_y, dropped_piece, is_promotion, other} = move;
                    if (is_drop || board[new_x][new_y]["color"] === -1 || board[new_x][new_y]["piece"] === "king") {
                        new_moves1.push(move);
                        continue;
                    }
                    let dist = Infinity;
                    let near = [];
                    let nonpromoted_piece;
                    if (pieces_move[board[new_x][new_y]["piece"]]["non_promotion"] === undefined) {
                        nonpromoted_piece = board[new_x][new_y]["piece"];
                    } else {
                        nonpromoted_piece = pieces_move[board[new_x][new_y]["piece"]]["non_promotion"];
                    }
                    const piece_startpos = pieces_startpos[board[new_x][new_y]["color"]][nonpromoted_piece];
                    if (piece_startpos === undefined) {
                        new_moves1.push(move);
                        continue;
                    }
                    for (const [x1, y1] of piece_startpos) {
                        const dist1 = (new_x - x1) ** 2 + (new_y - y1) ** 2;
                        if (dist1 < dist) {
                            dist = dist1;
                            near = [[x1, y1]];
                        } else if (dist1 === dist) {
                            near.push([x1, y1]);
                        }
                    }
                    if (near.length !== 0) {
                        let flag = true;
                        for (const xy of near) {
                            if (board[xy[0]][xy[1]]["color"] !== -1 && !(xy[0] === old_x && xy[1] === old_y)) continue;
                            let move1 = structuredClone(move);
                            move1["other"]["Circe"] = xy;
                            const [new_board, new_hand, new_turn] = make_move(board, hand, turn, now_rule, move1);
                            if (!has_unmovable_piece_or_nifu(new_board, now_rule)) {
                                new_moves1.push(move1);
                                flag = false;
                            }
                            
                        }
                        if (flag) {
                            new_moves1.push(move);
                        }
                    } else {
                        new_moves1.push(move);
                    }
                }
                moves = structuredClone(new_moves1);
                break;
            }
            case "AntiCirce": {
                let new_moves1 = [];
                for (const move of moves) {
                    const {old_x, old_y, is_drop, new_x, new_y, dropped_piece, is_promotion, other} = move;
                    if (is_drop || board[new_x][new_y]["color"] === -1) {
                        new_moves1.push(move);
                        continue;
                    }
                    let dist = Infinity;
                    let near = [];
                    let nonpromoted_piece;
                    if (pieces_move[board[old_x][old_y]["piece"]]["non_promotion"] === undefined) {
                        nonpromoted_piece = board[old_x][old_y]["piece"];
                    } else {
                        nonpromoted_piece = pieces_move[board[old_x][old_y]["piece"]]["non_promotion"];
                    }
                    const piece_startpos = pieces_startpos[board[old_x][old_y]["color"]][nonpromoted_piece];
                    if (piece_startpos === undefined) {
                        new_moves1.push(move);
                        continue;
                    }
                    for (const [x1, y1] of piece_startpos) {
                        const dist1 = (new_x - x1) ** 2 + (new_y - y1) ** 2;
                        if (dist1 < dist) {
                            dist = dist1;
                            near = [[x1, y1]];
                        } else if (dist1 === dist) {
                            near.push([x1, y1]);
                        }
                    }
                    if (near.length !== 0) {
                        let flag = true;
                        for (const xy of near) {
                            if (board[xy[0]][xy[1]]["color"] !== -1 && !(xy[0] === old_x && xy[1] === old_y)) continue;
                            let move1 = structuredClone(move);
                            move1["other"]["AntiCirce"] = xy;
                            const [new_board, new_hand, new_turn] = make_move(board, hand, turn, now_rule, move1);
                            if (!has_unmovable_piece_or_nifu(new_board, now_rule)) {
                                new_moves1.push(move1);
                                flag = false;
                            }
                        }
                        if (flag) {
                            new_moves1.push(move);
                        }
                    } else {
                        new_moves1.push(move);
                    }
                }
                moves = structuredClone(new_moves1);
                break;
            }
            case "PWC": {
                let new_moves1 = [];
                for (const move of moves) {
                    const {old_x, old_y, is_drop, new_x, new_y, dropped_piece, is_promotion, other} = move;
                    if (is_drop || board[new_x][new_y]["color"] === -1 || board[new_x][new_y]["piece"] === "king") {
                        new_moves1.push(move);
                        continue;
                    }
                    let near = [];
                    const [x1, y1] = [old_x, old_y];
                    near = [[x1, y1]];
                    if (near.length !== 0) {
                        let flag = true;
                        for (const xy of near) {
                            let move1 = structuredClone(move);
                            move1["other"]["PWC"] = xy;
                            const [new_board, new_hand, new_turn] = make_move(board, hand, turn, now_rule, move1);
                            if (!has_unmovable_piece_or_nifu(new_board, now_rule)) {
                                new_moves1.push(move1);
                                flag = false;
                            }
                        }
                        if (flag) new_moves1.push(move);
                    } else {
                        new_moves1.push(move);
                    }
                }
                moves = structuredClone(new_moves1);
                break;
            }
            case "Rifle": {
                let new_moves1 = [];
                for (const move of moves) {
                    const {old_x, old_y, is_drop, new_x, new_y, dropped_piece, is_promotion, other} = move;
                    if (is_drop || board[new_x][new_y]["color"] === -1) {
                        new_moves1.push(move);
                        continue;
                    }
                    let near = [];
                    const [x1, y1] = [old_x, old_y];
                    near = [[x1, y1]];
                    if (near.length !== 0) {
                        for (const xy of near) {
                            let move1 = structuredClone(move);
                            move1["other"]["Rifle"] = xy;
                            new_moves1.push(move1);
                        }
                    } else {
                        new_moves1.push(move);
                    }
                }
                moves = structuredClone(new_moves1);
                break;
            }
        }
    }
    if (legal_res) {
        let legal_moves = [];
        for (const move of moves) {
            if (is_legal_move(board, hand, turn, now_rule, move)) legal_moves.push(move);
        }
        moves = structuredClone(legal_moves);
    }
    for (const rule of rules["moves"]) {
        switch (rule["type"]) {
            case "Koko": {
                let new_moves1 = [];
                for (const move of moves) {
                    const {old_x, old_y, is_drop, new_x, new_y, dropped_piece, is_promotion, other} = move;
                    let flag = false;
                    for (let x = new_x - 1; x < new_x + 2; x++) {
                        for (let y = new_y - 1; y < new_y + 2; y++) {
                            if (!(0 <= x && x < board_size_x && 0 <= y && y < board_size_y)) continue;
                            if (!((old_x === x && old_y === y) || (new_x === x && new_y === y)) && board[x][y]["color"] !== -1) {
                                flag = true;
                            }
                        }
                    }
                    if (flag) new_moves1.push(move);
                }
                moves = structuredClone(new_moves1);
            }
        }
    }
    for (const rule of now_rule["moves"]) {
        switch (rule["type"]) {
            case "MustCapture": {
                let flag = false;
                for (const move of moves) {
                    if (board[move["new_x"]][move["new_y"]]["color"] !== -1) {
                        flag = true;
                        break;
                    }
                }
                if (flag) {
                    let moves1 = [];
                    for (const move of moves) {
                        if (board[move["new_x"]][move["new_y"]]["color"] !== -1) {
                            moves1.push(move);
                        }
                    }
                    moves = moves1;
                }
                break;
            }
            case "MustNotCapture": {
                let flag = false;
                for (const move of moves) {
                    if (board[move["new_x"]][move["new_y"]]["color"] === -1) {
                        flag = true;
                        break;
                    }
                }
                if (flag) {
                    let moves1 = [];
                    for (const move of moves) {
                        if (board[move["new_x"]][move["new_y"]]["color"] === -1 || board[move["new_x"]][move["new_y"]]["piece"] === "king") {
                            moves1.push(move);
                        }
                    }
                    moves = moves1;
                }
                break;
            }
            case "Maxi": {
                let maxi_dist = 0;
                let moves1 = [];
                for (const move of moves) {
                    let dist;
                    if (board[move["new_x"]][move["new_y"]]["piece"] === "king") {
                        dist = Infinity;
                    } else if (move["is_drop"]) {
                        dist = 1;
                    } else {
                        dist = (move["new_x"] - move["old_x"]) ** 2 + (move["new_y"] - move["old_y"]) ** 2;
                    }
                    if (maxi_dist === dist) {
                        moves1.push(move);
                    } else if (maxi_dist < dist) {
                        maxi_dist = dist;
                        moves1 = [move];
                    }
                }
                moves = moves1;
                break;
            }
            case "Mini": {
                let maxi_dist = Infinity;
                let moves1 = [];
                for (const move of moves) {
                    let dist;
                    if (board[move["new_x"]][move["new_y"]]["piece"] === "king") {
                        dist = 0;
                    } else if (move["is_drop"]) {
                        dist = 1;
                    } else {
                        dist = (move["new_x"] - move["old_x"]) ** 2 + (move["new_y"] - move["old_y"]) ** 2;
                    }
                    if (maxi_dist === dist) {
                        moves1.push(move);
                    } else if (maxi_dist > dist) {
                        maxi_dist = dist;
                        moves1 = [move];
                    }
                }
                moves = moves1;
                break;
            }
        }
    }
    let moves_1 = dedupeObjects(moves);
    return moves_1;
}

function dedupeObjects(arr) {
    const seen = new Map();
    for (const obj of arr) {
        const Key = JSON.stringify(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));
        if (!seen.has(Key)) {
            seen.set(Key, obj);
        }
    }
    return [...seen.values()];
}

function get_pieces_startpos(board) {
    let pieces_startpos = [{}, {}];
    for (let x = 0; x < board_size_x; x++) {
        for (let y = 0; y < board_size_y; y++) {
            if (board[x][y]["color"] !== -1) {
                const [c, p] = [board[x][y]["color"], board[x][y]["piece"]];
                if (!Object.hasOwn(pieces_startpos[c], p)) {
                    pieces_startpos[c][p] = [];
                }
                pieces_startpos[c][p].push([x, y]);
            }
        }
    }
    return pieces_startpos;
}

function make_move(board, hand, turn, rules, move) {
    let new_board = structuredClone(board);
    let new_hand = structuredClone(hand);
    const {old_x, old_y, is_drop, new_x, new_y, dropped_piece, is_promotion, other} = move;
    if (is_drop) {
        if (new_board[new_x][new_y]["color"] !== -1) return;
        new_board[new_x][new_y] = {"piece": dropped_piece, "color": turn};
        new_hand[turn][dropped_piece] -= 1;
    } else {
        if (new_board[new_x][new_y]["color"] === turn) return;
        const moved_piece = structuredClone(new_board[old_x][old_y]);
        new_board[old_x][old_y] = {"piece": "", "color": -1};
        let capture_flag = false;
        if (new_board[new_x][new_y]["color"] === 1 - turn) {
            capture_flag = true;
            let captured_piece;
            if (pieces_move[new_board[new_x][new_y]["piece"]]["non_promotion"] === undefined) {
                captured_piece = new_board[new_x][new_y]["piece"];
            } else {
                captured_piece = pieces_move[new_board[new_x][new_y]["piece"]]["non_promotion"];
            }
            if (Object.hasOwn(other, "Circe")) {
                const [x, y] = other["Circe"];
                new_board[x][y] = {"color": new_board[new_x][new_y]["color"], "piece": captured_piece};
            } else if (Object.hasOwn(other, "PWC")) {
                const [x, y] = other["PWC"];
                new_board[x][y] = structuredClone(new_board[new_x][new_y]);
            } else {
                new_hand[turn][captured_piece] += 1;
            }
            new_board[new_x][new_y] = {"piece": "", "color": -1};
        }
        let x, y;
        if (Object.hasOwn(other, "AntiCirce")) {
            [x, y] = other["AntiCirce"];
        } else if (Object.hasOwn(other, "Rifle")) {
            [x, y] = other["Rifle"];
        } else {
            [x, y] = [new_x, new_y];
        }
        new_board[x][y] = moved_piece;
        if (is_promotion) {
            new_board[x][y]["piece"] = pieces_move[new_board[x][y]["piece"]]["promotion"];
        }
        for (const rule of rules["in_move"]) {
            switch (rule["type"]) {
                case "Andernach": {
                    if (capture_flag && new_board[x][y]["piece"] !== "king") {
                        let new_board1 = structuredClone(new_board);
                        new_board1[x][y]["color"] = 1 - new_board1[x][y]["color"];
                        if (!has_unmovable_piece_or_nifu(new_board1, rules)) {
                            new_board = structuredClone(new_board1);
                        }
                    }
                    break;
                }
                case "AntiAndernach": {
                    if (!capture_flag && new_board[x][y]["piece"] !== "king") {
                        let new_board1 = structuredClone(new_board);
                        new_board1[x][y]["color"] = 1 - new_board1[x][y]["color"];
                        if (!has_unmovable_piece_or_nifu(new_board1, rules)) {
                            new_board = structuredClone(new_board1);
                        }
                    }
                    break;
                }
                case "SuperAndernach": {
                    if (new_board[x][y]["piece"] !== "king") {
                        let new_board1 = structuredClone(new_board);
                        new_board1[x][y]["color"] = 1 - new_board1[x][y]["color"];
                        if (!has_unmovable_piece_or_nifu(new_board1, rules)) {
                            new_board = structuredClone(new_board1);
                        }
                    }
                    break;
                }
            }
        }
    }
    let new_turn = 1 - turn;
    return [new_board, new_hand, new_turn];
}

function has_unmovable_piece_or_nifu(board, rules) {
    for (let x = 0; x < board_size_x; x++) {
        let pawn_count = [0, 0];
        for (let y = 0; y < board_size_y; y++) {
            if ((y === 0 && board[x][y]["color"] === 1 || y === board_size_y - 1 && board[x][y]["color"] === 0) && ["pawn", "lance", "knight"].includes(board[x][y]["piece"])) {
                let flag = true;
                for (const item of rules["moves"]) {
                    let [_, delta] = get_rule_delta(item, board[x][y]["color"], x, y);
                    for (let [x1, y1] of delta) {
                        if (0 <= x1 && x1 < board_size_x && 0 <= y1 && y1 < board_size_y) {
                            flag = false;
                            break;
                        }
                    }
                }
                if (flag) return true;
            }
            if ((y === 1 && board[x][y]["color"] === 1 || y === board_size_y - 2 && board[x][y]["color"] === 0) && board[x][y]["piece"] === "knight") {
                let flag = true;
                for (const item of rules["moves"]) {
                    let [_, delta] = get_rule_delta(item, board[x][y]["color"], x, y);
                    for (let [x1, y1] of delta) {
                        if (0 <= x1 && x1 < board_size_x && 0 <= y1 && y1 < board_size_y) {
                            flag = false;
                            break;
                        }
                    }
                }
                if (flag) return true;
            }
            if (board[x][y]["piece"] === "pawn") {
                pawn_count[board[x][y]["color"]] += 1;
            }
        }
        if (pawn_count[0] >= 2 || pawn_count[1] >= 2) return true;
    }
    return false;
}

function is_legal_move(board, hand, turn, rules, move) {
    const {old_x, old_y, is_drop, new_x, new_y, dropped_piece, is_promotion, other} = move;
    let [new_board, new_hand, new_turn] = make_move(board, hand, turn, rules, move);
    if (has_unmovable_piece_or_nifu(new_board, rules)) return false;
    const is_check = checkCheck(new_board, new_hand, new_turn, rules);
    if (rules["winning"].some((item) => (item["type"] == "Mate")) && is_check && is_drop && dropped_piece === "pawn") {
        const moves = gen_moves(new_board, new_hand, new_turn, rules);
        if (moves.length === 0) {
            return false;
        }
    }
    return !is_check;
}

function checkCheck(board, hand, turn, rules) {
    const moves = gen_moves(board, hand, turn, rules, false);
    for (const move of moves) {
        const [new_x, new_y] = [move["new_x"], move["new_y"]];
        if (board[new_x][new_y]["piece"] === "king") return true;
    }
    return false;
}

function get_winner(turn, winner) {
    if (winner === "draw") {
        return 2;
    } else if (winner === "current") {
        return turn;
    } else if (winner === "opponent") {
        return 1 - turn;
    }
    return;
}

function is_game_over(board, hand, rules) {
    let winner = [false, false, false];
    for (const turn of [0, 1]) {
        for (const item of rules["winning"]) {
            switch (item["type"]) {
                case "Mate": {
                    if (checkCheck(board, hand, turn, rules) && gen_moves(board, hand, 1 - turn, rules).length === 0) winner[get_winner(turn, item["winner"]) ?? turn] = true;
                    break;
                }
                case "Stalemate": {
                    if (!checkCheck(board, hand, turn, rules) && gen_moves(board, hand, 1 - turn, rules).length === 0) winner[get_winner(turn, item["winner"]) ?? 2] = true;
                    break;
                }
                case "Check": {
                    if (checkCheck(board, hand, turn, rules)) winner[get_winner(turn, item["winner"]) ?? turn] = true;
                    break;
                }
                case "N-Check": {
                    if (checkCheck(board, hand, turn, rules)) item["count"][turn]++;
                    if (item["count"][turn] >= item["need"]) winner[get_winner(turn, item["winner"]) ?? turn] = true;
                    break;
                }
                case "Try": {
                    let x, y;
                    if (item["square"] === undefined) {
                        [x, y] = [4, 0];
                    } else {
                        [x, y] = item["square"];
                    }
                    if (turn === 0) {
                        [x, y] = [board_size_x - 1 - x, board_size_y - 1 - y];
                    }
                    if (board[x][y]["piece"] === "king" && board[x][y]["color"] === turn) winner[get_winner(turn, item["winner"] ?? "current")] = true;
                    break;
                }
            }
        }
    }
    if (winner[2]) {
        return -1;
    } else if (winner[0] && !winner[1]) {
        return 0;
    } else if (!winner[0] && winner[1]) {
        return 1;
    } else if (winner[0] && winner[1]) {
        return -1;
    } else {
        return;
    }
}

function decodeSFEN(sfen) {
    const [board_str, turn_str, hand_str, plies_str] = sfen.split(" ");
    let board = [[]];
    let promoteFlag = false;
    let empty_length = 0;
    for (let i = 0; i < board_str.length; i++) {
        const s = board_str[i];
        if (s === "/") {
            for (let j = 0; j < empty_length; j++) {
                board[board.length - 1].push({"piece": "", "color": -1});
            }
            empty_length = 0;
            board.push([]);
        } else if (s === "+") {
            promoteFlag = true;
        } else if ("0123456789".includes(s)) {
            empty_length = empty_length * 10 + parseInt(s, 10);
        } else if (Object.hasOwn(SFEN_to_pieces_name, s.toUpperCase())) {
            for (let j = 0; j < empty_length; j++) {
                board[board.length - 1].push({"piece": "", "color": -1});
            }
            empty_length = 0;
            const color = isupper(s) ? 1 : 0;
            let piece;
            if (promoteFlag) {
                piece = "+" + s.toUpperCase();
            } else {
                piece = s.toUpperCase();
            }
            board[board.length - 1].push({"piece": SFEN_to_pieces_name[piece], "color": color});
            promoteFlag = false;
        } else {
            throw new Error(`your sfen is wrong: ${s}`);
        }
    }
    for (let j = 0; j < empty_length; j++) {
        board[board.length - 1].push({"piece": "", "color": -1});
    }
    board = board[0].map((_, col) => board.map((row) => row[col])).reverse();
    board_size_x = board.length;
    board_size_y = board[0].length;
    promote_line = board_size_y / 3 | 0;
    let turn = turn_str === "b" ? 1 : 0;
    let hand = [{}, {}];
    for (const key of Object.keys(pieces_name_to_SFEN)) {
        if (key === "") continue;
        hand[0][key] = 0;
        hand[1][key] = 0;
    }
    if (hand_str !== "-") {
        let pieces_count = 0;
        for (let i = 0; i < hand_str.length; i++) {
            const s = hand_str[i];
            if ("0123456789".includes(s)) {
                pieces_count = pieces_count * 10 + parseInt(s, 10);
            } else if (Object.hasOwn(SFEN_to_pieces_name, s.toUpperCase())) {
                const color = isupper(s) ? 1 : 0;
                let piece = s.toUpperCase();
                hand[color][SFEN_to_pieces_name[piece]] = pieces_count || 1;
                pieces_count = 0;
            }
        }
    }
    let plies = parseInt(plies_str, 10);
    const pieces_startpos = get_pieces_startpos(board);
    return [board, hand, turn, plies, pieces_startpos];
}

function encodeSFEN(board, hand, turn, plies) {
    let board_arr = [];
    let blank_count = 0;
    for (let y = 0; y < board_size_y; y++) {
        board_arr.push("");
        for (let x = board_size_x - 1; x >= 0; x--) {
            if (board[x][y]["color"] === -1) {
                blank_count++;
            } else {
                let piece = pieces_name_to_SFEN[board[x][y]["piece"]];
                if (board[x][y]["color"] === 0) {
                    piece = piece.toLowerCase();
                }
                if (blank_count > 0) {
                    board_arr[board_arr.length - 1] += blank_count.toString();
                }
                blank_count = 0;
                board_arr[board_arr.length - 1] += piece;
            }
        }
        if (blank_count > 0) {
            board_arr[board_arr.length - 1] += blank_count.toString();
        }
        blank_count = 0;
    }
    const board_str = board_arr.join("/");
    const turn_str = turn === 1 ? "b" : "w";
    let hand_arr = [];
    for (const color of [0, 1]) {
        for (const [key, val] of Object.entries(hand[color])) {
            if (val === 1) {
                hand_arr.push(pieces_name_to_SFEN[key]);
            } else if (val > 1) {
                hand_arr.push(`${val}${pieces_name_to_SFEN[key]}`);
            }
        }
    }
    const hand_str = hand_arr.join("") || "-";
    const plies_str = plies.toString();
    return `${board_str} ${turn_str} ${hand_str} ${plies_str}`;
}

function write_board(board, hand, turn) {
    function output_board(board, hand, turn) {
        let lines = [];
        let line = ["white_hand:"];
        for (const [piece, count] of Object.entries(hand[0])) {
            if (count > 0) {
                if (count == 1) {
                    let piece_sfen = pieces_name_to_SFEN[piece].toLowerCase();
                    line.push(piece_sfen);
                } else {
                    let piece_sfen = pieces_name_to_SFEN[piece].toLowerCase();
                    line.push(`${count}${piece_sfen}`);
                }
            }
        }
        lines.push(line.join(" "));
        lines.push("");
        line = [" "];
        for (let x = board_size_x; x >= 1; x--) {
            line.push(x.toString().padStart(2));
        }
        lines.push(line.join(" "));
        lines.push(" " + "-".repeat(board_size_x * 3 + 1));
        for (let y = 0; y < board_size_y; y++) {
            let line = ["|"];
            for (let x = board_size_x - 1; x >= 0; x--) {
                let piece = pieces_name_to_SFEN[board[x][y]["piece"]];
                if (board[x][y]["color"] === 0) {
                    piece = piece.toLowerCase();
                }
                piece = piece.padStart(2);
                line.push(piece);
            }
            line.push("|", `${alphabet[y]}`);
            lines.push(line.join(" "));
        }
        lines.push(" " + "-".repeat(board_size_x * 3 + 1));
        lines.push("");
        line = ["black_hand:"];
        for (const [piece, count] of Object.entries(hand[1])) {
            if (count > 0) {
                if (count == 1) {
                    let piece_sfen = pieces_name_to_SFEN[piece];
                    line.push(piece_sfen);
                } else {
                    let piece_sfen = pieces_name_to_SFEN[piece];
                    line.push(`${count}${piece_sfen}`);
                }
            }
        }
        lines.push(line.join(" "));
        lines.push("");
        lines.push(`turn: ${turn ? "b" : "w"}`);
        return lines.join("\n");
    }
    document.getElementById("board_main").textContent = output_board(board, hand, turn);
}

function write_info(board, hand, turn, rules) {
    let lines = ["rules:"];
    for (const kind_of_rule of Object.keys(rules)) {
        lines.push(`  ${kind_of_rule}`);
        let count = 0;
        for (const rule_ of rules[kind_of_rule]) {
            lines.push(`  ${count}: ${rule_["type"]}`);
            count++;
            for (const rule_detail of Object.keys(rule_)) {
                if (rule_detail !== "type") {
                    lines.push(`    - ${rule_detail}: ${rule_[rule_detail]}`);
                }
            }
        }
    }
    lines.push("legal_moves:");
    for (const move of get_usi_move(board, hand, turn, rules)) {
        lines.push(`- ${move}`);
    }
    document.getElementById("info_main").textContent = lines.join("\n");
}

function write_info_1() {
    function get_text_info_1(val) {
        let lines = [];
        if (typeof val === "string") {
            lines.push(`- ${val}`);
        } else if (Array.isArray(val)) {
            for (const val1 of val) {
                const res_lines = get_text_info_1(val1);
                for (const line of res_lines) {
                    lines.push(`${line}`);
                }
            }
        } else if (val !== null) {
            for (const [key1, val1] of Object.entries(val)) {
                lines.push(`- ${key1}`);
                const res_lines = get_text_info_1(val1);
                for (const line of res_lines) {
                    lines.push(`  ${line}`);
                }
            }
        }
        return lines;
    }
    let lines = ["rule command:"];
    for (const kind_of_rule of Object.keys(all_rules)) {
        lines.push(`  ${kind_of_rule}`);

    }
    document.getElementById("info_sub").textContent = get_text_info_1(all_rules).join("\n");
}

function write_info_2() {
    let lines = [];
    for (const [piece_name, piece_betza] of Object.entries(betza_moves)) {
        lines.push(`${piece_name}`);
        lines.push(`- sfen: ${pieces_name_to_SFEN[piece_name]}`);
        lines.push(`- betza: ${piece_betza}`);
    }
    document.getElementById("info_piece").textContent = lines.join("\n");
}

function write_winner() {
    let line = "Winner: ";
    if (winner === 1) {
        line += "black";
    } else if (winner === 0) {
        line += "white";
    } else if (winner === -1) {
        line += "Draw";
    } else if (winner === undefined) {
        line += "(none)";
    }
    document.getElementById("winner").textContent = line;
}

function render(board, hand, turn, rules) {
    write_board(board, hand, turn);
    write_info(board, hand, turn, rules);
    write_info_1();
    write_info_2();
    write_winner();
    document.getElementById("copied").textContent = "";
}

function get_usi_move(board, hand, turn, rules) {
    const moves = gen_moves(board, hand, turn, rules);
    let moves_usi = [];
    for (const move of moves) {
        const {old_x, old_y, is_drop, new_x, new_y, dropped_piece, is_promotion, other} = move;
        if (is_drop) {
            moves_usi.push(`${pieces_name_to_SFEN[dropped_piece]}*${new_x + 1}${alphabet[new_y]}`);
        } else {
            let move_usi = `${old_x + 1}${alphabet[old_y]}${new_x + 1}${alphabet[new_y]}${is_promotion ? "+" : ""}`;
            if (Object.hasOwn(other, "Circe")) {
                const [x, y] = other["Circe"];
                let p = pieces_name_to_SFEN[board[new_x][new_y]["piece"]];
                if (board[new_x][new_y]["color"] === 0) {
                    p = p.toLowerCase();
                }
                move_usi += `/${p}${x + 1}${alphabet[y]}`;
            }
            if (Object.hasOwn(other, "AntiCirce")) {
                const [x, y] = other["AntiCirce"];
                let p = pieces_name_to_SFEN[board[old_x][old_y]["piece"]];
                if (board[old_x][old_y]["color"] === 0) {
                    p = p.toLowerCase();
                }
                if (is_promotion) {
                    p = "+" + p;
                }
                move_usi += `/${p}${x + 1}${alphabet[y]}`;
            }
            if (Object.hasOwn(other, "PWC")) {
                const [x, y] = other["PWC"];
                let p = pieces_name_to_SFEN[board[new_x][new_y]["piece"]];
                if (board[new_x][new_y]["color"] === 0) {
                    p = p.toLowerCase();
                }
                if (is_promotion) {
                    p = "+" + p;
                }
                move_usi += `/${p}${x + 1}${alphabet[y]}`;
            }
            if (Object.hasOwn(other, "Rifle")) {
                const [x, y] = other["Rifle"];
                let p = pieces_name_to_SFEN[board[old_x][old_y]["piece"]];
                if (board[old_x][old_y]["color"] === 0) {
                    p = p.toLowerCase();
                }
                if (is_promotion) {
                    p = "+" + p;
                }
                move_usi += `/${p}${x + 1}${alphabet[y]}`;
            }
            moves_usi.push(move_usi);
        }
    }
    return moves_usi;
}

async function copy_rules(states) {
    const jsonStr = JSON.stringify(states);
    try {
        await navigator.clipboard.writeText(jsonStr);
        document.getElementById("copied").textContent = "copied!";
    } catch (err) {
        console.error("rule could not be copied:", err);
    }
}

let pieces_move = betza_to_vector_moves(betza_moves);
let board_size_x = 9;
let board_size_y = 9;
let promote_line = board_size_y / 3 | 0;
let rules = {"moves": [{"type": "Annan"}], "winning": [{"type": "Mate"}], "in_move": []};
let [board, hand, turn, plies, pieces_startpos] = decodeSFEN(annan_startpos);
let game_set = false;
let winner;
let game_history = [{"board": structuredClone(board), "hand": structuredClone(hand), "turn": structuredClone(turn), "rules": structuredClone(rules), "winner": structuredClone(winner), "game_set": structuredClone(game_set)}];
let history_idx = 0;

render(board, hand, turn, rules);

const move_input = document.getElementById('move_input');
move_input.addEventListener('keydown', (e) => {
    if (game_set) return;
    if (e.isComposing) return;
    if (e.key === "Enter") {
        const move_in = move_input.value.trim();
        if (!move_in) return;
        const moves = gen_moves(board, hand, turn, rules);
        let moves_usi = get_usi_move(board, hand, turn, rules);
        if (moves_usi.includes(move_in)) {
            const move = moves[moves_usi.indexOf(move_in)];
            [board, hand, turn] = make_move(board, hand, turn, rules, move);
            winner = is_game_over(board, hand, rules);
            if (winner !== undefined) {
                game_set = true;
            }
            game_history.splice(history_idx + 1);
            game_history.push({"board": structuredClone(board), "hand": structuredClone(hand), "turn": structuredClone(turn), "rules": structuredClone(rules), "winner": structuredClone(winner), "game_set": structuredClone(game_set)});
            history_idx++;
        }
        render(board, hand, turn, rules);
        move_input.value = "";
    }
});
const rule_input = document.getElementById('rule_input');
rule_input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === "Enter") {
        const rule_in = rule_input.value.trim();
        if (!rule_in) return;
        const rule_in_arr = rule_in.split(" ");
        if (rule_in_arr[0] === "add") {
            if (rule_in_arr[1] === "piece") {
                if (rule_in_arr.length === 5) {
                    const piece_name = rule_in_arr[2];
                    const piece_sfen = rule_in_arr[3];
                    if (piece_sfen.length === 1) {
                        if (!alphabet.toUpperCase().includes(piece_sfen)) return;
                    } else if (piece_sfen.length === 2) {
                        if (!(piece_sfen[0] === "+" && alphabet.toUpperCase().includes(piece_sfen[1]))) return;
                    } else {
                        return;
                    }
                    if (Object.hasOwn(SFEN_to_pieces_name, piece_sfen)) return;
                    if (Object.hasOwn(pieces_name_to_SFEN, piece_name)) return;
                    const piece_betza = rule_in_arr[4];
                    betza_moves[piece_name] = piece_betza;
                    SFEN_to_pieces_name[piece_sfen] = piece_name;
                    pieces_name_to_SFEN[piece_name] = piece_sfen;
                    if (piece_sfen.length === 2) {
                        promotion[SFEN_to_pieces_name[piece_sfen[1]]] = piece_name;
                        non_promotion[piece_name] = SFEN_to_pieces_name[piece_sfen[1]];
                    }
                    let new_pieces_move;
                    try {
                        new_pieces_move = betza_to_vector_moves(betza_moves);
                    } catch {
                        delete betza_moves[piece_name];
                        if (piece_sfen.length === 2) {
                            delete non_promotion[piece_name];
                            delete promotion[SFEN_to_pieces_name[piece_sfen[1]]];
                        }
                        delete SFEN_to_pieces_name[piece_sfen];
                        delete pieces_name_to_SFEN[piece_name];
                        throw new Error(`無効なBetzaです: ${piece_betza}`);
                    }
                    pieces_move = structuredClone(new_pieces_move);
                }
            } else {
                if (rule_in_arr.length < 3) return;
                let obj;
                try {
                    const str = rule_in_arr.slice(2).join(" ");
                    obj = JSON.parse(str);
                } catch {
                    obj = {"type": rule_in_arr[2]};
                    const str = rule_in_arr.slice(3).join(" ");
                    let now_str = [];
                    let now_arr = [];
                    for (const s of str) {
                        if (s === "=") {
                            const arr1 = now_str.join("").split(" ");
                            const str1 = arr1.slice(0, arr1.length - 1).join(" ");
                            if (str1.length !== 0) {
                                now_arr.push(str1);
                            }
                            now_arr.push(arr1[arr1.length - 1]);
                            now_str = [];
                        } else {
                            now_str.push(s);
                        }
                    }
                    const str1 = now_str.join("");
                    if (str1.length !== 0) {
                        now_arr.push(str1);
                    }
                    for (let i = 0; i < now_arr.length; i+=2) {
                        obj[now_arr[i]] = JSON.parse(now_arr[i+1]);
                    }
                }
                if (obj["type"] === "N-Check" && !Object.hasOwn(obj, "count")) {
                    obj["count"] = [0, 0];
                }
                if (obj["type"] === "Try" && Object.hasOwn(obj, "square")) {
                    if (/^[1-9][a-z]$/.test(obj["square"])) {
                        const [s1, s2] = obj["square"];
                        obj["square"] = [parseInt(s1) - 1, alphabet.indexOf(s2)];
                    }
                }
                rules[rule_in_arr[1]].push(obj);
            }
        } else if (rule_in_arr[0] === "delete") {
            if (rule_in_arr[1] === "piece") {
                const piece_sfen = rule_in_arr[2];
                const piece_name = SFEN_to_pieces_name[piece_sfen];
                if (!Object.hasOwn(SFEN_to_pieces_name, piece_sfen)) return;
                if (Object.hasOwn(non_promotion, piece_name)) {
                    delete promotion[non_promotion[piece_name]];
                    delete non_promotion[piece_name];
                }
                delete betza_moves[piece_name];
                delete SFEN_to_pieces_name[piece_sfen];
                delete pieces_name_to_SFEN[piece_name];
                pieces_move = betza_to_vector_moves(betza_moves);
            } else {
                if (rule_in_arr.length < 3) return;
                if (rule_in_arr[2] < rules[rule_in_arr[1]].length) {
                    rules[rule_in_arr[1]].splice(rule_in_arr[2], 1);
                }
            }
        } else if (rule_in_arr[0] === "restart") {
            const sfen_in = rule_in_arr.slice(1).join(" ");
            switch (sfen_in) {
                case "": {
                    [board, hand, turn, plies, pieces_startpos] = decodeSFEN(startpos);
                    break;
                }
                case "Minishogi": {
                    [board, hand, turn, plies, pieces_startpos] = decodeSFEN(minishogi_startpos);
                    break;
                }
                case "Annan": {
                    [board, hand, turn, plies, pieces_startpos] = decodeSFEN(annan_startpos);
                    break;
                }
                default:
                    [board, hand, turn, plies, pieces_startpos] = decodeSFEN(sfen_in);
                    break;
            }
            game_set = false;
            winner = undefined;
            for (const rule of rules["winning"]) {
                if (rule["type"] === "N-Check") {
                    rule["count"] = [0, 0];
                }
            }
            game_history = [{"board": structuredClone(board), "hand": structuredClone(hand), "turn": structuredClone(turn), "rules": structuredClone(rules), "winner": structuredClone(winner), "game_set": structuredClone(game_set)}];
            history_idx = 0;
        } else if (rule_in_arr[0] === "load") {
            let sfen;
            ({sfen, rules, winner, game_set, betza_moves, promotion, SFEN_to_pieces_name} = JSON.parse(rule_in_arr.slice(1).join(" ")));
            [board, hand, turn, plies, pieces_startpos] = decodeSFEN(sfen);
            pieces_move = betza_to_vector_moves(betza_moves);
            non_promotion = {};
            for (const [key, val] of Object.entries(promotion)) {
                non_promotion[val] = key;
            }
            pieces_name_to_SFEN = {"": "."};
            for (const [key, val] of Object.entries(SFEN_to_pieces_name)) {
                pieces_name_to_SFEN[val] = key;
            }
            game_history = [{"board": structuredClone(board), "hand": structuredClone(hand), "turn": structuredClone(turn), "rules": structuredClone(rules), "winner": structuredClone(winner), "game_set": structuredClone(game_set)}];
            history_idx = 0;
        }
        render(board, hand, turn, rules);
        rule_input.value = "";
    }
});
const board_input = document.getElementById('board_main');
board_input.addEventListener('keydown', (e) => {
    switch (e.key) {
        case "ArrowLeft": {
            e.preventDefault();
            if (history_idx > 0) {
                history_idx--;
                const position = structuredClone(game_history[history_idx]);
                ({board, hand, turn, rules, winner, game_set} = position);
                render(board, hand, turn, rules);
            }
            break;
        }
        case "ArrowRight": {
            e.preventDefault();
            if (history_idx < game_history.length - 1) {
                history_idx++;
                const position = structuredClone(game_history[history_idx]);
                ({board, hand, turn, rules, winner, game_set} = position);
                render(board, hand, turn, rules);
            }
            break;
        }
    }
});
document.getElementById('copy_rules_btn').addEventListener('click', (e) => (copy_rules(
    {
        "sfen": encodeSFEN(board, hand, turn, 1),
        "rules": rules,
        "winner": winner,
        "game_set": game_set,
        "betza_moves": betza_moves,
        "promotion": promotion,
        "SFEN_to_pieces_name": SFEN_to_pieces_name
    }
)));
