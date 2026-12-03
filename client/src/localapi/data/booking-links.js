import __req0 from "./geo-coords.js";
/* eslint-disable */
/**
 * 预约信息表（门票 / 实名预约 / 活动报名）
 *
 * 说明：
 * - 键为 content.title，与 db/init.js 中的标题一一对应；未命中的内容按分类走默认策略。
 * - 所有对外链接均指向各渠道的**公开检索页 / 官网**，不含任何密钥，也不做参数伪造：
 *     · 携程、同程、美团：使用其站内检索页，落到对应条目后即可下单预约；
 *     · 官方渠道：微信公众号无法从站外直达，因此提供「公众号名称 + 分步指引 + 一键复制」，
 *       由用户在微信内粘贴搜索进入官方预约窗口；
 *     · 电话预约：使用 tel: 协议，手机端点击直接拨号；
 *     · 地图导航：使用高德开放 URI（无需密钥），坐标与 db/geo-coords.js 同为 GCJ-02。
 * - 票价为公开信息整理，实际以景区当日公告为准；电话为官方公开号码。
 */

const enc = encodeURIComponent;
const coords = __req0;

/* ---------------- 渠道链接构造器 ---------------- */
const ctrip = (kw) => `https://you.ctrip.com/searchsite/all?query=${enc(kw)}`;
const ly = (kw) => `https://www.ly.com/scenery/?keyword=${enc(kw)}`;
const meituan = (kw) => `https://www.meituan.com/s/${enc(kw)}/`;
const amap = (name, lat, lng) =>
  `https://uri.amap.com/marker?position=${lng},${lat}&name=${enc(name)}` +
  `&coordinate=gaode&src=chuyunjingzhou&callnative=1`;

/* ---------------- 预约类型 ---------------- */
// reserve 需实名预约 / ticket 需购票 / signup 需报名 / onsite 到店或现场 / free 免费免预约
const TYPE_META = {
  reserve: { label: '需实名预约', tone: 'warn', cta: '去预约' },
  ticket: { label: '需购票入园', tone: 'primary', cta: '购买门票' },
  signup: { label: '需提前报名', tone: 'warn', cta: '前往报名' },
  onsite: { label: '现场 / 到店消费', tone: 'info', cta: '查看门店' },
  free: { label: '免费开放 · 无需预约', tone: 'success', cta: '查看详情' }
};

/* ---------------- 数据表 ---------------- */
const TABLE = {
  /* ============ 文旅景点 ============ */
  荆州古城墙: {
    type: 'ticket',
    notice: '城墙本体全天免费开放；登宾阳楼、画舫游船、张居正故居等需另购票，联票更划算。',
    ticket: '宾阳楼约 ¥32 起｜古城联票（宾阳楼+关帝庙+张居正故居+环城服务）约 ¥95',
    phone: '0716-8450389',
    phoneNote: '荆州古城历史文化旅游区',
    official: {
      account: '荆州古城历史文化旅游区',
      hint: '微信搜索该公众号 → 底部菜单「门票预订」→ 选择园区与日期下单'
    },
    ota: [
      { name: '携程旅行', url: ctrip('荆州古城历史文化旅游区'), sub: '宾阳楼 / 联票 · 随时退' },
      { name: '同程旅行', url: ly('荆州古城历史文化旅游区'), sub: '古城门票 · 优惠票' }
    ],
    extra: [
      {
        name: '古城夜游票',
        desc: '18:30-22:00 灯光秀与夜游项目，需单独预约',
        url: ctrip('荆州古城夜游')
      }
    ],
    tip: '旺季与节假日建议提前 1 天以上购票，联票比单点购买通常省 ¥20 以上。'
  },

  '关帝庙（关公馆）': {
    type: 'ticket',
    notice: '现场购票或线上预订均可；与宾阳楼、张居正故居有联票。',
    ticket: '成人票约 ¥18–20｜联票（宾阳楼+关帝庙+张居正故居+环城服务）约 ¥95',
    official: {
      account: '荆州古城历史文化旅游区',
      hint: '微信搜索该公众号 → 菜单「门票预订」→ 选择「关帝庙」下单，可购电子票直接入园'
    },
    ota: [
      { name: '携程旅行', url: ctrip('荆州关帝庙'), sub: '成人票 · 随买随用' },
      { name: '同程旅行', url: ly('荆州关帝庙'), sub: '成人票 ¥18 起' }
    ],
    tip: '关帝庙与关羽祠是两处不同景点，若想走完关公文化线，建议两处都预约。'
  },

  张居正故居: {
    type: 'ticket',
    notice: '门票约 ¥20；园内另有《再绘·张居正》幻境演出，需单独购票。',
    ticket: '故居成人票约 ¥18–20｜故居+幻境演出约 ¥39.9',
    official: {
      account: '荆州古城历史文化旅游区',
      hint: '微信搜索该公众号 → 菜单「门票预订」→ 选择「张居正故居」下单'
    },
    ota: [
      { name: '携程旅行', url: ctrip('张居正故居'), sub: '成人票 · 随买随用' },
      { name: '同程旅行', url: ly('张居正故居'), sub: '成人票 ¥18 起' }
    ],
    extra: [
      {
        name: '幻境演出票',
        desc: '《再绘·张居正》沉浸式演出，需按场次预约',
        url: ctrip('张居正元宇宙艺术馆')
      }
    ],
    tip: '故居在古城内张居正街，与古城墙、关帝庙步行可达，建议同日一并预约。'
  },

  荆州博物馆: {
    type: 'reserve',
    label: '需实名预约 · 免费',
    notice: '免费开放，须提前在官方公众号实名预约，入馆刷身份证或预约二维码。',
    ticket: '免费（人工讲解、电子导览可现场租赁）',
    phone: '0716-8494574',
    phoneNote: '荆州博物馆咨询',
    closed: '周一全天闭馆（法定节假日除外）｜16:00 停止入馆，17:00 闭馆',
    official: {
      account: '荆州博物馆',
      hint: '微信搜索「荆州博物馆」公众号 → 菜单栏「在线预约」→ 选日期、填实名信息 → 生成预约码',
      steps: [
        '在微信中搜索并关注公众号「荆州博物馆」',
        '点击底部菜单栏「在线预约」→「预约」',
        '选择参观日期与时段，填写每位参观者的实名信息',
        '提交后获得预约二维码，入馆时刷身份证或二维码核验'
      ]
    },
    ota: [
      { name: '携程旅行', url: ctrip('荆州博物馆'), sub: '含门票代预约的讲解服务' }
    ],
    tip: '这是楚国文物最集中的场馆（越王勾践剑同族佩剑、虎座凤鸟悬鼓等），名额紧张，建议出行前 1–7 天就约。'
  },

  章华寺: {
    type: 'onsite',
    label: '现场购票',
    notice: '门票约 ¥5，现场购票入寺，无需提前预约。',
    ticket: '约 ¥5',
    official: {
      account: '章华寺',
      hint: '宗教场所一般不设线上预约，如遇法会活动，可先致电或通过公众号确认开放时间'
    },
    ota: [],
    tip: '寺内为宗教活动场所，请遵守殿堂礼仪，着装得体。'
  },

  万寿园: {
    type: 'free',
    notice: '园区免费开放，登万寿宝塔需现场购买小额门票（以现场公告为准）。',
    ticket: '园区免费｜登塔以现场公告为准',
    ota: [],
    tip: '临江景观开阔，适合傍晚散步与拍摄宝塔剪影。'
  },

  楚纪南故城: {
    type: 'free',
    notice: '遗址类开放区域，免费参观，无需预约。',
    ticket: '免费',
    ota: [],
    tip: '属大遗址保护区，地面遗存以夯土城垣为主，建议先了解楚文化背景再前往，观感更佳。'
  },

  荆州方特东方神画: {
    type: 'ticket',
    notice: '主题乐园需购票入园，官方渠道与各大票务平台均可预订，建议提前购买并预约入园日期。',
    ticket: '标准票门市 ¥280｜官方及平台常售 ¥129.9 起｜学生票约 ¥140',
    phone: '400-166-0006',
    phoneNote: '方特全国客服',
    official: {
      account: '方特旅游',
      hint: '微信搜索「方特旅游」小程序 → 城市选择「荆州」→ 选择「荆州方特东方神画」→ 立即预订',
      steps: [
        '微信搜索「方特旅游」小程序（或下载「方特旅游」官方 App）',
        '选择城市「荆州」，进入「荆州方特东方神画」',
        '点击「门票」，选择游玩日期与票种',
        '填写姓名、手机号、证件号，提交订单并在线支付',
        '入园凭订单二维码或身份证核验'
      ],
      site: {
        name: '方特荆州官网',
        url: 'https://jingzhou.fangte.com/oriental/HomePage',
        sub: '官方在线订购入口'
      }
    },
    ota: [
      { name: '携程旅行', url: ctrip('荆州方特东方神画'), sub: '¥129.9 起 · 随买随用' },
      { name: '同程旅行', url: ly('荆州方特东方神画'), sub: '电子票 · 扫码入园' }
    ],
    tip: '开园日与节假日务必提前购票并预约日期，热门项目（女娲补天、伴你飞翔）建议入园后先取排队时段。'
  },

  /* ============ 文化知识 ============ */
  楚文化简介: {
    type: 'reserve',
    label: '可结合场馆参观',
    notice: '本篇为知识内容；楚文化实物主要收藏于荆州博物馆，参观需实名预约。',
    ticket: '荆州博物馆免费（需预约）',
    official: {
      account: '荆州博物馆',
      hint: '想按这条线索看实物，可在公众号「荆州博物馆」→「在线预约」约一场，序厅即楚文化通史展。'
    },
    ota: [{ name: '携程旅行', url: ctrip('荆州博物馆'), sub: '含代预约的讲解服务' }],
    tip: '先读这篇再进展厅，看青铜礼器、漆器与丝绸时会顺畅很多。'
  },

  凤鸟云纹编钟: {
    type: 'reserve',
    label: '需预约博物馆',
    notice: '编钟原件属博物馆馆藏展品，参观须实名预约荆州博物馆。',
    ticket: '荆州博物馆免费（需预约）',
    official: {
      account: '荆州博物馆',
      hint: '公众号「荆州博物馆」→「在线预约」→ 入馆后前往楚汉青铜器展厅、珍品馆观看编钟组件。'
    },
    ota: [{ name: '携程旅行', url: ctrip('荆州博物馆'), sub: '含代预约的讲解服务' }],
    tip: '展陈位置可能因临展调整，入馆后可先在服务台确认当前展厅。'
  },

  三国荆州故事: {
    type: 'ticket',
    notice: '本篇为知识内容；沿三国线索实地打卡可预约关帝庙、关羽祠等点位。',
    ticket: '关帝庙约 ¥20｜关羽祠约 ¥25',
    official: {
      account: '荆州古城历史文化旅游区',
      hint: '公众号内可一并预约关帝庙，与宾阳楼、张居正故居组成古城联票更划算。'
    },
    ota: [
      { name: '携程旅行', url: ctrip('荆州关帝庙'), sub: '关帝庙门票' },
      { name: '携程旅行', url: ctrip('关羽祠'), sub: '关羽祠门票 ¥25 起' }
    ],
    tip: '「大意失荆州」的现场就在古城内外，关帝庙与关羽祠相距约 2km，可安排半天走完。'
  },

  荆州方言小课堂: {
    type: 'free',
    notice: '线上知识内容，无需预约，随时随地可看。',
    ticket: '—',
    ota: [],
    tip: '学会几句方言，逛古城时和摊主聊两句会更有意思。'
  },

  /* ============ 资讯活动 ============ */
  荆州古城夜游活动: {
    type: 'ticket',
    notice: '夜游项目按场次售票，18:30-22:00 开放，建议提前预约当日或次日场次。',
    ticket: '约 ¥30（画舫游船等另计）',
    phone: '0716-8450389',
    phoneNote: '荆州古城历史文化旅游区',
    official: {
      account: '荆州古城历史文化旅游区',
      hint: '公众号内查看夜游场次并预订，旺季场次常提前售完'
    },
    ota: [
      { name: '携程旅行', url: ctrip('荆州古城夜游'), sub: '夜游场次票' },
      { name: '同程旅行', url: ly('荆州古城夜游'), sub: '夜游 · 画舫游船' }
    ],
    tip: '灯光秀与护城河画舫通常在日落后 30 分钟效果最好，建议按场次时间到场。'
  },

  荆州美食文化节: {
    type: 'free',
    notice: '免费入场，无需预约；现场美食摊位按需自行消费。',
    ticket: '免费入场',
    ota: [],
    tip: '活动为限时举办（约 7 天，10:00-22:00），出行前请通过荆州文旅官方渠道确认本届日期与场地。'
  },

  荆州马拉松赛事: {
    type: 'signup',
    notice: '需在官方报名通道开放期内完成报名并缴费，名额有限，先到先得。',
    ticket: '报名费约 ¥100–200（按项目）',
    official: {
      account: '荆州马拉松',
      hint: '微信搜索赛事官方公众号，在「报名」菜单进入报名通道；报名期通常为赛前 1–2 个月',
      steps: [
        '关注赛事官方公众号（如「荆州马拉松」）或访问赛事官方报名页',
        '在报名开放期内选择项目（全马 / 半马 / 欢乐跑）',
        '填写个人信息与健康承诺，上传体检或完赛证明（如要求）',
        '在线缴费，收到报名成功短信后即完成'
      ]
    },
    ota: [],
    tip: '赛事每年秋季举办，报名窗口较短，建议先关注官方公众号等开闸通知。'
  },

  /* ============ 特色美食（到店消费） ============ */
  荆州鱼糕: foodEntry('荆州鱼糕'),
  荆州锅盔: foodEntry('荆州锅盔'),
  早堂面: foodEntry('早堂面'),
  洪湖莲藕: foodEntry('洪湖莲藕'),
  公安牛肉: foodEntry('公安牛肉'),
  千张扣肉: foodEntry('千张扣肉'),
  八宝饭: foodEntry('八宝饭'),
  荆州凉虾: foodEntry('荆州凉虾')
};

/* 美食条目的统一构造：到店消费，给美团检索 + 地图导航 */
function foodEntry(title) {
  return {
    type: 'onsite',
    label: '到店消费',
    notice: '地方美食以到店品尝为主，通常无需预约；高峰时段可提前致电门店或在平台排号。',
    ticket: '按门店实际消费',
    ota: [{ name: '美团', url: meituan(title), sub: '门店与团购套餐' }],
    tip: '老字号门店在午市（11:30-13:00）排队较久，建议错峰前往。'
  };
}

/* ---------------- 组装对外结构 ---------------- */
function buildChannels(title, def) {
  const channels = [];
  const c = coords[title];

  // 1. 官方渠道（优先）
  if (def.official) {
    if (def.official.site) {
      channels.push({
        key: 'official-site',
        kind: 'official',
        name: def.official.site.name,
        sub: def.official.site.sub || '官方渠道',
        url: def.official.site.url,
        primary: true
      });
    }
    if (def.official.account) {
      channels.push({
        key: 'wechat',
        kind: 'wechat',
        name: `微信公众号「${def.official.account}」`,
        sub: '官方预约窗口 · 微信内打开',
        copy: def.official.account,
        hint: def.official.hint,
        steps: def.official.steps || [],
        primary: !def.official.site
      });
    }
  }

  // 2. 在线票务平台
  (def.ota || []).forEach((o, i) => {
    channels.push({
      key: `ota-${i}`,
      kind: 'ota',
      name: o.name,
      sub: o.sub || '在线预订',
      url: o.url,
      primary: false
    });
  });

  // 3. 电话预约
  if (def.phone) {
    channels.push({
      key: 'tel',
      kind: 'tel',
      name: '电话咨询 / 预约',
      sub: `${def.phoneNote || '景区'} · ${def.phone}`,
      url: `tel:${def.phone}`,
      tel: def.phone,
      primary: false
    });
  }

  // 4. 地图导航（坐标可用时）
  if (c) {
    channels.push({
      key: 'navigate',
      kind: 'map',
      name: '地图导航到这里',
      sub: '高德地图 · 一键唤起',
      url: amap(title, c[0], c[1]),
      primary: false
    });
  }

  return channels;
}

/**
 * 取某条内容的预约信息
 * @param {string} title 内容标题
 * @param {string} [category] 分类，用于兜底
 * @returns {object} 预约信息（永远返回结构完整对象，前端无需判空）
 */
function getBooking(title, category) {
  const def = TABLE[title] || fallbackByCategory(category);
  const meta = TYPE_META[def.type] || TYPE_META.free;
  const channels = buildChannels(title, def);
  const primary = channels.find((ch) => ch.primary) || channels[0] || null;

  return {
    bookable: def.type !== 'free' && channels.some((ch) => ch.url || ch.copy),
    type: def.type,
    typeLabel: def.label || meta.label,
    tone: meta.tone,
    cta: meta.cta,
    notice: def.notice || '',
    ticket: def.ticket || '',
    closed: def.closed || '',
    tip: def.tip || '',
    hasPrimaryChannel: !!primary,
    primaryKey: primary ? primary.key : '',
    channels,
    extra: def.extra || []
  };
}

/** 未登记条目的兜底策略 */
function fallbackByCategory(category) {
  if (category === 'food') {
    return {
      type: 'onsite',
      notice: '以到店体验为主，一般无需预约。',
      ticket: '按门店实际消费'
    };
  }
  if (category === 'scenic' || category === 'news') {
    return { type: 'ticket', notice: '出行前建议通过官方渠道确认开放时间与票务政策。', ticket: '以官方公告为准' };
  }
  if (category === 'culture') {
    return { type: 'reserve', notice: '相关场馆参观通常需要实名预约。', ticket: '以官方公告为准' };
  }
  return { type: 'free', notice: '', ticket: '' };
}

/**
 * 精简版预约信息（列表 / 站点等批量场景使用，避免返回完整渠道数组）
 * @returns {{type:string, typeLabel:string, tone:string, bookable:boolean}}
 */
function lightBooking(title, category) {
  const b = getBooking(title, category);
  return {
    type: b.type,
    typeLabel: b.typeLabel,
    tone: b.tone,
    bookable: b.bookable
  };
}

export default { getBooking, lightBooking, TYPE_META, TABLE };
