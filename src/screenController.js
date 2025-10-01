
import "./styles.css";
import { EMPTY_SQUARE, DS, R, C } from "./constants.js";

const chessBoard = document.getElementById("chess-board");
const chessSquares = chessBoard.children;


class ScreenController {
    constructor (gameController) {
        this.gc = gameController;
        this.selectedPieceElement = null;
        this.cp = document.getElementById("current-player");
        this.cp.className = `${this.gc.cp}`;
        this.cb = document.getElementById("chess-board");
        this.cb.addEventListener("click", event => this.cbClickHandler(event));
    }

    getSquareIndex (i, j) {
        return i * 8 + j;
    }

    updateBoardHTML() {
        for (let i=0; i < R; i++) {
            for (let j=0; j<C; j++) {
                const p = this.gc.brd[i][j];
                // console.log(i, j, p)
                if (p == EMPTY_SQUARE) continue
                const e = this.createChessPieceElement(p);
                chessSquares[this.getSquareIndex(i, j)].appendChild(e);
            }
        }
    }

    colorSquares () {
        let c = "black";
        const switchColor = () => c = c === "white" ? "black" : "white";
        for (let i=0;i<R;i++) {
            switchColor()
            for (let j=0;j<C;j++) {
                this.cb.children[this.getSquareIndex(i, j)].classList.add(c);
                switchColor();
            }
        }
    }

    createChessPieceElement ( p ) {
        const t = p[0];
        const e = document.createElement("div");
        e.classList.add("chess-piece", t);
        e.textContent = DS[p];
        return e;
    }

    cbClickHandler (event) {
        const tsq = event.target.closest(".square");
        const tpc = tsq.firstElementChild;
        if (!this.selectedPieceElement) this.selectPiece(tsq, tpc);
        else if (this.selectedPieceElement) this.movePiece(tsq, tpc);
    }

    selectPiece (tsq, tpc) {
        if (!tpc) return;
        const [i, j] = [Number(tsq.dataset.i) - 1, Number(tsq.dataset.j) - 1];
        const mvs = this.gc.getPieceMoves(i, j);
        if (!mvs) return;
        this.selectedPieceElement = tpc;
        for (let sq of this.cb.children) sq.classList.remove("possible-move");
        if (mvs.length === 0) return;
        for (let [mi, mj] of mvs) {
            console.log(mi, mj);
            const n = this.getSquareIndex(mi, mj);
            this.cb.children[n].classList.add("possible-move");
        }
    }

    movePiece (tsq, tpc) {
        for (let sq of this.cb.children) sq.classList.remove("possible-move");
        const [i, j] = [Number(tsq.dataset.i) - 1, Number(tsq.dataset.j) - 1];
        const changedSquares = this.gc.movePiece(i, j);
        if (changedSquares) {
            for (const [si, sj] of changedSquares) {
                const n = this.getSquareIndex(si, sj);
                const square = chessSquares[n];
                const p = this.gc.brd[si][sj];
                square.innerHTML = "";
                if (p != EMPTY_SQUARE) {
                    const e = this.createChessPieceElement(p);
                    square.appendChild(e);
                }
            }
            this.selectedPieceElement = null;
        } else {
            this.selectPiece(tsq, tpc);
        }
        this.cp.className = `${this.gc.cp}`;
        this.gc.printBoard();
    }
}

export {ScreenController}