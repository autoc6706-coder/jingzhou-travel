/* eslint-disable */
/**
 * 无障碍（关怀）功能数据
 *
 * 包含三部分：
 *   1. ACCESS_LEVELS  —— 可通行等级定义（前端图例与徽章用）
 *   2. FACILITY_TYPES —— 设施类型定义（前端筛选按钮用）
 *   3. SPOT_ACCESS    —— 各内容的无障碍档案（按 content.title 关联）
 *   4. FACILITIES     —— 无障碍设施点位（卫生间 / 母婴室 / 直饮水 / 电梯 / 轮椅租借）
 *
 * 坐标说明：GCJ-02（与 geo-coords.js 一致），精度约数十米，
 * 取各景点出入口 / 游客中心附近的近似位置，用于就近排序与路线标注，不作测绘用途。
 *
 * 数据维护：如需替换为实测数据，直接修改本文件即可；
 * db/init.js 中的迁移逻辑是幂等的（按 name 去重），重复执行不会产生脏数据。
 */

/** ------------------------------------------------------------------
 * 可通行等级
 *   friendly —— 轮椅全程友好：主游线全程无台阶，有坡道 / 电梯
 *   assisted —— 主游线可通行：主体平坦，局部有台阶，建议有人陪同
 *   limited  —— 通行受限：台阶较多或地面不平，轮椅通行困难
 * ----------------------------------------------------------------- */
const ACCESS_LEVELS = {
  friendly: {
    name: '轮椅全程友好',
    icon: '♿',
    color: '#16a34a',
    desc: '主游线全程无台阶，配备坡道或电梯，可独立通行'
  },
  assisted: {
    name: '主游线可通行',
    icon: '🤝',
    color: '#d97706',
    desc: '主体路段平坦，局部有台阶，建议有人陪同'
  },
  limited: {
    name: '通行受限',
    icon: '⚠️',
    color: '#dc2626',
    desc: '台阶较多或地面不平整，轮椅通行困难'
  }
};

/** ------------------------------------------------------------------
 * 设施类型
 * ----------------------------------------------------------------- */
const FACILITY_TYPES = [
  { key: 'toilet', name: '无障碍卫生间', icon: '🚻' },
  { key: 'nursing', name: '母婴室', icon: '🍼' },
  { key: 'water', name: '直饮水点', icon: '🚰' },
  { key: 'elevator', name: '无障碍电梯', icon: '🛗' },
  { key: 'wheelchair', name: '轮椅租借点', icon: '♿' },
  { key: 'rest', name: '休息座椅区', icon: '🪑' }
];

/** 便于按 key 取类型定义 */
const TYPE_MAP = Object.fromEntries(FACILITY_TYPES.map((t) => [t.key, t]));

/** ------------------------------------------------------------------
 * 各景点的无障碍档案
 *   level     —— 可通行等级 key
 *   note      —— 如实说明的通行情况
 *   facilities—— 该点位具备的设施类型 key 列表
 *   stayMin   —— 无障碍节奏下建议停留时长（分钟），比常规节奏更舒缓
 *   entrance  —— 推荐出入口（便于轮椅抵达）
 * ----------------------------------------------------------------- */
const SPOT_ACCESS = {
  荆州古城墙: {
    level: 'assisted',
    note: '宾阳楼设有无障碍坡道与电梯，可登楼观景；城墙顶面为石板路，局部有台阶，建议由东门宾阳楼段进入。',
    facilities: ['toilet', 'water', 'wheelchair', 'rest'],
    stayMin: 90,
    entrance: '东门宾阳楼（有无障碍坡道）'
  },
  关帝庙: {
    level: 'assisted',
    note: '山门至正殿为平缓石板路，正殿前有三级台阶，馆内可提供人工协助。',
    facilities: ['toilet', 'water', 'rest'],
    stayMin: 60,
    entrance: '爱民路正门（右侧设缓坡）'
  },
  张居正故居: {
    level: 'friendly',
    note: '故居为平地院落，各展室门槛已做缓坡处理，轮椅可全程通行。',
    facilities: ['toilet', 'water', 'wheelchair', 'rest'],
    stayMin: 60,
    entrance: '荆南路正门（全平通道）'
  },
  荆州博物馆: {
    level: 'friendly',
    note: '国家一级博物馆，全馆无障碍设施完善：入口坡道、无障碍电梯、无障碍卫生间齐备，可免费借用轮椅。',
    facilities: ['toilet', 'nursing', 'water', 'elevator', 'wheelchair', 'rest'],
    stayMin: 120,
    entrance: '荆中路正门（无障碍坡道 + 自动门）'
  },
  章华寺: {
    level: 'assisted',
    note: '天王殿至大雄宝殿路面平整，后山塔林区域有台阶，建议止步于主殿区。',
    facilities: ['toilet', 'water', 'rest'],
    stayMin: 60,
    entrance: '寺前广场正门（平缓）'
  },
  万寿园: {
    level: 'friendly',
    note: '沿江园林，全程平缓步道，万寿宝塔一层可进入，二层以上为旋转窄梯不建议登塔。',
    facilities: ['toilet', 'water', 'rest'],
    stayMin: 75,
    entrance: '沿江大道正门（全平步道）'
  },
  楚纪南故城: {
    level: 'limited',
    note: '遗址保护区以原野土路为主，地面不平整，雨后泥泞，轮椅通行困难，建议在观景平台远眺。',
    facilities: ['rest'],
    stayMin: 45,
    entrance: '遗址公园入口（观景平台区可通行）'
  },
  荆州方特东方神画: {
    level: 'friendly',
    note: '主题乐园无障碍体系完善，园区提供轮椅租借，各项目设有无障碍通道与陪同入场安排。',
    facilities: ['toilet', 'nursing', 'water', 'elevator', 'wheelchair', 'rest'],
    stayMin: 180,
    entrance: '主入口游客中心（轮椅租借处）'
  }
};

/**
 * 关联辅助：SPOT_ACCESS 的键可能带括号（如「关帝庙（关公馆）」），
 * 而 content.title 是完整名称。这里做一次宽松匹配。
 */
function accessFor(title) {
  if (SPOT_ACCESS[title]) return SPOT_ACCESS[title];
  const key = Object.keys(SPOT_ACCESS).find((k) => title && title.includes(k));
  return key ? SPOT_ACCESS[key] : null;
}

/** ------------------------------------------------------------------
 * 无障碍设施点位
 *   坐标取自所属景点附近，用于「按我的位置排序」与「沿途顺路设施」标注
 * ----------------------------------------------------------------- */
const FACILITIES = [
  // ---- 荆州古城墙 / 东门一带 ----
  {
    name: '宾阳楼无障碍卫生间',
    type: 'toilet',
    nearSpot: '荆州古城墙',
    lat: 30.3501, lng: 112.1961,
    address: '荆州区张居正街宾阳楼游客中心西侧',
    openTime: '8:00-18:00',
    note: '设扶手与低位洗手台，门宽 90cm，可轮椅进入。'
  },
  {
    name: '宾阳楼轮椅租借点',
    type: 'wheelchair',
    nearSpot: '荆州古城墙',
    lat: 30.3499, lng: 112.1958,
    address: '荆州区张居正街宾阳楼游客中心',
    openTime: '8:00-17:30',
    note: '凭身份证免费租借，押金 200 元，当日归还。'
  },
  {
    name: '古城东门直饮水点',
    type: 'water',
    nearSpot: '荆州古城墙',
    lat: 30.3496, lng: 112.1966,
    address: '荆州区东门内广场北侧',
    openTime: '全天开放',
    note: '低位直饮台，方便轮椅与儿童使用。'
  },
  {
    name: '张居正街休息座椅区',
    type: 'rest',
    nearSpot: '荆州古城墙',
    lat: 30.3505, lng: 112.1972,
    address: '荆州区张居正街中段',
    openTime: '全天开放',
    note: '带遮阳廊架，设有靠背座椅与轮椅停放位。'
  },

  // ---- 关帝庙 / 爱民路一带 ----
  {
    name: '关帝庙无障碍卫生间',
    type: 'toilet',
    nearSpot: '关帝庙（关公馆）',
    lat: 30.3539, lng: 112.1922,
    address: '荆州区爱民路关帝庙山门东侧',
    openTime: '8:00-17:30',
    note: '设无障碍隔间与扶手，坡度平缓可达。'
  },
  {
    name: '爱民路直饮水点',
    type: 'water',
    nearSpot: '关帝庙（关公馆）',
    lat: 30.3533, lng: 112.1915,
    address: '荆州区爱民路与荆中路交汇处',
    openTime: '全天开放',
    note: '低位饮水台。'
  },

  // ---- 荆州博物馆 ----
  {
    name: '博物馆无障碍卫生间（一层）',
    type: 'toilet',
    nearSpot: '荆州博物馆',
    lat: 30.3455, lng: 112.1940,
    address: '荆州区荆中路134号 博物馆一层西侧',
    openTime: '9:00-17:00（周一闭馆）',
    note: '空间宽敞可轮椅回转，配紧急呼叫按钮。'
  },
  {
    name: '博物馆母婴室',
    type: 'nursing',
    nearSpot: '荆州博物馆',
    lat: 30.3453, lng: 112.1942,
    address: '荆州区荆中路134号 博物馆一层东侧',
    openTime: '9:00-17:00（周一闭馆）',
    note: '含哺乳间、尿布台与温奶设备。'
  },
  {
    name: '博物馆无障碍电梯',
    type: 'elevator',
    nearSpot: '荆州博物馆',
    lat: 30.3451, lng: 112.1939,
    address: '荆州区荆中路134号 展厅中庭',
    openTime: '9:00-17:00（周一闭馆）',
    note: '直达各层展厅，轿厢设低位按钮与语音报层。'
  },
  {
    name: '博物馆轮椅租借处',
    type: 'wheelchair',
    nearSpot: '荆州博物馆',
    lat: 30.3454, lng: 112.1936,
    address: '荆州区荆中路134号 正门服务台',
    openTime: '9:00-16:30（周一闭馆）',
    note: '免费借用，需登记有效证件。'
  },
  {
    name: '博物馆直饮水点',
    type: 'water',
    nearSpot: '荆州博物馆',
    lat: 30.3450, lng: 112.1944,
    address: '荆州区荆中路134号 一层休息区',
    openTime: '9:00-17:00（周一闭馆）',
    note: '冷热双温，低位取水口。'
  },
  {
    name: '博物馆休息座椅区',
    type: 'rest',
    nearSpot: '荆州博物馆',
    lat: 30.3449, lng: 112.1946,
    address: '荆州区荆中路134号 各展厅入口',
    openTime: '9:00-17:00（周一闭馆）',
    note: '每层展厅外均设座椅与轮椅停放区。'
  },

  // ---- 张居正故居 ----
  {
    name: '张居正故居无障碍卫生间',
    type: 'toilet',
    nearSpot: '张居正故居',
    lat: 30.3524, lng: 112.2033,
    address: '荆州区荆南路2号 故居后院',
    openTime: '8:00-17:30',
    note: '入口设缓坡，内部可轮椅回转。'
  },
  {
    name: '故居轮椅租借点',
    type: 'wheelchair',
    nearSpot: '张居正故居',
    lat: 30.3521, lng: 112.2028,
    address: '荆州区荆南路2号 售票处',
    openTime: '8:00-17:00',
    note: '免费租借，数量有限建议提前电话预约。'
  },

  // ---- 章华寺 ----
  {
    name: '章华寺无障碍卫生间',
    type: 'toilet',
    nearSpot: '章华寺',
    lat: 30.3122, lng: 112.2551,
    address: '沙市区章华寺寺前广场东侧',
    openTime: '7:30-17:00',
    note: '设无障碍隔间，寺前广场平地可达。'
  },

  // ---- 万寿园 ----
  {
    name: '万寿园无障碍卫生间',
    type: 'toilet',
    nearSpot: '万寿园',
    lat: 30.2959, lng: 112.2465,
    address: '沙市区沿江大道万寿园入口北侧',
    openTime: '8:00-18:00',
    note: '沿江步道平缓可达，设扶手。'
  },
  {
    name: '沿江步道直饮水点',
    type: 'water',
    nearSpot: '万寿园',
    lat: 30.2954, lng: 112.2458,
    address: '沙市区沿江大道万寿园段',
    openTime: '全天开放',
    note: '低位饮水台，旁有座椅区。'
  },

  // ---- 方特东方神画 ----
  {
    name: '方特游客中心母婴室',
    type: 'nursing',
    nearSpot: '荆州方特东方神画',
    lat: 30.3366, lng: 112.2919,
    address: '荆州区方特大道 游客服务中心二层',
    openTime: '9:30-17:30',
    note: '含哺乳间、尿布台、温奶器与婴儿床。'
  },
  {
    name: '方特无障碍卫生间',
    type: 'toilet',
    nearSpot: '荆州方特东方神画',
    lat: 30.3358, lng: 112.2908,
    address: '荆州区方特大道 园区主环线各分区',
    openTime: '9:30-17:30',
    note: '园区共 6 处，均可轮椅进入。'
  },
  {
    name: '方特轮椅租借点',
    type: 'wheelchair',
    nearSpot: '荆州方特东方神画',
    lat: 30.3363, lng: 112.2914,
    address: '荆州区方特大道 主入口游客中心',
    openTime: '9:30-17:00',
    note: '免费租借，需押金与证件，建议开园即取。'
  },
  {
    name: '方特无障碍电梯',
    type: 'elevator',
    nearSpot: '荆州方特东方神画',
    lat: 30.3360, lng: 112.2911,
    address: '荆州区方特大道 室内项目区',
    openTime: '9:30-17:30',
    note: '连接地面层与各主题区。'
  },

  // ---- 楚纪南故城 ----
  {
    name: '纪南故城观景平台休息区',
    type: 'rest',
    nearSpot: '楚纪南故城',
    lat: 30.4025, lng: 112.1655,
    address: '荆州区纪南镇 遗址观景平台',
    openTime: '8:30-17:00',
    note: '平台区有座椅与遮阳棚，可远眺遗址全貌。'
  }
];

/** 关怀服务热线（总览接口返回） */
const HOTLINES = [
  { name: '荆州文旅服务热线', phone: '0716-12345', desc: '旅游咨询与投诉建议' },
  { name: '无障碍出行协助', phone: '0716-8888888', desc: '轮椅租借预约、陪同服务咨询' },
  { name: '紧急医疗救助', phone: '120', desc: '突发身体不适请立即拨打' }
];

/** 页面承诺文案（前端 hero 区兜底用） */
const PLEDGE =
  '愿每一位朋友——无论步履轻快，还是借助轮椅前行；无论青春年少，还是华发长者——' +
  '都能自在畅游荆州。这里有为您准备的轮椅友好路线、沿途的卫生间与饮水点，以及随时在线的语音与呼叫帮助。';

export default {
  ACCESS_LEVELS,
  FACILITY_TYPES,
  TYPE_MAP,
  SPOT_ACCESS,
  FACILITIES,
  HOTLINES,
  PLEDGE,
  accessFor
};
