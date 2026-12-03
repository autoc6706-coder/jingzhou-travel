import __req0 from "../express-shim.js";
import __req1 from "../db.js";
import __req2 from "../geo-utils.js";
import __req3 from "../data/booking-links.js";
/* eslint-disable */
/**
 * 定位与游览路线 API
 *
 * 提供 4 个接口：
 *   GET  /api/geo/center   荆州中心点与主题定义（前端首次加载用）
 *   GET  /api/geo/stops    全部可作为路线站点的内容（含坐标）
 *   GET  /api/geo/nearby   按主题「就近推荐」历史文化 / 特色美食 / 风土人情 / 文旅景点
 *   POST /api/geo/route    生成游览路线（最近邻 + 2-opt 优化，返回分段里程与耗时）
 *
 * 坐标系：GCJ-02（与腾讯地图 / 高德一致），坐标精度约数百米，用于推荐与路线规划。
 */
const express = __req0;
const router = express.Router();
const db = __req1;
const { haversine, optimize, travelMinutes } = __req2;
const { lightBooking } = __req3;

/** 兜底起点：荆州古城中心（未授权定位时的默认原点，文旅内容核心区） */
const JINGZHOU_CENTER = { lat: 30.3512, lng: 112.1958, name: '荆州古城' };

/** 判定「是否在荆州本地」的半径（km） */
const LOCAL_RADIUS_KM = 30;

/** 行政区近似中心点，用于把用户坐标翻译成「你离哪个区县最近」 */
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

/** 主题定义。同一内容可同时属于「主题视角」与「品类视角」，路线规划时会按 id 去重 */
const THEMES = [
  { key: 'history', name: '历史文化', icon: '📜', desc: '楚文化、三国往事与千年古城风云' },
  { key: 'food', name: '特色美食', icon: '🍜', desc: '鱼糕、锅盔、早堂面等地道荆州味' },
  { key: 'custom', name: '风土人情', icon: '🏮', desc: '方言民俗、节庆活动与市井烟火' },
  { key: 'scenic', name: '文旅景点', icon: '🏛️', desc: '古城墙、博物馆与自然人文景观' }
];

/** 带「风土人情」属性的标签 */
const CUSTOM_TAGS = ['方言', '民俗', '本地', '趣味', '活动', '节日', '夜游', '马拉松', '运动', '热闹', '周末'];
/** 属于「历史古迹」的景点标签 */
const HERITAGE_TAGS = ['历史', '古迹', '文化', '三国', '宗教', '古建筑', '名人', '考古', '楚文化', '文物'];

/** 求某条内容所属的主题集合 */
function themesOf(row) {
  const tags = row.tags || '';
  const has = (list) => list.some((t) => tags.includes(t));
  const set = [];

  if (row.category === 'food') set.push('food');
  if (row.category === 'news') set.push('custom');

  if (row.category === 'culture') {
    set.push(has(CUSTOM_TAGS) ? 'custom' : 'history');
  }

  if (row.category === 'scenic') {
    set.push('scenic');
    if (has(HERITAGE_TAGS)) set.push('history');
  }

  return set.length ? set : ['scenic'];
}

/** 单个站点的停留时长（分钟） */
const STAY_MIN = { scenic: 75, culture: 45, food: 45, news: 30 };

/** 自动选点时两站之间的最小间距（km），避免把坐标重合的内容排成两站 */
const MIN_SPACING_KM = 0.25;

/** 读取所有带坐标的内容，并附加主题信息 + 精简预约信息 */
function loadStops() {
  const rows = db
    .prepare(
      `SELECT id, title, category, tags, description, image, location, address,
              price, open_time, rating, lat, lng
       FROM content
       WHERE lat IS NOT NULL AND lng IS NOT NULL`
    )
    .all();

  return rows.map((r) => ({ ...r, themes: themesOf(r), booking: lightBooking(r.title, r.category) }));
}

/** 解析坐标入参，非法则返回 null */
function parsePoint(src) {
  const lat = Number(src.lat);
  const lng = Number(src.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

/** 找出离用户最近的行政区与到荆州古城的距离 */
function describeLocation(point) {
  const distanceToJingzhou = haversine(point, JINGZHOU_CENTER);
  let nearestRegion = REGIONS[0];
  let nearestKm = Infinity;
  for (const r of REGIONS) {
    const d = haversine(point, r);
    if (d < nearestKm) {
      nearestKm = d;
      nearestRegion = r;
    }
  }
  return {
    distanceToJingzhou: Number(distanceToJingzhou.toFixed(1)),
    inJingzhou: distanceToJingzhou <= LOCAL_RADIUS_KM,
    localRadiusKm: LOCAL_RADIUS_KM,
    nearestRegion: nearestRegion.name,
    nearestRegionKm: Number(nearestKm.toFixed(1))
  };
}

// ---------------------------------------------------------------------------
// GET /api/geo/center
// ---------------------------------------------------------------------------
router.get('/center', (req, res) => {
  res.json({
    code: 0,
    data: { center: JINGZHOU_CENTER, themes: THEMES, localRadiusKm: LOCAL_RADIUS_KM }
  });
});

// ---------------------------------------------------------------------------
// GET /api/geo/stops —— 全部可规划站点
// ---------------------------------------------------------------------------
router.get('/stops', (req, res) => {
  const stops = loadStops().map((s) => ({
    id: s.id,
    title: s.title,
    category: s.category,
    themes: s.themes,
    location: s.location,
    address: s.address,
    rating: s.rating,
    lat: s.lat,
    lng: s.lng,
    booking: s.booking
  }));
  res.json({ code: 0, data: stops });
});

// ---------------------------------------------------------------------------
// GET /api/geo/nearby —— 按主题就近推荐
//   query: lat, lng, perTheme(每主题条数, 默认 4)
// ---------------------------------------------------------------------------
router.get('/nearby', (req, res) => {
  const point = parsePoint(req.query) || { lat: JINGZHOU_CENTER.lat, lng: JINGZHOU_CENTER.lng };
  const usedFallback = !parsePoint(req.query);
  const perTheme = Math.min(Math.max(parseInt(req.query.perTheme, 10) || 4, 1), 10);

  const stops = loadStops().map((s) => {
    const km = haversine(point, s);
    return {
      id: s.id,
      title: s.title,
      category: s.category,
      themes: s.themes,
      description: s.description,
      image: s.image,
      location: s.location,
      address: s.address,
      price: s.price,
      open_time: s.open_time,
      rating: s.rating,
      lat: s.lat,
      lng: s.lng,
      booking: s.booking,
      distance: Number(km.toFixed(2)),
      walkMin: travelMinutes(km, 'walk'),
      driveMin: travelMinutes(km, 'drive')
    };
  });

  const themes = THEMES.map((t) => {
    // 就近优先，同距离取高评分
    const items = stops
      .filter((s) => s.themes.includes(t.key))
      .sort((a, b) => a.distance - b.distance || b.rating - a.rating)
      .slice(0, perTheme);
    return { ...t, items };
  });

  const location = describeLocation(point);

  res.json({
    code: 0,
    data: {
      origin: { lat: point.lat, lng: point.lng, source: usedFallback ? 'default' : 'gps' },
      location,
      themes,
      tip: location.inJingzhou
        ? `已定位到【${location.nearestRegion}】，为你优先推荐附近的荆州文旅内容`
        : `你当前距荆州约 ${location.distanceToJingzhou} km，以下仍是荆州本地推荐；可先用「荆州古城」作为起点生成路线，抵达后再重新定位`
    }
  });
});

// ---------------------------------------------------------------------------
// POST /api/geo/route —— 生成游览路线
//   body: { lat, lng, ids?: number[], mode?: 'walk'|'drive', maxStops?: number, roundTrip?: boolean }
// ---------------------------------------------------------------------------
router.post('/route', (req, res) => {
  const body = req.body || {};
  const gpsPoint = parsePoint(body);
  const usedFallback = !gpsPoint;

  // anchor === 'jingzhou'：用户离荆州较远时，以荆州古城为起点规划「抵达后」的行程
  const anchorJingzhou = body.anchor === 'jingzhou';
  const point = anchorJingzhou
    ? { lat: JINGZHOU_CENTER.lat, lng: JINGZHOU_CENTER.lng }
    : gpsPoint || { lat: JINGZHOU_CENTER.lat, lng: JINGZHOU_CENTER.lng };
  const originName = anchorJingzhou
    ? '荆州古城'
    : usedFallback
      ? '荆州古城（默认起点）'
      : '我的位置';

  const mode = body.mode === 'drive' ? 'drive' : 'walk';
  const maxStops = Math.min(Math.max(parseInt(body.maxStops, 10) || 5, 2), 8);
  const roundTrip = body.roundTrip === true;

  const all = loadStops();
  if (!all.length) {
    return res.json({ code: 500, message: '暂无可规划的内容（缺少坐标数据）' });
  }

  // ---- 1. 选点：指定 ids 优先，否则按「品类配额」自动挑选 ----
  let picked = [];
  if (Array.isArray(body.ids) && body.ids.length) {
    const wanted = new Set(body.ids.map(Number));
    picked = all.filter((s) => wanted.has(Number(s.id)));
  }

  if (!picked.length) {
    // 配额顺序：景点 → 历史 → 美食 → 风土人情，循环取用，保证主题多元
    const QUOTA_ORDER = ['scenic', 'history', 'food', 'custom', 'scenic', 'history', 'food', 'scenic'];
    const byTheme = {};
    for (const t of ['scenic', 'history', 'food', 'custom']) {
      byTheme[t] = all
        .filter((s) => s.themes.includes(t))
        .sort((a, b) => haversine(point, a) - haversine(point, b) || b.rating - a.rating);
    }
    const chosen = new Set();
    // 同一地点不宜连续安排两站（例如「古城墙」与「古城夜游」坐标重合）
    const tooClose = (s) =>
      picked.some((p) => haversine(p, s) < MIN_SPACING_KM) ||
      haversine(point, s) < MIN_SPACING_KM;

    for (let i = 0; i < maxStops; i++) {
      const theme = QUOTA_ORDER[i % QUOTA_ORDER.length];
      const pool = byTheme[theme] || [];
      const next = pool.find((s) => !chosen.has(s.id) && !tooClose(s));
      if (next) {
        chosen.add(next.id);
        picked.push(next);
      }
    }
    // 配额不足以凑满时，用最近的剩余站点补齐（仍遵守最小间距）
    if (picked.length < maxStops) {
      const rest = all
        .filter((s) => !chosen.has(s.id) && !tooClose(s))
        .sort((a, b) => haversine(point, a) - haversine(point, b));
      picked = picked.concat(rest.slice(0, maxStops - picked.length));
    }
  }

  if (!picked.length) {
    return res.json({ code: 404, message: '没有匹配到可安排的站点' });
  }

  // ---- 2. 路径优化 ----
  const ordered = optimize(point, picked);

  // ---- 3. 组装分段信息 ----
  let cursor = point;
  let cursorName = originName;
  let cumKm = 0;
  let cumMin = 0;
  let cumStay = 0;

  const stops = ordered.map((s, idx) => {
    const km = haversine(cursor, s);
    const moveMin = travelMinutes(km, mode);
    const stay = STAY_MIN[s.category] || 45;
    cumKm += km;
    cumMin += moveMin;
    cumStay += stay;

    const item = {
      order: idx + 1,
      id: s.id,
      title: s.title,
      category: s.category,
      themes: s.themes,
      themeNames: s.themes.map((k) => (THEMES.find((t) => t.key === k) || {}).name).filter(Boolean),
      description: s.description,
      image: s.image,
      location: s.location,
      address: s.address,
      price: s.price,
      open_time: s.open_time,
      rating: s.rating,
      lat: s.lat,
      lng: s.lng,
      booking: s.booking,
      fromName: cursorName,
      legKm: Number(km.toFixed(2)),
      legMin: moveMin,
      stayMin: stay,
      cumulativeKm: Number(cumKm.toFixed(2)),
      cumulativeMin: cumMin + cumStay
    };

    cursor = s;
    cursorName = s.title;
    return item;
  });

  let backKm = 0;
  let backMin = 0;
  if (roundTrip) {
    backKm = haversine(cursor, point);
    backMin = travelMinutes(backKm, mode);
  }

  const totalKm = Number((cumKm + backKm).toFixed(2));
  const travelTotal = cumMin + backMin;
  const totalMin = travelTotal + cumStay;

  res.json({
    code: 0,
    data: {
      mode,
      modeName: mode === 'drive' ? '驾车' : '步行',
      speedKmh: mode === 'drive' ? 25 : 4.5,
      origin: {
        lat: point.lat,
        lng: point.lng,
        name: originName,
        source: usedFallback ? 'default' : 'gps',
        anchored: anchorJingzhou
      },
      location: describeLocation(gpsPoint || JINGZHOU_CENTER),
      stops,
      roundTrip,
      legBack: roundTrip ? { km: Number(backKm.toFixed(2)), min: backMin } : null,
      summary: {
        stopCount: stops.length,
        totalKm,
        travelMin: travelTotal,
        stayMin: cumStay,
        totalMin,
        totalText: formatDuration(totalMin),
        travelText: formatDuration(travelTotal),
        themeCount: new Set(stops.flatMap((s) => s.themes)).size
      }
    }
  });
});

/** 把分钟数格式化成「X 小时 Y 分钟」 */
function formatDuration(min) {
  const m = Math.max(0, Math.round(min));
  if (m < 60) return `${m} 分钟`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h} 小时 ${rest} 分钟` : `${h} 小时`;
}

export default router;
