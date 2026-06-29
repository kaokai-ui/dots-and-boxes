import { useMemo } from 'react';
import type { EdgeId, BoxId, BoardLayout } from '../game/types';
import { parseEdgeId, parseBoxId } from '../game/ids';

export function useBoardLayout(params: {
  rows: number;
  cols: number;
  width: number;
  height: number;
  padding: number;
}): BoardLayout {
  const { rows, cols, width, height, padding } = params;

  return useMemo(() => {
    const usableWidth = width - padding * 2;
    const usableHeight = height - padding * 2;
    const cellSize = Math.min(usableWidth / cols, usableHeight / rows);
    const boardWidth = cols * cellSize;
    const boardHeight = rows * cellSize;

    const offsetX = padding + (usableWidth - boardWidth) / 2;
    const offsetY = padding + (usableHeight - boardHeight) / 2;

    const getDotPoint = (row: number, col: number) => ({
      x: offsetX + col * cellSize,
      y: offsetY + row * cellSize,
    });

    const getEdgeLine = (edgeId: EdgeId) => {
      const { orientation, row, col } = parseEdgeId(edgeId);
      if (orientation === 'h') {
        const p1 = getDotPoint(row, col);
        const p2 = getDotPoint(row, col + 1);
        return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
      }
      const p1 = getDotPoint(row, col);
      const p2 = getDotPoint(row + 1, col);
      return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
    };

    const getBoxRect = (bId: BoxId) => {
      const { row, col } = parseBoxId(bId);
      const topLeft = getDotPoint(row, col);
      return {
        x: topLeft.x,
        y: topLeft.y,
        width: cellSize,
        height: cellSize,
      };
    };

    return { cellSize, boardWidth: width, boardHeight: height, getDotPoint, getEdgeLine, getBoxRect };
  }, [rows, cols, width, height, padding]);
}
