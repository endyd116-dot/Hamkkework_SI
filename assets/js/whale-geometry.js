/**
 * 고래 지오메트리 — 로고(logo.original.jpg, 2048×2048)의 조각을 그대로 딴 데이터.
 *
 * - V  : 꼭짓점 [x, y, z]. x·y는 로고 원본 픽셀 좌표, z는 입체로 세우기 위해 준 깊이(+가 보는 사람 쪽).
 * - F  : 조각 [그룹, 색, 꼭짓점들]. 4각 이상은 불러올 때 삼각형으로 쪼갠다.
 *        그룹 body·jaw 는 뒷면을 거울처럼 만들어 속이 찬 몸통이 되고, 나머지는 얇은 판이다.
 * - CIRCUITS : 로고의 회로선. 어두운 구간에서 빛이 흐르는 길로 쓴다.
 */

export const CENTER = [1008, 800];
export const LENGTH = 1120;

const V = {
  // 꼬리 — 왼쪽 갈래는 앞으로, 위쪽 갈래는 뒤로 벌어진다
  T1: [439, 563, 168], T2: [490, 585, 118], T3: [568, 578, 52], T4: [618, 612, 4],
  T5: [496, 658, 104], T6: [613, 695, 18],
  T7: [636, 559, -38], T8: [701, 521, -104], T9: [728, 480, -152], T10: [739, 583, -74], T11: [669, 681, 8],
  // 등과 몸통
  B1: [748, 743, 10], B2: [730, 777, 50], B3: [858, 750, 16], B4: [879, 837, 112],
  B5: [998, 706, 34], B6: [1112, 762, 158], B7: [1209, 638, 44], B8: [1201, 834, 172], B9: [1046, 915, 166],
  D1: [828, 685, 0],
  // 배
  L1: [676, 846, 12], L2: [822, 973, 30], L3: [1024, 928, 146], L4: [1008, 965, 116], L5: [987, 1016, 44],
  // 눈
  E1: [1209, 757, 136], E2: [1239, 726, 118], E3: [1278, 726, 112], E4: [1252, 757, 132],
  // 머리
  H1: [1481, 552, 24], H2: [1553, 584, 5], H3: [1342, 673, 110], H4: [1283, 773, 142],
  // 턱
  J1: [1558, 600, 5], J2: [1354, 687, 106], J3: [1293, 787, 146], J4: [1216, 844, 170],
  J5: [1145, 1008, 66], JL: [1194, 895, 150], JX: [1320, 882, 108], J6: [1336, 940, 40], J7: [1476, 812, 18],
  // 앞지느러미
  F0: [1046, 915, 174], F9: [1201, 834, 180], F3: [1078, 981, 228], F2: [1111, 1048, 252], F1: [958, 1127, 320],
  // 반대편 지느러미
  G1: [1180, 1012, -96], G2: [1290, 973, -88], G3: [1280, 1010, -124], G4: [1180, 1113, -240],
};

export const PALETTE = {
  navy: [0.039, 0.169, 0.361], mid: [0.067, 0.271, 0.498], blue: [0.086, 0.376, 0.655],
  azure: [0.129, 0.565, 0.808], teal: [0.165, 0.733, 0.816], aqua: [0.486, 0.859, 0.878],
  eye: [0.94, 0.98, 1.0],
};

const F = [
  ['fluke', 'mid', 'T1 T2 T3 T5'],
  ['fluke', 'navy', 'T3 T4 T6 T5'],
  ['fluke', 'teal', 'T8 T9 T10 T7'],
  ['fluke', 'azure', 'T4 T7 T10 T11'],
  ['body', 'blue', 'T4 T11 B2 T6'],
  ['body', 'aqua', 'T11 B1 B2'],
  ['body', 'navy', 'T6 B2 L1'],
  ['body', 'navy', 'B2 B4 L1'],
  ['body', 'navy', 'B4 L2 L1'],
  ['body', 'navy', 'B4 B9 L2'],
  ['body', 'navy', 'B9 L3 L2'],
  ['body', 'azure', 'B1 B3 B2'],
  ['body', 'blue', 'B2 B3 B4'],
  ['dorsal', 'blue', 'D1 B5 B3'],
  ['body', 'azure', 'B3 B5 B4'],
  ['body', 'teal', 'B5 B6 B4'],
  ['body', 'aqua', 'B5 B7 B6'],
  ['body', 'blue', 'B4 B6 B9'],
  ['body', 'mid', 'B6 B8 B9'],
  ['body', 'blue', 'B6 B7 E1'],
  ['body', 'azure', 'B7 E2 E1'],
  ['body', 'azure', 'B7 E3 E2'],
  ['body', 'azure', 'B7 H3 E3'],
  ['body', 'navy', 'B6 E1 B8'],
  ['body', 'navy', 'E1 E4 B8'],
  ['body', 'navy', 'E4 H4 B8'],
  ['body', 'navy', 'E4 E3 H4'],
  ['body', 'navy', 'E3 H3 H4'],
  ['eye', 'eye', 'E1 E2 E3 E4'],
  ['body', 'teal', 'B7 H1 H3'],
  ['body', 'blue', 'H1 H2 H3'],
  ['body', 'azure', 'L2 L3 L4'],
  ['body', 'blue', 'L2 L4 L5'],
  ['jaw', 'aqua', 'J1 J2 JX'],
  ['jaw', 'aqua', 'J2 J3 JX'],
  ['jaw', 'teal', 'J1 JX J7'],
  ['jaw', 'teal', 'JX J6 J7'],
  ['jaw', 'azure', 'J4 J3 JX J6'],
  ['jaw', 'azure', 'J4 J6 JL'],
  ['jaw', 'blue', 'JL J6 J5'],
  ['fin', 'azure', 'F0 F9 F3'],
  ['fin', 'blue', 'F9 F2 F3'],
  ['fin', 'blue', 'F0 F3 F1'],
  ['fin', 'navy', 'F3 F2 F1'],
  ['finFar', 'navy', 'G1 G2 G3 G4'],
];

/** 회로선 — 점들은 로고 픽셀 좌표, node 는 끝의 고리 중심 */
export const CIRCUITS = [
  { pts: [[655, 811], [722, 811], [757, 845], [856, 845], [889, 877]], node: [889, 877] },
  { pts: [[724, 886], [827, 886]], node: [827, 886] },
  { pts: [[823, 970], [880, 915], [946, 915]], node: [946, 915] },
  { pts: [[1194, 898], [1334, 807], [1356, 760]], node: [1356, 760] },
  { pts: [[1164, 968], [1317, 883], [1387, 819], [1417, 720]], node: [1417, 720] },
  { pts: [[1417, 865], [1460, 737]], node: [1460, 737] },
];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/**
 * 조각 목록을 만든다. 좌표는 고래 중심 기준, y는 위가 +.
 * @returns {{tri:number[][], uv:number[][], n:number[], c:number[], col:number[], group:string, back:boolean}[]}
 */
export function buildShards() {
  const out = [];
  const local = (k) => [V[k][0] - CENTER[0], CENTER[1] - V[k][1], V[k][2]];
  for (const [group, col, keys] of F) {
    const k = keys.split(' ');
    for (let i = 1; i < k.length - 1; i++) {
      const ids = [k[0], k[i], k[i + 1]];
      const tri = ids.map(local);
      const uv = ids.map((id) => [V[id][0], V[id][1]]);
      let n = norm(cross(sub(tri[1], tri[0]), sub(tri[2], tri[0])));
      if (n[2] < 0) { n = n.map((v) => -v); tri.reverse(); uv.reverse(); }
      const c = [0, 1, 2].map((a) => (tri[0][a] + tri[1][a] + tri[2][a]) / 3);
      out.push({ tri, uv, n, c, col: PALETTE[col], group, back: false });
      if (group === 'body' || group === 'jaw') {
        const m = tri.map((p) => [p[0], p[1], -p[2]]).reverse();
        out.push({
          tri: m, uv: uv.slice().reverse(), n: [n[0], n[1], -n[2]], c: [c[0], c[1], -c[2]],
          col: PALETTE[col], group, back: true,
        });
      }
    }
  }
  return out;
}
