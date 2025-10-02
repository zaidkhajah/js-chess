
import { PAWN, EMPTY_SQUARE, D, OT, KNIGHT_JUMPS, KNIGHT, ROW_COL_DIR, QUEEN, ROOK, DIAG_DIR, BISHOP, KING, R, C } from "./constants.js"
import { areArraysEqual, includesArray, range } from "./support-functions.js";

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

// const board = [
//     ["  ","  ","  ","  ","  ","  ","  ","  "], 
//     ["  ","  ","  ","  ","  ","  ","  ","  "], 
//     ["  ","  ","  ","  ","  ","  ","  ","  "],  
//     ["  ","  ","  ","  ","wr","  ","  ","  "],  
//     ["  ","  ","  ","  ","  ","  ","  ","  "],  
//     ["  ","wk","  ","  ","  ","  ","  ","  "],  
//     ["  ","  ","  ","  ","wq","  ","  ","  "],  
//     ["bk","  ","  ","  ","  ","  ","  ","  "],
// ]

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
        this.kwb = this.getKingPosition();

        this.anPassant = null;
        this.castling = null;
        this.checks = [];
        this.checkBlockers = [];
        this.updateCheck();
        this.movesHistory = [];
    }

    getKingPosition () {
        const kwb = {};
        for (let i=0;i<R;i++) {
            for (let j=0;j<C;j++) {
                if (this.brd[i][j] === "w" + KING) kwb["w"] = [i, j];
                if (this.brd[i][j] === "b" + KING) kwb["b"] = [i, j];
            }
        }
        return kwb;
    }

    updateCheck () {
        this.checks = this.isAttackedSquare(this.cp, ...this.kwb[this.cp]);
        if (this.checks.length > 1) this.checkBlockers = []; // you cannot block a double check. you have to move the king.
        if (this.checks.length === 1) {
            this.checkBlockers = this.getSquaresBetween(...this.kwb[this.cp], ...this.checks[0]);
        }
        if (this.checks.length === 0) this.checkBlockers = [];
    }

    switchPlayer() {
        this.cp = this.cp === "w" ? "b" : "w";
        // get all checks as soon as the current player makes his move and get all blocking positions.
        this.updateCheck();
        if (this.isCheckMate) console.log("CheckMate");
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

    getVector (i1, j1, i2, j2) {
        // get d vector (di, dj) that points from square (i1, j1) to square (i2, j2) if they are on the same line (RCD).
        if (i1 === i2) return [0, j2 > j1 ? 1 : -1]; // same rank
        if (j2 === j1) return [i2 > i1 ? 1 : -1, 0]; // same file
        if (Math.abs(i2 - i1) === Math.abs(j2 - j1)) return [i2 > i1 ? 1 : -1,  j2 > j1 ? 1 : -1]  // same diagonal.
        return null;
    }

    getSquaresBetween (i1, j1, i2, j2) {
        // returns all the squares between (i1, j1) and (i2, j2) inlcuding (i2, j2)
        const d = this.getVector(i1, j1, i2, j2);
        if (!d) return [];
        const squares = [];
        for (let r = i1 + d[0], c = j1 + d[1]; this.isPosOnBoard(r, c); r += d[0], c += d[1]) {
            squares.push([r, c]);
            if (areArraysEqual([r, c], [i2, j2])) break;
        }
        return squares;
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
            if (!this.isPosOnBoard(r, c) || this.brd[r][c][0] == t || this.isAttackedSquare(t, r, c).length > 0) continue;
            moves.push([r, c]);
        }
        this.brd[i][j] = t + KING;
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

    canCastle (t, ki, kj) {
        if (this.checks.length > 0) return;
        
        const r0 = t === "w" ? 0 : 7;
        if (ki !== r0 || kj != 4) return;
        
        // has the king moved previously.
        for (let m of this.movesHistory) if (m[0] == t + KING) return;

        const c = [ [[r0, 2], [r0, 3]], [[r0, 6], [r0, 5]] ];

        for (const [index, j] of [0, 7].entries()) {
            const r = this.brd[r0][j];
            if (r !== t + ROOK) {
                c[index] = null;
                continue;
            }
            for (let m of this.movesHistory) {
                if (m[0] == t + ROOK && areArraysEqual(m[1], [r0, j])) c[index] = null;
            }
            if (c[index] === null) continue;

            const [s, e] = j === 0 ? [1, 4] : [5, 7];
            for (let k of range(s, e)) {
                if (this.brd[r0][k] !== EMPTY_SQUARE) c[index] = null;
                if (this.isAttackedSquare(t, r0, k).length > 0) c[index] = null; 
            }
        }
        if (c[0] === null && c[1] === null) return null;
        return c.filter(pos => pos);
    }

    isPinned (t, i, j) {
        // start from the king position and move in the direction of the piece in question to check if it is pinned by a queen, bishop or a rook.
        const ot = OT[t];
        let passedP = false;
        const [ki, kj] = this.kwb[t];
        const d = this.getVector(ki, kj, i, j) // get the vector that points from the king to the piece.
        if (!d) return false; // the king and the piece are not on the same line.
        const a = (d[0] !== 0 && d[1] !== 0) ? BISHOP : ROOK;
        for (let r = ki + d[0], c = kj + d[1]; this.isPosOnBoard(r, c); r += d[0], c += d[1]) {
            const p = this.brd[r][c];
            if (p === EMPTY_SQUARE) continue;
            if (r === i && c === j) {
                passedP = true;
                continue;
            }
            if (!passedP) return false;
            if (p === ot + QUEEN) return [r,c];
            if (p === ot + a) return [r,c];
            else return false;
        }
        return false
    }

    isCheckMate () {
        if (this.checks.length === 0) return false;
        if (this.checks.length > 1) {
            const kmoves = this.getPieceMoves(...this.kwb[this.cp]);
            if (kmoves.length > 0) return false;
            else return true;
        }
        if (this.checks === 1) {
            const moves = this.getAllPiecesMoves();
            if (moves.length > 0) return false;
            else return true;
        }
    }

    getAllPiecesMoves () {
        moves = [];
        for (let i=0;i<R;i++) {
            for (let j=0;j<C;j++) {
                const [t, p] = this.brd[i][j];
                if (t !== this.cp) continue;
                moves.push(...this.getPieceMoves(i, j));
            }
        }
        return moves;
    }

    getPieceMoves (i, j) {
        this.anPassant = null;
        this.castling = null;
        let pinnerPos;
        const [t, p] = this.brd[i][j];
        this.pm = null;

        if (t !== this.cp) {
            console.log(`its ${this.cp}'s turn. choose a ${this.cp} piece`);
            return;
        }

        if (this.checks.length > 1 && p !== KING) {
            console.log("you are king is double checked you have to move the king.")
            return;
        }

        if (p !== KING) pinnerPos = this.isPinned(t, i, j);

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
            this.castling = this.canCastle(t, i, j);
        };
        [this.t, this.p, this.oi, this.oj] = [t, p, i, j];

        if (this.checks.length === 1 && p !== KING) {
            this.pm = this.pm.filter( position => includesArray(this.checkBlockers, position));
            if (this.anPassant) this.anPassant = includesArray(this.checkBlockers, this.anPassant) ? this.anPassant : null;
        }

        if (pinnerPos) {
            const kPin = this.getSquaresBetween(...this.kwb[t], ...pinnerPos);
            this.pm = this.pm.filter( pos => includesArray(kPin, pos));
        }

        if (this.anPassant) return [...this.pm, this.anPassant];
        if (this.castling) return [...this.pm, ...this.castling.map(element => element[0])];
        return this.pm;
    }

    movePiece (i, j) {
        if (!(this.t && this.p && this.pm)) return;
        if (includesArray(this.pm, [i, j])) {
            this.movesHistory.push([this.t + this.p, [this.oi, this.oj], [i, j], this.brd[this.oi][this.oj]]);
            this.brd[i][j] = this.t + this.p;
            this.brd[this.oi][this.oj] = EMPTY_SQUARE;

            if (this.p === KING) this.kwb[this.t] = [i, j];

            const changedSquaresIndices = [[i, j], [this.oi, this.oj]];

            [this.t, this.p, this.pm, this.oi, this.oj] = [null, null, null, null, null];
            this.switchPlayer();
            return changedSquaresIndices;
        }
        if (this.anPassant && areArraysEqual(this.anPassant, [i, j])) {
            this.movesHistory.push([this.t + this.p, [this.oi, this.oj], [i, j], this.brd[this.oi][j]]);
            this.brd[i][j] = this.t + this.p;
            this.brd[this.oi][this.oj] = EMPTY_SQUARE;
            this.brd[this.oi][j] = EMPTY_SQUARE;
            const changedSquaresIndices = [[i, j], [this.oi, this.oj], [this.oi, j]];
            [this.t, this.p, this.pm, this.oi, this.oj] = [null, null, null, null, null];
            this.switchPlayer();
            return changedSquaresIndices;
        }

        if (this.castling && includesArray(this.castling.map(e => e[0]), [i, j])) {
            const c = this.castling.filter(e => includesArray(e, [i, j]))[0];
            const rc = c[0][1] > 4 ? 7 : 0;
            this.brd[i][4] = EMPTY_SQUARE;
            this.brd[i][j] = this.cp + KING;
            this.brd[i][c[1][1]] = this.cp + ROOK;
            this.brd[i][rc] = EMPTY_SQUARE;

            this.kwb[this.t] = [i, j];

            [this.t, this.p, this.pm, this.oi, this.oj] = [null, null, null, null, null];
            this.switchPlayer();
            return [[i, 4], [i, j], [i, c[1][1]], [i, rc]];
        }
        return;
    }
}



const getCheckBlockPositions = function (ki, kj, ci, cj) {
    return getSquaresBetween(ki, kj, ci, cj);
}


export { GameController }