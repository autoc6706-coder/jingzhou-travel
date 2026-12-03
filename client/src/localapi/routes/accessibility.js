import __req0 from "../express-shim.js";
import __req1 from "../db.js";
import __req2 from "../geo-utils.js";
import __req3 from "../data/accessibility-data.js";
/* eslint-disable */
/**
 * 无障碍（关怀）服务 API
 *
 * 提供 4 个接口：
 *   GET  /api/accessibility/overview        服务总览（设施类型 / 等级说明 / 热线 / 承诺文案）
 *   GET  /api/accessibility/facilities      无障碍设施点位（可按类型筛选、按距离排序）
 *   GET  /api/accessibility/friendly-stops  轮椅友好站点清单（含通行等级与说明）
 *   POST /api/accessibility/route           生成轮椅友好路线（自动规避通行受限站点）
 *
 * 设计要点：
 * - 无障碍档案存于 db/accessibility-data.js（纯数据，便于替换为实测数据）
 * - 路线沿用 utils/geo 的最近邻 + 2-opt，但**过滤掉通行受限站点**，
 *   并把节奏调慢（轮椅推行速度按 3.2 km/h 计），符合「从容游览」的产品语义。
 */
const express = __req0;
const router = express.Router();
const db = __req1;
const { haversine, optimize, travelMinutes } = __req2;
const {
  ACCESS_LEVELS,
  FACILITY_TYPES,
  TYPE_MAP,
  FACILITIES,
  HOTLINES,
  PLEDGE,
  accessFor
} = __req3;

/** 未授权定位时的降级起点（荆州古城一带） */
const DEFAULT_ORIGIN = { lat: 30.3512, lng: 112.1958, name: '荆州古城' };

/** 轮椅推行速度（km/h），低于常规步行 4.5，用于估算在途时间 */
const WHEELCHAIR_KMH = 3.2;

/**
 * 按轮椅节奏估算在途分钟（起步按 3 分钟计，含坡道 / 电梯等待余量）
 * 不复用 travelMinutes，因为那套速度表是为常规步行设计的。
 */
function wheelchairMinutes(km) {
  return Math.max(3, Math.round((km / WHEELCHAIR_KMH) * 60) + 1);
}

/** 解析坐标入参，非法返回 null */
function parsePoint(src) {
  const lat = Number(src && src.lat);
  const lng = Number(src && src.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

/** 把等级 key 展开成前端徽章需要的字段 */
function expandLevel(levelKey) {
  const lv = ACCESS_LEVELS[levelKey] || ACCESS_LEVELS.assisted;
  return {
    level: levelKey,
    levelName: lv.name,
    levelIcon: lv.icon,
    levelColor: lv.color
  };
}

/** 把设施类型 key 列表展开成 { key, name, icon } */
function expandFacilities(keys) {
  return (keys || []).map((k) => {
    const t = TYPE_MAP[k] || { key: k, name: k, icon: '📍' };
    return { key: t.key, name: t.name, icon: t.icon };
  });
}

/** 某坐标附近的行政区（复用 geo 路由的思路，但这里只需在提示语里用） */
function regionOf(point) {
  const REGIONS = [
    { name: '荆州区', lat: 30.352, lng: 112.195 },
    { name: '沙市区', lat: 30.315, lng: 112.255 },
    { name: '纪南文旅区', lat: 30.402, lng: 112.165 },
    { name: '江陵县', lat: 30.042, lng: 112.418 },
    { name: '松滋市', lat: 30.177, lng: 111.757 },
    { name: '公安县', lat: 30.059, lng: 112.2295 },
    { name: '石首市', lat: 29.721, lng: 112.401 },
    { name: '监利市', lat: 29.815, lng: 112.9 },
    { name: '洪湖市', lat: 29.827, lng: 113.465 }
  ];
  let best = REGIONS[0];
  let bestKm = Infinity;
  for (const r of REGIONS) {
    const d = haversine(point, r);
    if (d < bestKm) {
      bestKm = d;
      best = r;
    }
  }
  return best.name;
}

/**
 * 读取所有「有无障碍档案」的内容，并附加等级 / 设施 / 坐标
 * @returns {Array} 站点数组（含 access 子对象）
 */
function loadFriendlyStops() {
  const rows = db
    .prepare(
      `SELECT id, title, category, tags, description, image, location, address,
              price, open_time, rating, lat, lng
       FROM content
       WHERE lat IS NOT NULL AND lng IS NOT NULL`
    )
    .all();

  const result = [];
  for (const r of rows) {
    const acc = accessFor(r.title);
    if (!acc) continue; // 无档案的内容不进入关怀体系（如纯美食 / 资讯）

    result.push({
      id: r.id,
      title: r.title,
      category: r.category,
      description: r.description,
      image: r.image,
      location: r.location,
      address: r.address,
      open_time: r.open_time,
      rating: r.rating, // 排序备用（同级按评分降序），不输出到接口
      lat: r.lat,
      lng: r.lng,
      access: {
        ...expandLevel(acc.level),
        note: acc.note,
        entrance: acc.entrance,
        facilities: expandFacilities(acc.facilities)
      },
      stayMin: acc.stayMin
    });
  }

  // 友好程度优先排序：friendly > assisted > limited，同级按评分降序
  const RANK = { friendly: 0, assisted: 1, limited: 2 };
  result.sort(
    (a, b) => RANK[a.access.level] - RANK[b.access.level] || b.rating - a.rating
  );

  return result;
}

// ---------------------------------------------------------------------------
// GET /api/accessibility/overview —— 服务总览
// ---------------------------------------------------------------------------
router.get('/overview', (req, res) => {
  const stops = loadFriendlyStops();
  const friendlyCount = stops.filter((s) => s.access.level === 'friendly').length;

  res.json({
    code: 0,
    data: {
      pledge: PLEDGE,
      facilityTypes: FACILITY_TYPES,
      accessLevels: ACCESS_LEVELS,
      hotlines: HOTLINES,
      stats: {
        totalSpots: stops.length,
        friendlySpots: friendlyCount,
        totalFacilities: FACILITIES.length
      }
    }
  });
});

// ---------------------------------------------------------------------------
// GET /api/accessibility/facilities —— 设施点位
//   query: type(设施类型 key，可选), lat, lng(可选，用于距离排序)
// ---------------------------------------------------------------------------
router.get('/facilities', (req, res) => {
  const { type } = req.query;
  const point = parsePoint(req.query);

  let list = FACILITIES;

  // 按类型筛选；未知类型返回空列表而非全量，避免前端筛选失灵时误显示
  if (type) {
    list = list.filter((f) => f.type === type);
  }

  const items = list.map((f, idx) => {
    const t = TYPE_MAP[f.type] || { name: f.type, icon: '📍' };
    const item = {
      id: `${f.type}-${idx + 1}`,
      name: f.name,
      type: f.type,
      typeName: t.name,
      typeIcon: t.icon,
      nearStop: f.nearSpot || '',
      address: f.address,
      openTime: f.openTime,
      note: f.note,
      lat: f.lat,
      lng: f.lng
    };

    if (point) {
      const km = haversine(point, f);
      item.distance = Number(km.toFixed(2));
      item.walkMin = wheelchairMinutes(km);
    }

    return item;
  });

  // 有定位则就近排序，否则按类型聚合保持稳定顺序
  if (point) {
    items.sort((a, b) => a.distance - b.distance);
  }

  res.json({
    code: 0,
    data: {
      origin: point
        ? { lat: point.lat, lng: point.lng, source: 'gps' }
        : { lat: DEFAULT_ORIGIN.lat, lng: DEFAULT_ORIGIN.lng, source: 'default' },
      sortedByDistance: !!point,
      type: type || '',
      facilities: items
    }
  });
});

// ---------------------------------------------------------------------------
// GET /api/accessibility/friendly-stops —— 轮椅友好站点清单
//   query: level('friendly' | 'all'，默认 all), lat, lng(可选)
// ---------------------------------------------------------------------------
router.get('/friendly-stops', (req, res) => {
  const point = parsePoint(req.query);
  const onlyFriendly = req.query.level === 'friendly';

  let stops = loadFriendlyStops();
  if (onlyFriendly) {
    stops = stops.filter((s) => s.access.level === 'friendly');
  }

  const items = stops.map((s) => {
    const item = {
      id: s.id,
      title: s.title,
      category: s.category,
      address: s.address,
      open_time: s.open_time,
      image: s.image,
      lat: s.lat,
      lng: s.lng,
      access: s.access
    };
    if (point) {
      const km = haversine(point, s);
      item.distance = Number(km.toFixed(2));
      item.walkMin = wheelchairMinutes(km);
    }
    return item;
  });

  if (point) items.sort((a, b) => a.distance - b.distance);

  res.json({
    code: 0,
    data: {
      origin: point
        ? { lat: point.lat, lng: point.lng, source: 'gps' }
        : { lat: DEFAULT_ORIGIN.lat, lng: DEFAULT_ORIGIN.lng, source: 'default' },
      sortedByDistance: !!point,
      level: onlyFriendly ? 'friendly' : 'all',
      stops: items
    }
  });
});

// ---------------------------------------------------------------------------
// POST /api/accessibility/route —— 生成轮椅友好路线
//   body: { lat, lng, maxStops(2-6), level('friendly'|'all') }
//
// 与 /api/geo/route 的差别：
//   1. 只取有「无障碍档案」的站点
//   2. level='friendly' 时仅用「轮椅全程友好」站点；
//      level='all' 时纳入「主游线可通行」，但**绝对排除通行受限站点**
//   3. 节奏按轮椅推行速度估算
// ---------------------------------------------------------------------------
router.post('/route', (req, res) => {
  const body = req.body || {};
  const point = parsePoint(body);
  const usedFallback = !point;
  const origin = point || { lat: DEFAULT_ORIGIN.lat, lng: DEFAULT_ORIGIN.lng };
  const originName = usedFallback ? `${DEFAULT_ORIGIN.name}（默认起点）` : '我的位置';

  const level = body.level === 'friendly' ? 'friendly' : 'all';
  const maxStops = Math.min(Math.max(parseInt(body.maxStops, 10) || 4, 2), 6);

  // ---- 1. 候选池：始终排除通行受限 ----
  const all = loadFriendlyStops().filter((s) => s.access.level !== 'limited');
  let pool = level === 'friendly'
    ? all.filter((s) => s.access.level === 'friendly')
    : all;

  if (!pool.length) {
    return res.json({
      code: 500,
      message: '暂无可用的轮椅友好站点，请尝试选择「包含主游线可通行站点」'
    });
  }

  // ---- 2. 选点：以「总里程预算」为硬约束贪心成团 ----
  //
  // 踩过的坑：先按"每段最大距离"放宽去凑站数，结果仍会选出跨 15km、全程 12 小时的路线。
  // 根因是「凑满站数」的优先级压过了「路线合理」。
  //
  // 现在的做法：把「总里程预算」作为硬约束 ——
  //   用户要 N 站，就在预算内尽量凑 N 站；预算不够就少给几站，绝不为了凑数拉长路线。
  // 轮椅推行 3.2km/h，15km 就是 5 小时纯在途，这对长者完全不可接受。
  const MIN_SPACING_KM = 0.25;
  // 总里程预算（轮椅推行，须克制）：基准 2.5km，每多一站 +1.2km，上限 7km。
  // 7km 按 3.2km/h 约 2.2 小时纯在途 —— 这已是轮椅出行的舒适上限。
  const KM_BUDGET = Math.min(2.5 + maxStops * 1.2, 7);

  /**
   * 在总里程预算内贪心成团
   * @param {number} budgetKm 允许的总里程
   * @param {number} firstLegKm 首站容忍距离（太近会让"专程前往"的用户无处可去）
   */
  function greedyPick(budgetKm, firstLegKm) {
    const chosen = [];
    let cursor = origin;
    let usedKm = 0;

    while (chosen.length < maxStops) {
      const cap = chosen.length === 0 ? firstLegKm : Infinity;
      const cands = pool
        .filter((s) => !chosen.some((p) => p.id === s.id))
        .filter((s) => !chosen.some((p) => haversine(p, s) < MIN_SPACING_KM))
        .map((s) => ({ s, km: haversine(cursor, s) }))
        .filter((x) => x.km <= cap)
        .filter((x) => usedKm + x.km <= budgetKm)
        .sort((a, b) => a.km - b.km || b.s.rating - a.s.rating);

      if (!cands.length) break;
      const next = cands[0];
      chosen.push(next.s);
      usedKm += next.km;
      cursor = next.s;
    }
    return chosen;
  }

  const picked = greedyPick(KM_BUDGET, 8);

  // 兜底：至少要有 2 站，否则路线没意义（此时允许略微超出预算）
  if (picked.length < Math.min(2, pool.length)) {
    const relaxed = greedyPick(KM_BUDGET * 2, 15);
    picked.length = 0;
    picked.push(...relaxed);
  }

  if (!picked.length) {
    return res.json({ code: 500, message: '附近暂无可规划的友好站点' });
  }

  // ---- 3. 顺序优化（最近邻 + 2-opt，起点固定） ----
  let ordered = optimize(origin, picked);

  // 3b. 顺序优化后可能因重排导致总里程上升，这里做一次硬校验：
  //     若超出预算，逐个剔除"离起点最远"的站点，直到落回预算内（保底 2 站）。
  const routeKm = (list) => {
    let prev = origin;
    let sum = 0;
    for (const s of list) {
      sum += haversine(prev, s);
      prev = s;
    }
    return sum;
  };
  let guard = 0;
  while (ordered.length > 2 && routeKm(ordered) > KM_BUDGET && guard < 8) {
    guard += 1;
    let farIdx = 0;
    let farKm = -1;
    for (let i = 0; i < ordered.length; i++) {
      const d = haversine(origin, ordered[i]);
      if (d > farKm) {
        farKm = d;
        farIdx = i;
      }
    }
    ordered.splice(farIdx, 1);
    ordered = optimize(origin, ordered);
  }

  // ---- 4. 组装分段里程与在途时间 ----
  let prev = origin;
  let prevName = originName;
  let totalKm = 0;
  const stops = ordered.map((s, i) => {
    const legKm = haversine(prev, s);
    totalKm += legKm;
    const item = {
      id: s.id,
      order: i + 1,
      title: s.title,
      category: s.category,
      address: s.address,
      open_time: s.open_time,
      lat: s.lat,
      lng: s.lng,
      fromName: prevName,
      legKm: Number(legKm.toFixed(2)),
      legMin: wheelchairMinutes(legKm),
      stayMin: s.stayMin,
      access: s.access
    };
    prev = s;
    prevName = s.title;
    return item;
  });

  const travelTotal = stops.reduce((sum, s) => sum + s.legMin, 0);
  const stayTotal = stops.reduce((sum, s) => sum + s.stayMin, 0);
  const totalMinutes = travelTotal + stayTotal;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const totalText = hours > 0 ? `${hours} 小时 ${mins} 分钟` : `${mins} 分钟`;

  // ---- 5. 沿途顺路设施：路线包络内、靠近任一站点 1.2km 以内的设施 ----
  const NEAR_KM = 1.2;
  const alongFacilities = [];
  for (let i = 0; i < FACILITIES.length; i++) {
    const f = FACILITIES[i];
    let nearest = null;
    let nearestKm = Infinity;
    for (const s of stops) {
      const d = haversine(f, s);
      if (d < nearestKm) {
        nearestKm = d;
        nearest = s;
      }
    }
    if (nearest && nearestKm <= NEAR_KM) {
      const t = TYPE_MAP[f.type] || { name: f.type, icon: '📍' };
      alongFacilities.push({
        id: `along-${i + 1}`,
        name: f.name,
        type: f.type,
        typeName: t.name,
        typeIcon: t.icon,
        nearStop: nearest.title,
        distanceToStop: Number(nearestKm.toFixed(2)),
        address: f.address,
        openTime: f.openTime,
        note: f.note
      });
    }
  }
  alongFacilities.sort((a, b) => a.distanceToStop - b.distanceToStop);

  // ---- 6. 温馨提示 ----
  const totalKmRounded = Number(totalKm.toFixed(2));
  const tips = [
    `全程按轮椅推行节奏估算（约 ${WHEELCHAIR_KMH} km/h），已含坡道与电梯等待余量`,
    '已为您避开通行受限的站点，如需进入请提前联系景区协助',
    '建议出发前致电无障碍出行协助热线，确认轮椅租借与陪同服务'
  ];

  // 按总时长给出「行程强度」提示，便于长者与陪同者安排体力
  if (totalMinutes <= 240) {
    tips.push(`本条路线约需 ${totalText}，行程轻松，可从容游完`);
  } else if (totalMinutes <= 420) {
    tips.push(`本条路线约需 ${totalText}，属半日至一日行程，建议中途在休息区歇脚`);
  } else {
    tips.push(`本条路线约需 ${totalText}，行程较长，建议分两日游览或在沿途多安排休息`);
  }

  // 未达用户期望站数时，说明原因并给出可行建议（否则用户会以为是功能出错）
  if (stops.length < maxStops) {
    tips.push(
      `您计划游览 ${maxStops} 站，但为保证轮椅出行的舒适距离，` +
      `已在 ${Number(KM_BUDGET.toFixed(1))} 公里范围内为您精选 ${stops.length} 站。` +
      (level === 'friendly'
        ? '如需更多站点，可切换为「也包含主游线可通行站点」'
        : '如需更多站点，建议分次游览或乘车往返较远的站点')
    );
  }

  // 单段里程过长时提醒（轮椅推行长距离较费力）
  const longLeg = stops.find((s) => s.legKm > 5);
  if (longLeg) {
    tips.push(`其中「${longLeg.fromName}」到「${longLeg.title}」约 ${longLeg.legKm} 公里，距离较远，建议乘车前往`);
  }

  if (level === 'all') {
    const assistedCount = stops.filter((s) => s.access.level === 'assisted').length;
    if (assistedCount > 0) {
      tips.push(`本路线含 ${assistedCount} 个「主游线可通行」站点，局部有台阶，建议有人陪同`);
    }
  }
  if (usedFallback) {
    tips.push(`未获取到定位，已以${DEFAULT_ORIGIN.name}为起点规划；抵达后可重新定位`);
  }

  res.json({
    code: 0,
    data: {
      origin: {
        lat: origin.lat,
        lng: origin.lng,
        source: usedFallback ? 'default' : 'gps',
        name: originName,
        region: regionOf(origin)
      },
      level,
      summary: {
        stopCount: stops.length,
        totalKm: totalKmRounded,
        travelMin: travelTotal,
        stayMin: stayTotal,
        totalMin: totalMinutes,
        totalText,
        tips
      },
      stops,
      alongFacilities
    }
  });
});

export default router;
