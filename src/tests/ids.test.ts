import { describe, it, expect } from 'vitest';
import { edgeId, boxId, parseEdgeId, parseBoxId, isHorizontalEdge, isVerticalEdge } from '../game/ids';

describe('edgeId', () => {
  it('creates horizontal edge id', () => {
    expect(edgeId('h', 0, 1)).toBe('h:0:1');
  });
  it('creates vertical edge id', () => {
    expect(edgeId('v', 2, 3)).toBe('v:2:3');
  });
});

describe('boxId', () => {
  it('creates box id', () => {
    expect(boxId(1, 2)).toBe('b:1:2');
  });
});

describe('parseEdgeId', () => {
  it('parses horizontal edge id', () => {
    const result = parseEdgeId('h:2:3');
    expect(result.orientation).toBe('h');
    expect(result.row).toBe(2);
    expect(result.col).toBe(3);
  });
  it('parses vertical edge id', () => {
    const result = parseEdgeId('v:1:0');
    expect(result.orientation).toBe('v');
    expect(result.row).toBe(1);
    expect(result.col).toBe(0);
  });
});

describe('parseBoxId', () => {
  it('parses box id', () => {
    const result = parseBoxId('b:2:3');
    expect(result.row).toBe(2);
    expect(result.col).toBe(3);
  });
});

describe('isHorizontalEdge / isVerticalEdge', () => {
  it('identifies horizontal edge', () => {
    expect(isHorizontalEdge('h:0:1')).toBe(true);
    expect(isVerticalEdge('h:0:1')).toBe(false);
  });
  it('identifies vertical edge', () => {
    expect(isVerticalEdge('v:1:0')).toBe(true);
    expect(isHorizontalEdge('v:1:0')).toBe(false);
  });
});
