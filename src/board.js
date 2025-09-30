
import { PAWN, EMPTY_SQUARE, D, OT, KNIGHT_JUMPS, KNIGHT, ROW_COL_DIR, QUEEN, ROOK, DIAG_DIR, BISHOP, KING, R, C } from "./constants.js"
import { areArraysEqual, includesArray } from "./support-functions.js";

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

const board = initStartBoardSetup();

class GameController {
    constructor (brd = board) {
        this.brd = brd;
        this.cp = "w";
        this.pm = [];
        this.t = null;
        this.p = null;
        this.oi = null;
        this.oj = null;
        this.anPassant = null;
        this.castling = [null, null];
        this.movesHistory = [];
    }

    switchPlayer() {
        this.cp = this.cp === "w" ? "b" : "w";
    }

    printBoard () {
        for (let row of this.brd) {
            console.log(row.join(" | "))
        }
    }

    isPosOnBoard (i, j) {
        if (i >= 0 && j >= 0 && i < R && j < C) return true;
        return false;
    }

    getAttackerRCD (t, r, c, att, a) {
    if (!this.isPosOnBoard(r, c)) return false;
    const [ts, ps] = this.brd[r][c];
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

    isAttackedSquare (t, i, j) {
        const att = []
        const [d, ot] = [D[t], OT[t]]
        // is the square attacked by a pawn.
        let r = i + d;
        for (let c of [j + 1, j - 1]) {
            if (this.isPosOnBoard(r, c) && this.brd[r][c] == ot + PAWN) att.push([r, c, PAWN])
        }

        // is the square attacked by a knight
        for (let [di, dj] of KNIGHT_JUMPS) {
            const [r, c] = [i + di, j + dj]
            if (this.isPosOnBoard(r, c) && this.brd[r][c] == ot + KNIGHT) att.push([r, c, KNIGHT])
        }

        // is the square attacked by a rook or a queen
        for (let [di, dj] of ROW_COL_DIR) {
            for (let r = i + di, c = j + dj; this.isPosOnBoard(r, c); r += di, c += dj) {
                if (this.getAttackerRCD(t, r, c, att, ROOK)) continue;
                break;
            }
        }

        // is the square attacked by a bishop or a queen
        for (let [di, dj] of DIAG_DIR) {
            for (let r = i + di, c = j + dj; this.isPosOnBoard(r, c); r += di, c += dj) {
                if (this.getAttackerRCD(t, r, c, att, BISHOP)) continue;
                break;
            }
        }

        // is the square attacked by the king
        for (let [di, dj] of [...ROW_COL_DIR, ...DIAG_DIR]) {
            const [r, c] = [i + di, j + dj];
            if (this.isPosOnBoard(r, c) && this.brd[r][c] == ot + KING) {
                att.push([r,c,KING]);
                break;
            }
        }
        return att;
    }

    getKnightMoves (i, j, t) {
        const moves = [];
        for (let [di, dj] of KNIGHT_JUMPS) {
            const [r, c] = [i + di, j + dj];
            if (this.isPosOnBoard(r, c) && this.brd[r][c][0] !== t) moves.push([r,c]);
        }
        return moves;
    }

    getKingMoves (i, j, t) {
        const moves = [];
        this.brd[i][j] = EMPTY_SQUARE;
        for (let [di, dj] of [...ROW_COL_DIR, ...DIAG_DIR]) {
            const [r, c] = [i + di, j + dj];
            if (!this.isPosOnBoard(r, c) || this.brd[r][c][0] == t || isAttackedSquare(t, r, c)) continue;
            moves.push([r, c]);
        }
        this.brd[i][j] == t + "k";
        return moves;
    }

    addRCDMove (moves, t, r, c) {
        if (this.brd[r][c] === EMPTY_SQUARE) {
            moves.push([r, c]);
            return true;
        }
        if (this.brd[r][c][0] !== t) {
            moves.push([r, c])
        }
        return false
    }

    getBishopMoves (i, j, t) {
        const moves = [];
        for (let [di, dj] of DIAG_DIR) {
            for (let r=i+di, c=j+dj; this.isPosOnBoard(r, c); r+=di, c+=dj) {
                if (!this.addRCDMove(moves, t, r, c)) break;
            }
        }
        return moves;
    }

    getRookMoves (i, j, t) {
        const moves = [];
        for (let [di, dj] of ROW_COL_DIR) {
            for (let r=i+di, c=j+dj; this.isPosOnBoard(r, c); r+=di, c+=dj) {
                if (!this.addRCDMove(moves, t, r, c)) break;
            }
        }
        return moves;
    }

    getQueenMoves (i, j, t) {
        return [...this.getBishopMoves(i, j, t), ...this.getRookMoves(i, j, t)];
    }

    getPawnMoves (i, j, t) {
        const r0 = t === "w" ? 1 : 6;
        const d = D[t];
        const ot = OT[t]
        const moves = [];
        
        if (this.isPosOnBoard(i + d, j) && this.brd[i + d][j] === EMPTY_SQUARE) moves.push([i + d, j]);
        if (i === r0 && this.brd[i + d][j] === EMPTY_SQUARE && this.brd[i + 2*d][j] === EMPTY_SQUARE) moves.push([i + 2 * d, j]);

        if (this.isPosOnBoard(i + d, j + 1) && this.brd[i + d][j + 1][0] === ot) moves.push([i + d, j + 1])
        if (this.isPosOnBoard(i + d, j - 1) && this.brd[i + d][j - 1][0] === ot) moves.push([i + d, j - 1])
        return moves;
    }

    getAnPassant (i, j, t, lastMove) {
        if (!this.brd[i][j] === t + PAWN) return;
        const ot = OT[t];
        const rot = ot === "w" ? 1 : 6;
        // a move is composed as follows: ["tp", [start], [end], "ep"]
        for (let c of [j + 1, j - 1]) {
            if (this.brd[i][c] === ot + PAWN && lastMove[0] === ot + PAWN && areArraysEqual(lastMove[1], [rot, c]) && areArraysEqual(lastMove[2], [i, c])) {
                this.anPassant = [i + D[t], c];
            }
        }
    }

    getPieceMoves (i, j) {
        this.anPassant = null;
        const [t, p] = this.brd[i][j];
        if (t !== this.cp) {
            console.log(`its ${this.cp}'s turn. choose a ${this.cp} piece`);
            return;
        }
        if (p === KNIGHT) this.pm = this.getKnightMoves(i, j, t);
        if (p === PAWN) {
            this.pm = this.getPawnMoves(i, j, t);
            this.getAnPassant(i, j, t, this.movesHistory.at(-1));
        }
        if (p === QUEEN) this.pm =  this.getQueenMoves(i, j, t);
        if (p === ROOK) this.pm =  this.getRookMoves(i, j, t);
        if (p === BISHOP) this.pm = this.getBishopMoves(i, j, t);
        if (p === KING) {
            this.pm = this.getKingMoves(i, j, t);
        };
        [this.t, this.p, this.oi, this.oj] = [t, p, i, j];
        if (this.anPassant) return [...this.pm, this.anPassant];
        return this.pm;
    }

    movePiece (i, j) {
        if (!(this.t && this.p && this.pm)) return;
        if (includesArray(this.pm, [i, j])) {
            console.log(this.oi, this.oj);
            this.movesHistory.push([this.t + this.p, [this.oi, this.oj], [i, j], this.brd[this.oi][this.oj]]);
            this.brd[i][j] = this.t + this.p;
            this.brd[this.oi][this.oj] = EMPTY_SQUARE;

            const changedSquaresIndices = [[i, j], [this.oi, this.oj]];

            [this.t, this.p, this.pm, this.oi, this.oj] = [null, null, null, null, null];
            this.switchPlayer();
            return changedSquaresIndices;
        }
        if (this.anPassant && areArraysEqual(this.anPassant, [i, j])) {
            console.log(2);
            this.movesHistory.push([this.t + this.p, [this.oi, this.oj], [i, j], this.brd[this.oi][j]]);
            this.brd[i][j] = this.t + this.p;
            this.brd[this.oi][this.oj] = EMPTY_SQUARE;
            this.brd[this.oi][j] = EMPTY_SQUARE;
            const changedSquaresIndices = [[i, j], [this.oi, this.oj], [this.oi, j]];
            [this.t, this.p, this.pm, this.oi, this.oj] = [null, null, null, null, null];
            this.switchPlayer();
            return changedSquaresIndices;
        }
        return;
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
    for (let r = i + d[0], c = j + d[1]; this.isPosOnBoard(r, c); r += d[0], c += d[1]) {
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
    for (let r = i + d[0], c = j + d[1]; this.isPosOnBoard(r, c); r += d[0], c += d[1]) squares.push([r, c]);
    return squares;
}

const getCheckBlockPositions = function (ki, kj, ci, cj) {
    return getSquaresBetween(ki, kj, ci, cj);
}


export { GameController }