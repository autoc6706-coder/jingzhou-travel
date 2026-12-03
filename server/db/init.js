const db = require('./database');

// 荆州文旅景点数据
const scenicSpots = [
  {
    title: '荆州古城墙',
    category: 'scenic',
    tags: '历史,文化,古迹,打卡,户外',
    description: '中国现存保存最完好的南方古城墙之一，始建于春秋战国时期，现存城墙为明代所建。',
    detail: '荆州古城墙是全国重点文物保护单位，城墙周长10.5公里，高8.83米，共六座城门，三座城楼。登上城墙可以俯瞰荆州古城全貌，感受千年历史的厚重。宾阳楼、寅宾楼、曲江楼等城楼各具特色。',
    image: '/images/cover/s01.jpg',
    location: '荆州市荆州区',
    address: '湖北省荆州市荆州区张居正街',
    price: '免费（登城楼约30元）',
    open_time: '全天开放',
    rating: 4.7
  },
  {
    title: '关帝庙（关公馆）',
    category: 'scenic',
    tags: '历史,文化,宗教,三国,关羽',
    description: '全国四大关公庙之一，是纪念三国名将关羽的重要场所。',
    detail: '荆州关帝庙始建于明洪武年间，是全国最大的关帝庙之一。庙内建筑宏伟，有正殿、三义殿、圣母殿等。关羽镇守荆州十年，留下了许多传奇故事，这里是了解三国文化和关公文化的重要场所。',
    image: '/images/cover/s02.jpg',
    location: '荆州市荆州区',
    address: '湖北省荆州市荆州区爱民路',
    price: '20元',
    open_time: '8:00-17:30',
    rating: 4.5
  },
  {
    title: '张居正故居',
    category: 'scenic',
    tags: '历史,文化,名人,明代,古建筑',
    description: '明代万历首辅张居正的故居，了解这位改革家的生平事迹。',
    detail: '张居正故居位于荆州古城东门内，是明代著名政治家、万历首辅张居正的故居。故居为明清风格建筑，内有张居正生平陈列馆，展示了这位明代改革家的一生和他推行的万历新政。',
    image: '/images/cover/s03.jpg',
    location: '荆州市荆州区',
    address: '湖北省荆州市荆州区荆南路2号',
    price: '20元',
    open_time: '8:00-17:30',
    rating: 4.3
  },
  {
    title: '荆州博物馆',
    category: 'scenic',
    tags: '博物馆,文化,历史,文物,亲子',
    description: '国家一级博物馆，馆藏文物13万余件，尤以楚文化文物闻名。',
    detail: '荆州博物馆是国家一级博物馆，馆藏文物13万余件，其中一级文物和珍贵文物众多。馆内有楚文化馆、瓷器馆、青铜器馆等多个展厅，最著名的是越王勾践剑、虎座鸟架鼓等国宝级文物。',
    image: '/images/cover/s04.jpg',
    location: '荆州市荆州区',
    address: '湖北省荆州市荆州区荆中路134号',
    price: '免费（需预约）',
    open_time: '9:00-17:00（周一闭馆）',
    rating: 4.8
  },
  {
    title: '章华寺',
    category: 'scenic',
    tags: '宗教,佛教,历史,古建筑,文化',
    description: '荆州三大丛林之一，始建于元代，是湖北著名的佛教寺院。',
    detail: '章华寺始建于元泰定年间，是荆州著名的佛教寺院。寺内建筑宏伟，有天王殿、大雄宝殿、藏经楼等。寺内有一株相传为唐代种植的古银杏，至今仍枝繁叶茂。',
    image: '/images/cover/s05.jpg',
    location: '荆州市沙市区',
    address: '湖北省荆州市沙市区章华大道',
    price: '5元',
    open_time: '6:00-18:00',
    rating: 4.2
  },
  {
    title: '万寿园',
    category: 'scenic',
    tags: '公园,休闲,江景,历史,散步',
    description: '依江而建的园林公园，有万寿宝塔等名胜古迹。',
    detail: '万寿园位于沙市区长江之滨，园内有始建于明代的万寿宝塔，塔高40余米，七层八面，是荆州的标志性建筑之一。公园依江而建，风景秀丽，是市民休闲散步的好去处。',
    image: '/images/cover/s06.jpg',
    location: '荆州市沙市区',
    address: '湖北省荆州市沙市区荆江大堤',
    price: '免费',
    open_time: '全天开放',
    rating: 4.1
  },
  {
    title: '楚纪南故城',
    category: 'scenic',
    tags: '历史,考古,楚文化,古迹,户外',
    description: '春秋战国时期楚国都城遗址，楚文化的重要发源地。',
    detail: '楚纪南故城是春秋战国时期楚国的都城，历时411年，历经20代楚王。故城遗址面积约16平方公里，是全国重点文物保护单位。这里是了解楚文化的重要遗址，出土了大量珍贵文物。',
    image: '/images/cover/s07.jpg',
    location: '荆州市荆州区',
    address: '湖北省荆州市荆州区纪南镇',
    price: '免费',
    open_time: '全天开放',
    rating: 4.0
  },
  {
    title: '荆州方特东方神画',
    category: 'scenic',
    tags: '主题乐园,亲子,娱乐,刺激,家庭',
    description: '华强方特旗下主题乐园，以楚文化为特色的大型主题公园。',
    detail: '荆州方特东方神画是华强方特集团在湖北投资的首个主题乐园，以楚文化为核心特色，拥有40多个室内外主题项目。包括女娲补天、牛郎织女、神州塔等经典项目，是家庭出游的好去处。',
    image: '/images/cover/s08.jpg',
    location: '荆州市沙市区',
    address: '湖北省荆州市沙市区深圳大道',
    price: '280元（成人票）',
    open_time: '9:30-17:30',
    rating: 4.6
  }
];

// 荆州美食数据
const foods = [
  {
    title: '荆州鱼糕',
    category: 'food',
    tags: '传统,特色,主食,家常菜,必吃',
    description: '荆州最具代表性的传统名菜，以鱼为主要原料，鲜嫩爽滑。',
    detail: '荆州鱼糕是荆州地区的传统名菜，属于楚菜系。以新鲜的鱼肉为主料，搭配猪肉、鸡蛋等蒸制而成。鱼糕色泽洁白，口感鲜嫩，富有弹性，是荆州人逢年过节、婚丧嫁娶必备的菜品。',
    image: '/images/cover/f01.jpg',
    location: '荆州市全市',
    address: '各大餐馆均有售卖',
    price: '约30-50元/份',
    open_time: '午市、晚市',
    rating: 4.8
  },
  {
    title: '荆州锅盔',
    category: 'food',
    tags: '小吃,早餐,面食,街边,人气',
    description: '荆州特色面食小吃，外酥里软，馅料丰富。',
    detail: '荆州锅盔是荆州著名的传统小吃，用发酵面团包入各种馅料，贴在锅壁上烤制而成。外皮金黄酥脆，内里松软可口。有鲜肉、牛肉、梅菜扣肉、白糖等多种口味，是荆州人最爱的早餐之一。',
    image: '/images/cover/f02.jpg',
    location: '荆州市全市',
    address: '各大街边摊点均有售卖',
    price: '5-15元/个',
    open_time: '6:00-20:00',
    rating: 4.7
  },
  {
    title: '早堂面',
    category: 'food',
    tags: '早餐,面食,汤面,传统,本地',
    description: '荆州特色早餐，汤鲜味美，配料丰富。',
    detail: '早堂面是荆州最具代表性的早餐之一，已有百年历史。以鲜美的鸡汤为底，配上手工面条，再加上鸡肉、猪肉、鳝鱼等配料，味道鲜美。荆州人常说"没吃过早堂面，不算到过荆州"。',
    image: '/images/cover/f03.jpg',
    location: '荆州市沙市区',
    address: '沙市区各大面馆',
    price: '10-20元/碗',
    open_time: '5:30-10:30',
    rating: 4.6
  },
  {
    title: '洪湖莲藕',
    category: 'food',
    tags: '特产,素食,养生,汤品,家常',
    description: '洪湖特产，粉糯香甜，是煲汤的绝佳食材。',
    detail: '洪湖莲藕产自荆州洪湖市，是国家地理标志产品。洪湖莲藕以其粉糯香甜、口感细腻而闻名，尤其适合煲汤。莲藕排骨汤是湖北人家常菜中的经典，藕汤色泽红润，莲藕粉糯，汤鲜味美。',
    image: '/images/cover/f04.jpg',
    location: '荆州市洪湖市',
    address: '各大菜市场和超市',
    price: '约8-15元/斤',
    open_time: '全天',
    rating: 4.5
  },
  {
    title: '公安牛肉',
    category: 'food',
    tags: '特色,荤菜,下饭菜,火锅,重口味',
    description: '荆州公安县特色美食，牛肉鲜嫩，味道醇厚。',
    detail: '公安牛肉是荆州公安县的特色美食，选用当地黄牛肉，配以独特的调料烹制而成。牛肉鲜嫩入味，汤汁浓郁，可做火锅也可做下饭菜。公安牛肉火锅在荆州乃至整个湖北都非常有名。',
    image: '/images/cover/f05.jpg',
    location: '荆州市公安县',
    address: '公安县及荆州市区各大餐馆',
    price: '约60-120元/份',
    open_time: '午市、晚市',
    rating: 4.7
  },
  {
    title: '千张扣肉',
    category: 'food',
    tags: '传统,荤菜,家常菜,宴席,豆皮',
    description: '荆州传统名菜，五花肉与千张完美结合，肥而不腻。',
    detail: '千张扣肉是荆州传统名菜，以五花肉和千张（豆腐皮）为主要原料。五花肉切片，与千张层层相叠，蒸制而成。肉质酥烂，肥而不腻，千张吸收了肉的香味，口感丰富，是荆州宴席上的常见菜。',
    image: '/images/cover/f06.jpg',
    location: '荆州市全市',
    address: '各大餐馆',
    price: '约38-68元/份',
    open_time: '午市、晚市',
    rating: 4.4
  },
  {
    title: '八宝饭',
    category: 'food',
    tags: '甜品,传统,宴席,糯米,甜食',
    description: '荆州传统甜品，甜糯可口，寓意吉祥。',
    detail: '荆州八宝饭是当地传统甜品，选用糯米、红枣、莲子、桂圆、蜜枣、葡萄干、核桃仁、瓜子仁等八种食材蒸制而成。甜糯可口，香气四溢，寓意吉祥如意，是年夜饭和宴席上的必备甜品。',
    image: '/images/cover/f07.jpg',
    location: '荆州市全市',
    address: '各大餐馆和甜品店',
    price: '约15-28元/份',
    open_time: '午市、晚市',
    rating: 4.3
  },
  {
    title: '荆州凉虾',
    category: 'food',
    tags: '小吃,甜品,消暑,夏季,街边',
    description: '荆州夏季特色消暑小吃，清凉爽口。',
    detail: '凉虾是荆州夏季最受欢迎的消暑小吃之一，用大米浆制成，形状像小虾，故名凉虾。配以红糖水或白糖水，冰镇后饮用，清凉爽口，甘甜解渴。是荆州人夏天街头最常见的美味。',
    image: '/images/cover/f08.jpg',
    location: '荆州市全市',
    address: '各大小吃街和街边摊',
    price: '3-8元/碗',
    open_time: '10:00-22:00（夏季）',
    rating: 4.2
  }
];

// 荆州文化资讯
const cultures = [
  {
    title: '楚文化简介',
    category: 'culture',
    tags: '文化,历史,楚国,知识',
    description: '了解博大精深的楚文化，感受荆楚大地的历史底蕴。',
    detail: '楚文化是中国古代文化的重要组成部分，因楚国而得名。荆州作为楚国都城所在地长达400余年，是楚文化的核心区域。楚文化以其浪漫主义的文学、精美的青铜器、独特的漆器艺术、神秘的巫文化等著称，对中华文明产生了深远影响。',
    image: '/images/cover/c01.jpg',
    location: '荆州市',
    address: '',
    price: '',
    open_time: '',
    rating: 4.5
  },
  {
    title: '凤鸟云纹编钟',
    category: 'culture',
    tags: '文物,音乐,青铜器,楚文化,国宝',
    description: '楚国青铜乐器的代表，展现了楚人高超的铸造技艺。',
    detail: '编钟是中国古代重要的打击乐器，楚国的编钟铸造技艺达到了当时的巅峰。凤鸟云纹是楚文化中最具代表性的纹饰，凤鸟被楚人视为神鸟，是尊贵和吉祥的象征。荆州博物馆馆藏有多组珍贵的楚国编钟。',
    image: '/images/cover/c02.jpg',
    location: '荆州市博物馆',
    address: '荆州市荆州区荆中路134号',
    price: '免费（需预约）',
    open_time: '9:00-17:00（周一闭馆）',
    rating: 4.6
  },
  {
    title: '三国荆州故事',
    category: 'culture',
    tags: '三国,历史,故事,关羽,文化',
    description: '一部荆州史，半部三国书，走进荆州的三国往事。',
    detail: '荆州是三国时期的战略要地，留下了无数脍炙人口的故事。刘备借荆州、关羽大意失荆州、吕蒙白衣渡江……这些经典故事都发生在荆州。关羽镇守荆州十年，忠义仁勇的形象深入人心，也为荆州留下了丰富的三国文化遗产。',
    image: '/images/cover/c03.jpg',
    location: '荆州市',
    address: '',
    price: '',
    open_time: '',
    rating: 4.4
  },
  {
    title: '荆州方言小课堂',
    category: 'culture',
    tags: '方言,趣味,本地,文化,互动',
    description: '学几句地道荆州话，体验地道荆州风情。',
    detail: '荆州方言属于西南官话，发音独特，词汇丰富，有着浓郁的地方特色。常用的荆州话有："过早"（吃早餐）、"搞么子"（干什么）、"蛮好"（很好）、"扯皮"（吵架）、"灵醒"（整洁、聪明）、"拐哒"（坏了）等。学会几句荆州话，能更快融入当地生活。',
    image: '/images/cover/c04.jpg',
    location: '荆州市',
    address: '',
    price: '',
    open_time: '',
    rating: 4.1
  }
];

// 荆州资讯/活动
const news = [
  {
    title: '荆州古城夜游活动',
    category: 'news',
    tags: '活动,夜游,古城,灯光,周末',
    description: '荆州古城墙夜游项目开放，灯光璀璨，美不胜收。',
    detail: '为丰富市民夜间文化生活，荆州古城墙推出夜游项目。夜幕降临，古城墙上灯光璀璨，宾阳楼、寅宾楼等城楼在灯光映衬下格外壮观。游客可以夜登城墙，欣赏古城夜景，感受不一样的荆州之美。',
    image: '/images/cover/n01.jpg',
    location: '荆州古城墙',
    address: '荆州市荆州区古城墙',
    price: '30元',
    open_time: '18:30-22:00',
    rating: 4.5
  },
  {
    title: '荆州美食文化节',
    category: 'news',
    tags: '活动,美食,节日,热闹,推荐',
    description: '一年一度的荆州美食文化节，品尝最地道的荆州味道。',
    detail: '荆州美食文化节每年举办一次，汇集了荆州各地的特色美食。鱼糕、锅盔、早堂面、公安牛肉……各种荆州特色小吃应有尽有。美食节期间还有厨艺大赛、文化表演等活动，是了解荆州饮食文化的绝佳机会。',
    image: '/images/cover/n02.jpg',
    location: '荆州市沙市区',
    address: '沙市区奥体中心周边',
    price: '免费入场',
    open_time: '为期7天，10:00-22:00',
    rating: 4.6
  },
  {
    title: '荆州马拉松赛事',
    category: 'news',
    tags: '运动,马拉松,活动,健康,户外',
    description: '荆州国际马拉松赛，奔跑在千年古城。',
    detail: '荆州国际马拉松是中国田径协会认证的A类赛事，每年吸引来自全国各地的跑者参加。赛道穿越荆州古城墙、荆江大堤等标志性景点，跑者可以在奔跑中感受荆州的历史文化与现代风貌。',
    image: '/images/cover/n03.jpg',
    location: '荆州市',
    address: '起点：荆州体育中心',
    price: '报名费100-200元',
    open_time: '每年秋季举办',
    rating: 4.3
  }
];

// 插入数据（坐标统一取自 db/geo-coords.js，避免两处维护）
const COORDS = require('./geo-coords');

const insertStmt = db.prepare(`
  INSERT INTO content (title, category, tags, description, detail, image, location, address, price, open_time, rating, lat, lng)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertAll = db.transaction((items) => {
  for (const item of items) {
    const coord = COORDS[item.title] || [null, null];
    insertStmt.run(
      item.title,
      item.category,
      item.tags,
      item.description,
      item.detail,
      item.image,
      item.location,
      item.address,
      item.price,
      item.open_time,
      item.rating,
      coord[0],
      coord[1]
    );
  }
});

// 插入所有数据
const allData = [...scenicSpots, ...foods, ...cultures, ...news];
insertAll(allData);

console.log(`✅ 已插入 ${allData.length} 条内容数据`);
console.log(`   - 文旅景点：${scenicSpots.length} 条`);
console.log(`   - 美食推荐：${foods.length} 条`);
console.log(`   - 文化知识：${cultures.length} 条`);
console.log(`   - 资讯活动：${news.length} 条`);

// 插入一个默认用户
const userStmt = db.prepare(`
  INSERT INTO users (nickname, identity_type, interests)
  VALUES (?, ?, ?)
`);
userStmt.run('游客', 'tourist', '');
console.log('✅ 已创建默认游客用户');

console.log('\n🎉 数据库初始化完成！');
