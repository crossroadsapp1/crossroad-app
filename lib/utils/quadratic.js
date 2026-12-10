export function solveQuadratic (a, b, c) {
  const EPSILON = 1e-12;

  if (Math.abs(a) < EPSILON) {
    return Math.abs(b) > EPSILON ? [-c / b] : [];
  }

  const discriminant = b * b - 4 * a * c;

  if (discriminant < 0) return [];

  const root = Math.sqrt(discriminant);

  return [
    (-b + root) / (2 * a),
    (-b - root) / (2 * a),
  ];
}