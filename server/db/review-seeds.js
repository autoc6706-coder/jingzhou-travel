/**
 * 预置点评数据 —— 基于各公开平台（携程、马蜂窝、大众点评等）游客评价要点整理改写，
 * 不逐字引用原评。source: 'digest' 用于前端标注「综合公开点评整理」。
 *
 * days: 距今天数（插入时换算为 created_at）
 */
module.exports = {
  '荆州古城墙': [
    { nickname: '江汉平原老驴', avatar: '🧭', rating: 5, likes: 128, days: 6,
      content: '傍晚上的城墙，夕阳把整段砖墙照成暖色，特别出片。宾阳楼上看古城全景视野很好，建议留 2 小时慢慢走。' },
    { nickname: 'Wendy在路上', avatar: '🎒', rating: 4, likes: 86, days: 12,
      content: '城墙保存得真的很完整，不愧是南方保存最好的古城墙。登城楼要另买票，30 块不算贵。就是城墙上没什么遮挡，夏天去记得防晒。' },
    { nickname: '荆楚小书童', avatar: '🏯', rating: 5, likes: 64, days: 20,
      content: '带娃来感受历史，孩子围着瓮城问个不停。城砖上还能看到铭文，这种真实的历史痕迹比重建的景区强太多了。' },
    { nickname: '背包客阿飞', avatar: '🥾', rating: 4, likes: 47, days: 33,
      content: '租了辆自行车沿城墙骑了一整圈，10.5 公里，边骑边停两小时。路面有些段落不平，注意慢行。停车不太方便，建议公交或打车到东门。' },
    { nickname: '一颗椰椰', avatar: '🎀', rating: 5, likes: 39, days: 45,
      content: '晚上的灯光亮起来之后比白天还好看，护城河倒影绝了。门票免费这点很良心，荆州古城yyds！' },
    { nickname: '老周爱溜达', avatar: '🚶', rating: 4, likes: 21, days: 60,
      content: '本地人每周都来遛弯。提醒外地朋友：大门进不要钱，想上城楼城墙才要票，别被门口拉客的忽悠了。' }
  ],
  '关帝庙（关公馆）': [
    { nickname: '三国迷大叔', avatar: '⚔️', rating: 4, likes: 52, days: 8,
      content: '关帝庙不算大，一个多小时能逛完，但胜在是真古迹，明洪武年间留下来的。喜欢三国文化的值回门票，赶时间的游客可能会觉得一般。' },
    { nickname: '云梦泽畔', avatar: '🍃', rating: 4, likes: 33, days: 15,
      content: '就在古城里面，跟城墙、张居正故居一条线，可以一起逛。殿里的关公塑像很威严，香火也挺旺的。' },
    { nickname: '皮蛋妈妈', avatar: '🌸', rating: 5, likes: 28, days: 26,
      content: '给娃讲了关羽镇守荆州十年的故事再来看，代入感很强。门口可以请讲解，几十块听一遍三国故事挺值。' },
    { nickname: '行走的火锅', avatar: '🔥', rating: 3, likes: 15, days: 41,
      content: '说实话景点体量偏小，20 块门票中规中矩。文化底蕴是有的，就是可看的内容不算多，建议顺路打卡不必专程来。' },
    { nickname: '青龙偃月', avatar: '🛡️', rating: 5, likes: 12, days: 58,
      content: '每年都来拜关公。庙里环境干净，工作人员态度好，殿前那口大鼎很有年代感。' }
  ],
  '张居正故居': [
    { nickname: '历史课代表', avatar: '📜', rating: 4, likes: 44, days: 10,
      content: '故居是原址上重建的仿明代建筑群，但陈展做得很用心，把张居正的生平和万历新政讲得明明白白，看完对这段历史有完整概念。' },
    { nickname: '青衫客', avatar: '🖋️', rating: 5, likes: 36, days: 18,
      content: '「苟利社稷，生死以之」，站在塑像前挺感慨的。院子不大，人少清静，喜欢历史的能待一下午。' },
    { nickname: '江陵小确幸', avatar: '🍀', rating: 4, likes: 22, days: 30,
      content: '在东门城墙边上，和古城墙联游刚好半天。馆内空调很足，夏天逛也不遭罪。' },
    { nickname: '喵了个咪', avatar: '🐱', rating: 3, likes: 11, days: 52,
      content: '重建痕迹比较明显，古建爱好者可能略失望。但作为了解张居正这个人的窗口，20 块还是值的。' }
  ],
  '荆州博物馆': [
    { nickname: '文博控小满', avatar: '🏺', rating: 5, likes: 96, days: 5,
      content: '国家一级博物馆，免费！战国楚漆器和丝织品是绝对看点，虎座鸟架鼓太震撼了。记得提前在公众号预约，周一闭馆。' },
    { nickname: '何以解忧', avatar: '📿', rating: 5, likes: 71, days: 9,
      content: '珍品馆值得慢慢看，楚文化文物密度全国都排得上号。建议请个讲解或者租导览器，不然容易走马观花。' },
    { nickname: '沙市小吴', avatar: '🐯', rating: 4, likes: 40, days: 16,
      content: '本地人从小来到大，每次有外地朋友来都带过来。展厅冷气很足，逛两小时记得带件外套。停车免费这点好评。' },
    { nickname: 'Momo酱', avatar: '🎨', rating: 5, likes: 35, days: 28,
      content: '凤鸟纹刺绣的配色放到今天也不过分！文创店也好逛，虎座鸟架鼓冰箱贴直接拿下。' },
    { nickname: '差旅老张', avatar: '💼', rating: 4, likes: 18, days: 50,
      content: '出差间隙来逛了一圈，两小时不够用，建议留半天。展陈稍显传统，但文物质量是真的高。' }
  ],
  '章华寺': [
    { nickname: '香樟树下', avatar: '🪷', rating: 5, likes: 58, days: 7,
      content: '香火很旺的一座古寺，据说是楚灵王章华台遗址上建的。腊八施粥场面特别热闹，平时进去心一下就静下来了。' },
    { nickname: '半糖乌龙', avatar: '🍵', rating: 4, likes: 31, days: 22,
      content: '寺里的腊梅和银杏到季节特别美，拍照很出片。人是真多，尤其是初一十五，讲究的避开这两天。' },
    { nickname: '净心客', avatar: '🙏', rating: 5, likes: 26, days: 35,
      content: '在沙市区闹市里藏着这么一座大寺，一墙之隔两个世界。免费参观，殿宇庄严，值得一来。' },
    { nickname: '本地向导小陈', avatar: '🧢', rating: 4, likes: 14, days: 62,
      content: '跟客人推荐都会搭配旁边的中山公园，一起逛半天正合适。' }
  ],
  '万寿园': [
    { nickname: '江边风', avatar: '🌊', rating: 4, likes: 36, days: 11,
      content: '万寿宝塔就在长江大堤边上，最特别的是塔基比江面还低，全国少见。登塔看看长江，江风一吹特别舒服。' },
    { nickname: '拍鸟的老李', avatar: '📷', rating: 4, likes: 24, days: 25,
      content: '江滩上能看到白鹭，傍晚的江景很治愈。园区免费，登塔好像要几块钱，性价比很高。' },
    { nickname: '游游子', avatar: '⛵', rating: 3, likes: 13, days: 40,
      content: '景点比较原生态，设施简单。适合散步遛娃，专门跑一趟的话预期不要太高。' },
    { nickname: '荆堤漫步', avatar: '🌉', rating: 5, likes: 10, days: 55,
      content: '本地人晨练圣地。宝塔历经四百多年江水冲刷还在，站在塔下能感觉到那种厚重感。' }
  ],
  '楚纪南故城': [
    { nickname: '考古爱好者', avatar: '⛏️', rating: 4, likes: 29, days: 13,
      content: '这里是楚国八百年都城所在，虽然现在地表基本只剩遗址和文保碑，但站在夯土台基上想想屈原、想想楚庄王，还是很震撼。历史爱好者专属，普通游客慎来。' },
    { nickname: '楚地行客', avatar: '🌾', rating: 3, likes: 16, days: 27,
      content: '真的就是一片田野加遗址标识，没什么配套。但 Combined 旁边的楚王车马阵一起看，感受会完全不同。' },
    { nickname: '读史明智', avatar: '📚', rating: 5, likes: 12, days: 48,
      content: '「纪南城」三个字背后是二十代楚王。免费原生态，建议先做功课再来，否则就是看个寂寞。' }
  ],
  '荆州方特东方神画': [
    { nickname: '遛娃大队长', avatar: '🎠', rating: 5, likes: 88, days: 4,
      content: '《楚乐》和《屈原》两个项目太顶了，舞台效果把楚文化讲活了，大人小孩都看入迷。周末人多，热门项目要排队 40 分钟起。' },
    { nickname: '甜甜圈不甜', avatar: '🎢', rating: 4, likes: 57, days: 14,
      content: '刺激项目够劲，文化项目惊喜。园区比想象中大，租个代步车很必要。自带水和零食，园内餐饮偏贵。' },
    { nickname: '过山车退休员', avatar: '🍿', rating: 4, likes: 42, days: 21,
      content: '票价 280 上下，玩满一天值回票价。建议开园就冲《伴你飞翔》，晚了排队时间翻倍。' },
    { nickname: '楚娃家长', avatar: '👦', rating: 5, likes: 33, days: 38,
      content: '把楚文化做成沉浸式体验这个思路真的赞，孩子看完《屈原》主动问我屈原的事，这钱花得值。' },
    { nickname: '佛系玩家', avatar: '🧸', rating: 3, likes: 19, days: 66,
      content: '节假日体验打折扣，人从众。工作日去是四星半，节假日三星，自己权衡。' }
  ],
  '荆州鱼糕': [
    { nickname: '吃遍江汉平原', avatar: '🐟', rating: 5, likes: 102, days: 6,
      content: '「吃鱼不见鱼」，整块糕全是鱼肉却一点刺都没有，入口鲜嫩弹滑。本地宴席的头道菜，来了必须尝。' },
    { nickname: '食探阿珍', avatar: '🥢', rating: 5, likes: 66, days: 17,
      content: '在老店吃的现蒸鱼糕，配一碟醋，鲜得眉毛掉下来。真空包装的带回来给家人，反馈两极，还是店里的好吃。' },
    { nickname: '北方胃挑战者', avatar: '🥟', rating: 4, likes: 38, days: 29,
      content: '第一次吃不习惯这种口感，第二口开始真香。配米饭一绝，本地人太会吃了。' },
    { nickname: '荆州媳妇儿', avatar: '🍚', rating: 5, likes: 25, days: 44,
      content: '婆婆做的鱼糕才是天花板，不过馆子里的也够味。过年桌上没鱼糕就不算团圆饭。' }
  ],
  '荆州锅盔': [
    { nickname: '碳水星人', avatar: '🫓', rating: 5, likes: 118, days: 3,
      content: '现烤出来的锅盔绝了，外壳咔嚓脆，里面带着面香。鲜肉馅 5 块钱一个，在店里站着吃完一个还想再来一个。' },
    { nickname: '夜宵巡逻队', avatar: '🌙', rating: 5, likes: 74, days: 10,
      content: '晚上九点路过还要排队。老板贴饼动作跟跳舞一样，看表演+吃锅盔双重享受。牛肉馅比鲜肉更香。' },
    { nickname: '打工人干饭魂', avatar: '💼', rating: 4, likes: 45, days: 23,
      content: '好esty！就是得趁热吃，凉了口感腰斩。买了想带走的一定让老板多烤一会儿。' },
    { nickname: '川渝辣妹子', avatar: '🌶️', rating: 4, likes: 26, days: 37,
      content: '辣度对川渝人来说就是微辣，可以要求多加辣。面皮比我们那的锅盔薄脆，各有千秋。' }
  ],
  '早堂面': [
    { nickname: '沙市老口子', avatar: '🍜', rating: 5, likes: 91, days: 8,
      content: '沙市人的过早灵魂。大骨熬的汤底，撒一把小葱和瘦肉码子，早上六点到店才能吃到头汤。' },
    { nickname: '过早特种兵', avatar: '⏰', rating: 5, likes: 63, days: 15,
      content: '为了一碗早堂面起了个大早，值！汤头浓而不油，面条劲道，配个面窝神仙组合。十点以后基本收摊。' },
    { nickname: '出差党的慰藉', avatar: '🛏️', rating: 4, likes: 34, days: 31,
      content: '酒店附近的老店，连吃三天。第一次建议选招牌原汤，干挑更适合重口。' },
    { nickname: '面食研究员', avatar: '📈', rating: 4, likes: 17, days: 49,
      content: '跟武汉热干面、襄阳牛肉面完全不同的路线，胜在汤。本地人当日常，游客当体验，都合适。' }
  ],
  '洪湖莲藕': [
    { nickname: '汤煲专家', avatar: '🍲', rating: 5, likes: 84, days: 9,
      content: '冬天的粉藕炖排骨，汤色奶白，筷子一夹就断，粉糯到心里。洪湖藕确实名不虚传。' },
    { nickname: '菜市场漫游者', avatar: '🛒', rating: 5, likes: 47, days: 19,
      content: '十一月来正好，藕塘现挖的藕带着泥，9 孔 7 孔都有讲究。炖汤选七孔粉藕，清炒选九孔脆藕，别买错。' },
    { nickname: '养生局成员', avatar: '🥣', rating: 4, likes: 28, days: 33,
      content: '藕汤好喝但等位要 40 分钟起，好汤不等人。夏天来的话只有藕带，另一番脆嫩风味。' },
    { nickname: '南方小土豆', avatar: '🥔', rating: 5, likes: 15, days: 58,
      content: '在北方从没吃过这么粉的藕！真空包装的带回去自己炖，效果打了八折，还是来本地吃吧。' }
  ],
  '公安牛肉': [
    { nickname: '辣锅爱好者', avatar: '🔥', rating: 5, likes: 77, days: 7,
      content: '牛肉炉子端上来咕嘟咕嘟冒泡，牛肉炖得酥烂入味，辣得通透但不燥。最后下一把油麦菜，神仙都不换。' },
    { nickname: '干饭魂附体', avatar: '🥩', rating: 5, likes: 52, days: 16,
      content: '公安牛肉火锅配上刚出炉的公安锅盔，这一顿直接封神。人均 80 左右，量大实在。' },
    { nickname: '冬天限定胃', avatar: '❄️', rating: 4, likes: 36, days: 30,
      content: '冬天吃最合适，吃完从里暖到外。夏天去空调再足也免得冒汗，算甜蜜的负担。' },
    { nickname: '挑剔的舌头', avatar: '👅', rating: 4, likes: 20, days: 53,
      content: '各家有各家的秘方，吃过三家，差距不小。认准本地人排队多的那家就对了。' }
  ],
  '千张扣肉': [
    { nickname: '宴席常客', avatar: '🍖', rating: 5, likes: 48, days: 12,
      content: '肉片切得薄如纸，一片片码在千张上蒸透，入口即化，肥而不腻。老荆州办酒席必备的硬菜。' },
    { nickname: '米饭杀手', avatar: '🍛', rating: 5, likes: 33, days: 24,
      content: '千张吸饱了肉汁比肉还抢手，一个人干掉两碗米饭毫无压力。点菜时别犹豫，直接上大份。' },
    { nickname: '健康饮食博主', avatar: '🥗', rating: 4, likes: 18, days: 46,
      content: '偶尔放纵一次没问题！蒸菜路线其实挺健康的，油脂都被逼出来了。' }
  ],
  '八宝饭': [
    { nickname: '甜口星人', avatar: '🍯', rating: 5, likes: 41, days: 14,
      content: '宴席压轴的甜口，糯米裹着豆沙、红枣、莲子，蒸得油亮，一勺挖下去甜糯到心里。荆州人的仪式感。' },
    { nickname: '年夜饭掌勺人', avatar: '🧧', rating: 4, likes: 27, days: 26,
      content: '外面的八宝饭普遍偏甜，配一壶茶正好。自己在家复刻过，红枣莲子层层码，还原度七成。' },
    { nickname: '不吃香菜星人', avatar: '🎀', rating: 4, likes: 16, days: 55,
      content: '和想象中的「饭」完全不一样，更像甜品。饭量小的几个人分一份刚好。' }
  ],
  '荆州凉虾': [
    { nickname: '夏日救星', avatar: '🧊', rating: 5, likes: 66, days: 5,
      content: '红糖水底+米浆做的小凉虾，滑溜溜一口吸进去，冰凉清甜。大热天走累了来一杯，原地复活。' },
    { nickname: '街头小吃猎人', avatar: '🍧', rating: 5, likes: 44, days: 18,
      content: '三块钱一大杯，加红糖加山楂碎随便配。本地小朋友人手一杯，跟着买准没错。' },
    { nickname: '奶茶戒断者', avatar: '🥤', rating: 4, likes: 23, days: 36,
      content: '比奶茶健康多了，米香为主不齁甜。就是解冻化得快，拿到手赶紧喝。' }
  ],
  '楚文化简介': [
    { nickname: '博物馆之友', avatar: '🏛️', rating: 5, likes: 32, days: 20,
      content: '看完荆州的博物馆再读这些介绍，凤凰崇拜、漆器美学一下子就通了。楚文化真的被低估了。' },
    { nickname: '文化博主阿岚', avatar: '🦚', rating: 5, likes: 24, days: 42,
      content: '荆楚文化的根就在这片土地。建议按「平台介绍→博物馆实地→纪南故城」的顺序体验，收获最大。' },
    { nickname: '学生党小赵', avatar: '🎒', rating: 4, likes: 13, days: 63,
      content: '做课题用到的资料，讲得比教科书生动。配图再多点就完美了。' }
  ],
  '凤鸟云纹编钟': [
    { nickname: '音乐老师大周', avatar: '🎵', rating: 5, likes: 37, days: 16,
      content: '在展演厅听过编钟演奏，两千多年前的乐器还能发出这么干净的声音，起鸡皮疙瘩。演出要另买票，强烈推荐。' },
    { nickname: '文物摄影君', avatar: '📸', rating: 4, likes: 21, days: 34,
      content: '编钟上的错金铭文和凤鸟纹，隔着展柜都能感到工艺之精。玻璃反光有点重，摄影党带偏振镜。' },
    { nickname: '带娃家长', avatar: '👶', rating: 5, likes: 15, days: 51,
      content: '孩子看完编钟回家用碗敲了一晚上。能激发好奇心的展品就是好展品。' }
  ],
  '三国荆州故事': [
    { nickname: '三国宇宙粉', avatar: '⚔️', rating: 5, likes: 40, days: 11,
      content: '「刘备借荆州」「大意失荆州」，站在古城墙上重温这些故事，历史一下子立体了。建议提前补补三国演义。' },
    { nickname: '关公故里来客', avatar: '🏯', rating: 4, likes: 26, days: 29,
      content: '把关帝庙、古城墙、博物馆串成一条「三国线」走下来，一天刚好，故事都串起来了。' },
    { nickname: '睡前故事收藏家', avatar: '📖', rating: 4, likes: 12, days: 57,
      content: '给娃讲三国的素材库。就是「借荆州」到底算不算借，父子俩辩论了一路。' }
  ],
  '荆州方言小课堂': [
    { nickname: '普通话十级', avatar: '🗣️', rating: 4, likes: 28, days: 22,
      content: '在早点摊听老板喊「过早哒冇」，瞬间入戏。学会几句方言，砍价都顺畅不少。' },
    { nickname: '方言保护者', avatar: '🧏', rating: 5, likes: 19, days: 44,
      content: '「蛮扎实」这个词太传神了。方言是城市的活化石，这种小栏目多多益善。' },
    { nickname: '外地媳妇小敏', avatar: '💞', rating: 4, likes: 11, days: 68,
      content: '跟婆婆学了两句，全家笑翻。现在「搞么子」说得比老公还溜。' }
  ],
  '荆州古城夜游活动': [
    { nickname: '夜景摄影师', avatar: '🌃', rating: 5, likes: 71, days: 6,
      content: '灯光秀开启后的城楼完全是另一个世界，护城河倒影+光影投射，随手拍都是大片。周五周六场次最多。' },
    { nickname: '夜猫子游客', avatar: '🏮', rating: 4, likes: 43, days: 13,
      content: '夜游船票性价比不错，就是夏天蚊虫多，驱蚊液必备。两岸的灯光叙事把楚文化讲得挺有意思。' },
    { nickname: '约会清单管理员', avatar: '💑', rating: 5, likes: 30, days: 25,
      content: '带对象夜游古城墙，比商场看电影有格调多了。人比白天少，体验感拉满。' },
    { nickname: '行程规划师老K', avatar: '🗺️', rating: 4, likes: 18, days: 47,
      content: '白天博物馆+晚上夜游，经典一日游组合。夜游结束去吃锅盔夜宵，完美收官。' }
  ],
  '荆州美食文化节': [
    { nickname: '干饭人集合', avatar: '🍢', rating: 5, likes: 55, days: 9,
      content: '一条街吃遍鱼糕、锅盔、牛肉炉子、凉虾，人均 50 吃到扶墙。记得空着肚子来。' },
    { nickname: '美食博主小圆', avatar: '🍜', rating: 4, likes: 36, days: 20,
      content: '网红摊多但本地老字号也都在，认准「非遗」标牌的摊位。下午四点后气氛最好。' },
    { nickname: '带娃逛吃团', avatar: '👨‍👩‍👧', rating: 4, likes: 21, days: 39,
      content: '现场有非遗技艺展示，孩子看鱼糕制作看得目不转睛。人多看管好随身物品。' }
  ],
  '荆州马拉松赛事': [
    { nickname: '跑者老白', avatar: '🏃', rating: 5, likes: 62, days: 8,
      content: '赛道穿越古城墙和滨江带，边跑边看千年古城，这体验全国独一份。补给站志愿者超热情。' },
    { nickname: '兔子配速员', avatar: '⏱️', rating: 4, likes: 38, days: 21,
      content: '赛道平坦适合PB，就是三月底天气看运气，去年跑了半程下雨也挺浪漫。' },
    { nickname: '陪跑家属', avatar: '📣', rating: 4, likes: 24, days: 45,
      content: '沿途加油点氛围好，本地市民自发助威很暖心。终点近铁人广场，接人方便。' },
    { nickname: '首马体验官', avatar: '🎽', rating: 5, likes: 15, days: 70,
      content: '人生首个半马献给荆州，城墙下冲线那一刻值得纪念。赛包领取秩序井然。' }
  ]
};
