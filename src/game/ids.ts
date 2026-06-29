import type { Orientation, EdgeId, BoxId } from './types';

export function edgeId(orientation: Orientation, row: number, col: number): EdgeId {
  return `${orientation}:${row}:${col}`;
}

export function boxId(row: number, col: number): BoxId {
  return `b:${row}:${col}`;
}

export function parseEdgeId(id: EdgeId): { orientation: Orientation; row: number; col: number } {
  const parts = id.split(':');
  return {
    orientation: parts[0] as Orientation,
    row: Number(parts[1]),
    col: Number(parts[2]),
  };
}

export function parseBoxId(id: BoxId): { row: number; col: number } {
  const parts = id.split(':');
  return {
    row: Number(parts[1]),
    col: Number(parts[2]),
  };
}

export function isHorizontalEdge(id: EdgeId): boolean {
  return id.startsWith('h:');
}

export function isVerticalEdge(id: EdgeId): boolean {
  return id.startsWith('v:');
}
