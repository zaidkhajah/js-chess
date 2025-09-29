
import { PAWN, EMPTY_SQUARE, D, OT, KNIGHT_JUMPS, KNIGHT, ROW_COL_DIR, QUEEN, ROOK, DIAG_DIR, BISHOP, KING } from "./constants.js"
import { areArraysEqual } from "./support-functions.js";

const initStartBoardSetup = function() {
    return [
        ["wr", "wh", "wb", "wq", "wk", "wb", "wh", "wr"],
        ["wp", "wp", "wp", "wp", "wp", "wp", "wp", "wp"],
        Array(8).fill(EMPTY_SQUARE), Array(8).fill(EMPTY_SQUARE),
        Array(8).fill(EMPTY_SQUARE), Array(8).fill(EMPTY_SQUARE),
        ["bp", "bp", "bp", "bp", "bp", "bp", "bp", "bp"],
        ["br", "bh", "bb", "bq", "bk", "bb", "bh", "br"],
    ];
}

const board = initStartBoardSetup()

const isPosOnBoard = function (i, j) {
    if (i > 0 && j > 0 && i < R && j < C) return true
    return false
}

const getAttackerRCD = function (board, t, r, c, att, a) {
    if (!isPosOnBoard(r, c)) return false;
    const [ts, ps] = board[r][c];
    if (ts + ps === EMPTY_SQUARE) return true
    if (ts == t) return false;
    if (ps != QUEEN && ps != a) return false;
    if (ps === QUEEN) {
        att.push([r,c,QUEEN]);
        return false;
    }
    if (ps === a) {
        att.push([r,c,a])
        return false;
    }
}

const isAttackedSquare = function(board, t, i, j) {
    const att = []
    const [d, ot] = [D[t], OT[t]]
    // is the square attacked by a pawn.
    let r = i + d;
    for (let c of [j + 1, j - 1]) {
        if (isPosOnBoard(r, c) && board[r][c] == ot + PAWN) att.push([r, c, PAWN])
    }

    // is the square attacked by a knight
    for (let [di, dj] of KNIGHT_JUMPS) {
        const [r, c] = [i + di, j + dj]
        if (isPosOnBoard(r, c) && board[r][c] == ot + KNIGHT) att.push([r, c, KNIGHT])
    }

    // is the square attacked by a rook or a queen
    for (let [di, dj] of ROW_COL_DIR) {
        for (let r = i + di, c = j + dj; isPosOnBoard(r, c); r += di, c += dj) {
            if (getAttackerRCD(board, t, r, c, att, ROOK)) continue;
            break;
        }
    }

    // is the square attacked by a bishop or a queen
    for (let [di, dj] of DIAG_DIR) {
        for (let r = i + di, c = j + dj; isPosOnBoard(r, c); r += di, c += dj) {
            if (getAttackerRCD(board, t, r, c, att, BISHOP)) continue;
            break;
        }
    }

    // is the square attacked by the king
    for (let [di, dj] of [...ROW_COL_DIR, ...DIAG_DIR]) {
        const [r, c] = [i + di, j + dj];
        if (isPosOnBoard(r, c) && board[r][c] == ot + KING) {
            att.push([r,c,KING]);
            break;
        }
    }
    return att;
}

const getKingMoves = function (board, i, j, t) {
    const moves = [];
    board[i][j] = EMPTY_SQUARE;
    for (let [di, dj] of [...ROW_COL_DIR, ...DIAG_DIR]) {
        const [r, c] = [i + di, j + dj];
        if (!isPosOnBoard(r, c) || board[r][c][0] == t || isAttackedSquare(board, t, r, c)) continue;
        moves.push([r, c]);
    }
    board[i][j] == t + "k";
    return moves;
}

const addRCDMove = function (board, moves, t, r, c) {
    if (board[r][c] === EMPTY_SQUARE) {
        moves.push([r, c]);
        return true;
    }
    if (board[r][c][0] !== t) {
        moves.push([r, c])
    }
    return false
}

const getBishopMoves = function (board, i, j, t) {
    const moves = [];
    for (let [di, dj] of DIAG_DIR) {
        for (let r=i+di, c=j+dj; isPosOnBoard(r, c); r+=di, c+=dj) {
            if (!addRCDMove(board, moves, t, r, c)) break;
        }
    }
    return moves;
}

const getRookMoves = function (board, i, j, t) {
    const moves = [];
    for (let [di, dj] of ROW_COL_DIR) {
        for (let r=i+di, c=j+dj; isPosOnBoard(r, c); r+=di, c+=dj) {
            if (!addRCDMove(board, moves, t, r, c)) break;
        }
    }
    return moves;
}

const getQueenMoves = function (board, i, j, t) {
    return [...getBishopMoves(board, i, j, t), ...getRookMoves(board, i, j, t)];
}

const getKnightMoves = function (board, i, j, t) {
    const moves = [];
    for (let [di, dj] of KNIGHT_JUMPS) {
        const [r, c] = [i + di, j + dj];
        if (isPosOnBoard(r, c) && board[r][c][0] !== t) moves.push([r,c]);
    }
    return moves;
}

const getPawnMoves = function (board, i, j, t) {
    const r0 = t === "w" ? 1 : 6;
    const d = D[t];
    const ot = OT[t]
    const moves = [];
    
    if (isPosOnBoard(i + d, j) && board[i + d][j] === EMPTY_SQUARE) moves.append([i + d][j]);
    if (i === r0 && board[i + d][j] === EMPTY_SQUARE && board[i + 2*d][j] === EMPTY_SQUARE) moves.append([i + 2 * d, j]);

    if (isPosOnBoard(i + d, j + 1) && board[i + d][j + 1][0] === ot) moves.append([i + d][j + 1])
    if (isPosOnBoard(i + d, j - 1) && board[i + d][j - 1][0] === ot) moves.append([i + d][j - 1])
}

const getAnPassant = function (board, i, j, t, lastMove) {
    if (!board[i][j] === t + PAWN) return null
    const ot = OT[t];
    const rot = ot === "w" ? 1 : 6;
    // a move is composed as follows: ["tp", [start], [end], "ep"]
    for (let c of [j + 1, j - 1]) {
        if (board[i][c] === ot + PAWN && lastMove[0] === ot + PAWN && areArraysEqual(lastMove[1], [rot, c]) && areArraysEqual(lastMove[2], [i, c])) {
            return [i + d, c];
        }
    }
}

const getVector = function (i1, j1, i2, j2) {
    // get d vector (di, dj) that points from square (i1, j1) to square (i2, j2) if they are on the same line (RCD).
    if (i1 === i2) return [0, j2 > j1 ? 1 : -1]; // same rank
    if (j2 === j1) return [i2 > i1 ? 1 : -1, 0]; // same file
    if (Math.abs(i2 - i1) === Math.abs(j2 - j1)) return [i2 > i1 ? 1 : -1,  j2 > j1 ? 1 : -1]  // same diagonal.
    return null;
}

const isPinned = function (board, t, i, j, ki, kj) {
    // start from the king position and move outward in RCD directions to check for pinned piece.
    const ot = OT[t];
    const passedP = false;
    let a;
    const d = getVector(ki, kj, i, j) // get the vector that points from the king to the piece.
    if (!d) return false; // the king and the piece are not on the same line.
    a = (d[0] && d[1]) ? BISHOP : ROOK;
    for (let r = i + d[0], c = j + d[1]; isPosOnBoard(r, c); r += d[0], c += d[1]) {
        const p = board[r][c];
        if (p === EMPTY_SQUARE) continue;
        if (r === i && c === j) passedP = true;
        if (!passedP) return false;
        if (p === ot + QUEEN) return [r,c,QUEEN];
        if (p === ot + a) return [r,c,a];
        else return false;
    }
    return false
}

const getSquaresBetween = function (i1, j1, i2, j2) {
    const d = getVector(i1, j1, i2, j2);
    if (!d) return [];
    const squares = [];
    for (let r = i + d[0], c = j + d[1]; isPosOnBoard(r, c); r += d[0], c += d[1]) squares.push([r, c]);
    return squares;
}

const getCheckBlockPositions = function (ki, kj, ci, cj) {
    return getSquaresBetween(ki, kj, ci, cj);
}

 

export { board }