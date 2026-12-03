/* eslint-disable */
/**
 * 地理计算工具（纯函数，零第三方依赖）
 *
 * - haversine：球面最短距离（km），用于「就近排序」与分段里程；
 * - optimize：最近邻构造初始路线 + 2-opt 局部优化（开放路径，起点固定为用户位置）；
 * - travelMinutes：按出行方式估算在途时间。
 *
 * 数据量只有 20 余个站点，2-opt 的 O(n²) 复杂度完全够用，无需引入求解器。
 */

const EARTH_R = 6371.0088; // 地球平均半径(km)

const toRad = (deg) => (deg * Math.PI) / 180;

/** 两点球面距离，单位 km */
function haversine(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** 按给定顺序累加路径总长(km) */
function pathLength(origin, route) {
  let total = 0;
  let prev = origin;
  for (const p of route) {
    total += haversine(prev, p);
    prev = p;
  }
  return total;
}

/** 最近邻：每次挑当前点最近的未访问站点 */
function nearestNeighbor(origin, stops) {
  const remaining = stops.slice();
  const route = [];
  let cursor = origin;
  while (remaining.length) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversine(cursor, remaining[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    cursor = remaining[bestIdx];
    route.push(remaining.splice(bestIdx, 1)[0]);
  }
  return route;
}

/**
 * 2-opt：反复尝试反转子路径，若总长下降则接受。
 * 起点固定（origin 不参与反转），因此得到的是「开放路径」而非回路 —— 更贴合游览场景。
 */
function twoOpt(origin, route) {
  const pts = [origin, ...route];
  let improved = true;
  let guard = 0;

  while (improved && guard < 60) {
    improved = false;
    guard += 1;
    for (let i = 1; i < pts.length - 1; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i - 1];
        const b = pts[i];
        const c = pts[j];
        const d = pts[j + 1];
        const before = haversine(a, b) + (d ? haversine(c, d) : 0);
        const after = haversine(a, c) + (d ? haversine(b, d) : 0);
        if (after + 1e-9 < before) {
          const seg = pts.slice(i, j + 1).reverse();
          pts.splice(i, seg.length, ...seg);
          improved = true;
        }
      }
    }
  }

  return pts.slice(1);
}

/** 生成优化后的访问顺序 */
function optimize(origin, stops) {
  if (stops.length <= 2) return stops.slice();
  return twoOpt(origin, nearestNeighbor(origin, stops));
}

const SPEED_KMH = { walk: 4.5, bike: 12, drive: 25 };

/** 按出行方式估算在途分钟数，至少 1 分钟 */
function travelMinutes(km, mode = 'walk') {
  const speed = SPEED_KMH[mode] || SPEED_KMH.walk;
  return Math.max(1, Math.round((km / speed) * 60));
}

export default {
  haversine,
  pathLength,
  nearestNeighbor,
  twoOpt,
  optimize,
  travelMinutes,
  SPEED_KMH
};
