interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class CollisionDetector {
  static aabb(a: Rect, b: Rect): boolean {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  static reachedLine(entity: Rect, lineX: number): boolean {
    return entity.x <= lineX;
  }

  static reachedRight(entity: Rect, maxX: number): boolean {
    return entity.x + entity.width >= maxX;
  }

  static reachedBottom(entity: Rect, maxY: number): boolean {
    return entity.y + entity.height >= maxY;
  }
}
