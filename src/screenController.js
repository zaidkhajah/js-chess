
import "./styles.css";
import { EMPTY_SQUARE, DS, R, C } from "./constants.js";

const chessBoard = document.getElementById("chess-board");
const chessSquares = chessBoard.children;
const getSquareNum = (i, j) => i * 8 + j + 1;


const colorSquares = function () {
    let c = "black";
    const switchColor = () => c = c === "white" ? "black" : "white";
    for (let i=0;i<R;i++) {
        switchColor()
        for (let j=0;j<C;j++) {
            chessSquares[getSquareNum(i, j) - 1].classList.add(c);
            switchColor();
        }
    }
}

colorSquares();

const createChessPieceElement = function ( p ) {
    const t = p[0];
    const e = document.createElement("div");
    e.classList.add("chess-piece", t);
    e.textContent = DS[p];
    return e;
}

const updateBoardHTML = function (board) {
    for (let i=0; i < R; i++) {
        for (let j=0; j<C; j++) {
            const p = board[i][j];
            // console.log(i, j, p)
            if (p == EMPTY_SQUARE) continue
            const e = createChessPieceElement(p);
            chessSquares[getSquareNum(i, j) - 1].appendChild(e);
        }
    }
}

export {updateBoardHTML}