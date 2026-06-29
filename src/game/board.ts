import type { BoardModel, EdgeId, BoxId } from './types';
import { edgeId, boxId, isHorizontalEdge, parseEdgeId, parseBoxId } from './ids';

export function createBoard(rows: number, cols: number): BoardModel {
  const dotRows = rows + 1;
  const dotCols = cols + 1;

  const horizontalEdges: EdgeId[] = [];
  for (let r = 0; r < dotRows; r++) {
    for (let c = 0; c < cols; c++) {
      horizontalEdges.push(edgeId('h', r, c));
    }
  }

  const verticalEdges: EdgeId[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < dotCols; c++) {
      verticalEdges.push(edgeId('v', r, c));
    }
  }

  const boxes: BoxId[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      boxes.push(boxId(r, c));
    }
  }

  return { rows, cols, dotRows, dotCols, horizontalEdges, verticalEdges, boxes };
}

export function getAllEdges(board: BoardModel): EdgeId[] {
  return [...board.horizontalEdges, ...board.verticalEdges];
}

export function getAllBoxes(board: BoardModel): BoxId[] {
  return board.boxes;
}

export function isValidBoardSize(rows: number, cols: number): boolean {
  return Number.isInteger(rows) && Number.isInteger(cols) && rows >= 2 && cols >= 2 && rows <= 10 && cols <= 10;
}

export function isEdgeInBoard(board: BoardModel, id: EdgeId): boolean {
  if (isHorizontalEdge(id)) {
    const { row, col } = parseEdgeId(id);
    return row >= 0 && row < board.dotRows && col >= 0 && col < board.cols;
  }
  const { row, col } = parseEdgeId(id);
  return row >= 0 && row < board.rows && col >= 0 && col < board.dotCols;
}

export function isBoxInBoard(board: BoardModel, id: BoxId): boolean {
  const { row, col } = parseBoxId(id);
  return row >= 0 && row < board.rows && col >= 0 && col < board.cols;
}

export function getDotCount(board: BoardModel): { rows: number; cols: number; total: number } {
  return { rows: board.dotRows, cols: board.dotCols, total: board.dotRows * board.dotCols };
}

export function getEdgeCount(board: BoardModel): { horizontal: number; vertical: number; total: number } {
  const horizontal = board.horizontalEdges.length;
  const vertical = board.verticalEdges.length;
  return { horizontal, vertical, total: horizontal + vertical };
}
