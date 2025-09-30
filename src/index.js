
import { ScreenController, updateBoardHTML } from "./screenController";
import { GameController } from "./board";

const gc = new GameController();
const sc = new ScreenController(gc);
sc.colorSquares();
sc.updateBoardHTML();