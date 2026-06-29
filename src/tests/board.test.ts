import { describe, it, expect } from 'vitest';
import { createBoard, getAllEdges, getAllBoxes, isValidBoardSize, isEdgeInBoard, isBoxInBoard, getDotCount, getEdgeCount } from '../game/board';
import { edgeId, boxId } from '../game/ids';

describe('createBoard', () => {
  it('creates 3x3 board with correct counts', () => {
    const board = createBoard(3, 3);
    expect(board.rows).toBe(3);
    expect(board.cols).toBe(3);
    expect(board.dotRows).toBe(4);
    expect(board.dotCols).toBe(4);
    expect(board.horizontalEdges.length).toBe(12);
    expect(board.verticalEdges.length).toBe(12);
    expect(board.boxes.length).toBe(9);
  });

  it('creates 2x3 board', () => {
    const board = createBoard(2, 3);
    expect(board.dotRows).toBe(3);
    expect(board.dotCols).toBe(4);
    expect(board.horizontalEdges.length).toBe(9);
    expect(board.verticalEdges.length).toBe(8);
    expect(board.boxes.length).toBe(6);
  });
});

describe('getAllEdges', () => {
  it('returns all edges', () => {
    const board = createBoard(2, 2);
    const edges = getAllEdges(board);
    expect(edges.length).toBe(12);
  });
});

describe('getAllBoxes', () => {
  it('returns all boxes', () => {
    const board = createBoard(3, 3);
    expect(getAllBoxes(board).length).toBe(9);
  });
});

describe('isValidBoardSize', () => {
  it('accepts valid sizes', () => {
    expect(isValidBoardSize(2, 2)).toBe(true);
    expect(isValidBoardSize(5, 5)).toBe(true);
    expect(isValidBoardSize(10, 10)).toBe(true);
  });
  it('rejects invalid sizes', () => {
    expect(isValidBoardSize(1, 2)).toBe(false);
    expect(isValidBoardSize(0, 0)).toBe(false);
    expect(isValidBoardSize(11, 2)).toBe(false);
    expect(isValidBoardSize(2.5, 3)).toBe(false);
  });
});

describe('isEdgeInBoard', () => {
  const board = createBoard(3, 3);
  it('recognizes valid edges', () => {
    expect(isEdgeInBoard(board, edgeId('h', 0, 0))).toBe(true);
    expect(isEdgeInBoard(board, edgeId('v', 2, 3))).toBe(true);
    expect(isEdgeInBoard(board, edgeId('h', 3, 2))).toBe(true);
  });
  it('rejects out-of-bounds edges', () => {
    expect(isEdgeInBoard(board, edgeId('h', 4, 0))).toBe(false);
    expect(isEdgeInBoard(board, edgeId('v', 0, 4))).toBe(false);
    expect(isEdgeInBoard(board, edgeId('h', -1, 0))).toBe(false);
  });
});

describe('isBoxInBoard', () => {
  const board = createBoard(3, 3);
  it('recognizes valid boxes', () => {
    expect(isBoxInBoard(board, boxId(0, 0))).toBe(true);
    expect(isBoxInBoard(board, boxId(2, 2))).toBe(true);
  });
  it('rejects out-of-bounds boxes', () => {
    expect(isBoxInBoard(board, boxId(3, 0))).toBe(false);
    expect(isBoxInBoard(board, boxId(0, 3))).toBe(false);
  });
});

describe('getDotCount', () => {
  it('returns correct dot count for 3x3', () => {
    const board = createBoard(3, 3);
    const result = getDotCount(board);
    expect(result.rows).toBe(4);
    expect(result.cols).toBe(4);
    expect(result.total).toBe(16);
  });
});

describe('getEdgeCount', () => {
  it('returns correct edge count for 3x3', () => {
    const board = createBoard(3, 3);
    const result = getEdgeCount(board);
    expect(result.horizontal).toBe(12);
    expect(result.vertical).toBe(12);
    expect(result.total).toBe(24);
  });
});
