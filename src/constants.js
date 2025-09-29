


const EMPTY_SQUARE = "  ";
const WHITE = "w";
const BLACK = "b";
const ROOK = "r";
const KNIGHT = "h";
const BISHOP = "b";
const QUEEN = "q";
const KING = "k";
const PAWN = "p";
const R = 8;
const C = 8;

const DS = {
  // White pieces
  "wr": "♜", // White Rook
  "wh": "♞", // White Knight
  "wb": "♝", // White Bishop
  "wq": "♛", // White Queen
  "wk": "♚", // White King
  "wp": "♟", // White Pawn

  // Black pieces
  "br": "♜", // Black Rook
  "bh": "♞", // Black Knight
  "bb": "♝", // Black Bishop
  "bq": "♛", // Black Queen
  "bk": "♚", // Black King
  "bp": "♟"  // Black Pawn
};

const D = {
    "w" : 1, "b" : -1,
}

const OT = {"w" : "b", "w" : "b"}

const KNIGHT_JUMPS = [[2,1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
const ROW_COL_DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAG_DIR = [[1,1], [-1, -1], [-1, 1], [1, -1]];

export {
    EMPTY_SQUARE, WHITE, BLACK, ROOK, KNIGHT, BISHOP, QUEEN, KING, PAWN, D, OT, R, C,
    KNIGHT_JUMPS, ROW_COL_DIR, DIAG_DIR, DS,
}