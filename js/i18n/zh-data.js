// Puts the Chinese names and descriptions on the data tables: from here on, MOVES.tackle.name and the rest read
// as Chinese or English depending on LANG. Loads after the data, core.js and battle.js.
// The descriptions are this game's own (they describe its rules), so they are translated here with official terms.

// obj[key] returns zh in Chinese and its original value in English.
function localize(obj, key, zh) {
  const en = obj[key];
  if (zh === undefined || en === undefined) return;
  Object.defineProperty(obj, key, { get: () => (LANG === 'zh' ? zh : en), enumerable: true, configurable: true });
}

// id → [name, description]
const ZH_LOCATIONS = {
  route1: ['１号道路', '从真新镇延伸出来的青草小路。'],
  viridian: ['常青森林', '虫宝可梦嗡嗡作响的树林迷宫。'],
  mtmoon: ['月见山', '一座昏暗的洞窟。据说这里藏着化石和皮皮。'],
  cerulean: ['黄金桥', '位于华蓝市北边的２４号和２５号道路。'],
  rocktunnel: ['岩山隧道', '一片漆黑、满是强悍宝可梦的隧道。'],
  vermilion: ['枯叶港', '在枯叶市的码头抛下钓竿吧。'],
  celadon: ['玉虹市郊外', '环绕关都最大城市的７号和８号道路。'],
  tower: ['宝可梦塔', '紫苑镇里一座闹鬼的高塔。'],
  safari: ['狩猎地带', '稀有的宝可梦在浅红市的自然保护区里漫步。'],
  powerplant: ['无人发电厂', '电流噼啪作响的废弃发电厂。'],
  seafoam: ['双子岛', '海流之间的冰冷洞窟。'],
  cinnabar: ['宝可梦屋', '被烧毁的研究所。复活的化石宝可梦在走廊里徘徊。'],
  victory: ['冠军之路', '通往宝可梦联盟的最后考验。'],
  ceruleancave: ['华蓝洞窟', '只有冠军才能进入。这里栖息着各种强大的宝可梦。'],
  // Johto
  route29: ['２９号道路', '若叶镇西边一条宁静的乡间小路。'],
  darkcave: ['黑暗洞穴', '没有一丝光线的洞穴。每个角落都传来窸窣的声响。'],
  alph: ['阿露福遗迹', '古老的石室。墙上的文字看起来就像宝可梦。'],
  route32: ['３２号道路', '桔梗市南边沿着水边延伸的漫长道路。'],
  ilex: ['栎树林', '树木茂密，白天也很昏暗。林中有一座小小的祠堂。'],
  goldenrod: ['满金市郊外', '环绕城都最大城市的３４号和３５号道路。'],
  nationalpark: ['自然公园', '这里有花坛、喷泉，还有著名的捕虫大赛。'],
  burnedtower: ['烧焦塔', '缘朱市的一座塔，大火之后只剩下烧焦的梁柱。'],
  whirlislands: ['漩涡岛', '被漩涡环绕的四座岛屿，洞窟一直通往海底深处。'],
  lakeofrage: ['愤怒之湖', '卡吉镇北边的广阔湖泊，雷雨云时常聚集在这里。'],
  mtmortar: ['擂钵山', '山体内部中空，瀑布在其中轰鸣。'],
  icepath: ['冰雪小径', '通往烟墨市的冰冻洞窟。小心脚下。'],
  belltower: ['铃铛塔', '由古老木材建成的九层高塔，铃声清澈。据说彩虹色的宝可梦会降落在塔顶。'],
  route45: ['４５号道路', '陡峭的山路，挑战宝可梦联盟前的最后考验。'],
  mtsilver: ['白银山', '只有冠军才能攀登。城都最强的野生宝可梦栖息在这里。'],
  // Hoenn
  route102: ['１０２号道路', '古辰镇和橙华市之间的一条短路，路边有小小的池塘。'],
  petalburgwoods: ['橙华森林', '到处都是虫宝可梦的茂密森林。懒人獭在树梢上打盹。'],
  granitecave: ['石之洞窟', '武斗镇附近海边的昏暗洞窟，墙上留有古老的壁画。'],
  route116: ['１１６号道路', '从卡那兹市通往卡绿隧道的山路。'],
  route117: ['１１７号道路', '位于紫堇市和绿荫镇之间，有花圃和宝可梦培育屋。'],
  route110: ['１１０号道路', '自行车道大桥下的草丛和大海。'],
  jaggedpass: ['凹凸山道', '沿着烟囱山山坡而下的陡峭山路。火山的灰烬和热气不断升起。'],
  route111: ['１１１号道路沙漠', '沙暴在这里从不停歇。沙子下面埋藏着遗迹和化石。'],
  meteorfalls: ['流星瀑布', '很久以前有陨石坠落的瀑布洞窟。'],
  fortree: ['茵郁市郊外', '树上城市周围的１１９号和１２０号道路：高高的草丛、宽阔的河流和雨水。'],
  mtpyre: ['送神山', '宝可梦长眠的山。山顶的墓碑笼罩在雾中。'],
  lilycovesea: ['水静市海域', '水静市和绿岭市之间，１２４号水路的广阔海面。'],
  shoalcave: ['浅滩洞穴', '潮水在这个洞穴里涨涨落落。最深处的房间终年结冰。'],
  seafloor: ['海底洞窟', '海底深处的洞窟，据说有古代的宝可梦在这里沉睡。'],
  evergrande: ['冠军之路', '彩幽市的洞窟。只有最强的训练家才能到达尽头的宝可梦联盟。'],
  skypillar: ['天空之柱', '矗立在海上的古塔。塔顶高耸在云层之上。'],
  mirageisland: ['幻之岛', '很少有人见过的岛屿。它只在冠军面前现身。'],
  // Sinnoh
  lakeverity: ['心齐湖', '双叶镇附近的宁静湖泊。据说湖心的小岛上沉睡着感情的宝可梦。'],
  route204: ['２０４号道路', '祝庆市和花苑镇之间的小路，两旁有池塘和树丛。'],
  windworks: ['山谷发电厂', '风车在永不停歇的风中转动。到了星期五，飘飘球会飘到这里。'],
  eternaforest: ['百代森林', '时间仿佛静止的昏暗古老森林。树木之间有一块长满青苔的岩石。'],
  waywardcave: ['迷幻洞窟', '自行车道下方的昏暗洞窟，像迷宫一样，很容易迷路。'],
  route209: ['２０９号道路', '家缘市东边的道路，有小溪流过。路旁矗立着失落之塔。'],
  oldchateau: ['森之洋馆', '百代森林深处的无人洋馆。旧电视机里似乎住着什么。'],
  trophygarden: ['自豪的后院', '宝可梦大宅后面的庭园。主人为这里的稀有宝可梦感到非常自豪。'],
  greatmarsh: ['大湿地', '野原市的广阔湿地。小心脚下，不然会陷进泥里。'],
  lakevalor: ['立志湖', '帷幕市附近的深湖。据说湖心的小岛上沉睡着意志的宝可梦。'],
  ironisland: ['钢铁岛', '遍布旧矿道的岛屿，可以从水脉市乘船前往。'],
  fuegoironworks: ['多多罗钢铁厂', '河边的炽热钢铁厂。熔炉里的火从不熄灭。'],
  mtcoronet: ['天冠山', '将神奥一分为二的高山。积雪的山顶上矗立着古老的柱子。'],
  lakeacuity: ['睿智湖', '雪峰市附近深雪中的湖泊。据说湖心的小岛上沉睡着知识的宝可梦。'],
  route223: ['２２３号水路', '滨海市和宝可梦联盟之间的广阔海面。这里的海浪很高。'],
  sinnohvictoryroad: ['冠军之路', '神奥宝可梦联盟前的漫长洞窟，里面有水流、雾气和岩壁。'],
  turnbackcave: ['归途洞窟', '送行之泉旁的洞窟，据说通往另一个世界。里面的房间总在变化。'],
  starkmountain: ['严酷山', '遥远岛屿上的火山，也是神奥最严酷的地方。只有冠军才能攀登。'],
  // Unova
  route20: ['２０号道路', '算木镇和立涌市之间的绿色小路，路旁有小池塘。每个季节都会换上不同的颜色。'],
  dreamyard: ['梦的遗址', '三曜市附近的旧研究所废墟。映出梦境的烟雾在这里飘荡。'],
  wellspringcave: ['泉源洞穴', '七宝市附近的洞穴。清澈的水从深处的岩石间涌出。'],
  pinwheelforest: ['矢车森林', '树木茂密、终日昏暗的森林。格斗家们在森林边上修行。'],
  desertresort: ['荒野名胜区', '沙暴从不停歇的沙漠。达摩狒狒的石像静静地立在沙中。'],
  reliccastle: ['古代城', '建于２５００年前、被沙漠掩埋的城堡。沙子从一层流向下一层。'],
  route5: ['５号道路', '雷文市和帆巴吊桥之间的道路。艺术家和艺人们聚集在这里。'],
  lostlornforest: ['迷幻森林', '瀑布后面的寂静森林。旅人们说，曾在这里见过一辆并不存在的露营车。'],
  driftveil: ['帆巴市郊外', '帆巴市外的港口，有吊桥、市场和冷冻容器。'],
  chargestonecave: ['电气石洞穴', '布满带电石头的洞穴。有些石头发着蓝光飘在空中。'],
  celestialtower: ['天堂之塔', '宝可梦们安眠的高塔。人们敲响塔顶的钟来怀念它们。'],
  icirrusmoor: ['雪花湿地', '雪花市附近的湿地，有浅水和高高的芦苇。冬天会结冰。'],
  twistmountain: ['罗斯山', '有一座盘旋而下的露天矿场的山。机器和矿工们在里面工作。'],
  dragonspiral: ['龙螺旋之塔', '合众最古老的塔，矗立在护城河中。据说传说中的龙在塔顶等待着英雄。'],
  route11: ['１１号道路', '双龙市和村子桥之间的道路，有一条河和一道小瀑布。'],
  unovavictoryroad: ['冠军之路', '通往合众宝可梦联盟的最后一段路，要经过悬崖、洞窟和城堡的遗迹。'],
  giantchasm: ['巨人洞窟', '笼目镇附近由陨石撞出的巨坑。中心的寒气从不消散。'],
  naturepreserve: ['自然保护区', '远离所有城市、未经开发的森林，只能乘飞机前往。只有冠军才能在这里降落。'],
};

// The texts of each region (regions.js).
const ZH_REGIONS = {
  kanto: {
    name: '关都', professor: '大木博士', offer: '大木博士拿出了三个精灵球……',
    championIntro: '你的劲敌青绿就是冠军！“我一直在等你。来一决胜负吧！”',
    afterwards: '大木博士送给你一个<b>大师球</b>。<b>华蓝洞窟</b>现在已经开放，精英训练家们正在传说的宝可梦藏身的地方等着你。',
  },
  johto: {
    name: '城都', professor: '空木博士', offer: '空木博士拿出了三个精灵球……',
    championIntro: '阿渡就是冠军！“我就知道你能走到这里。让我们以训练家的身份全力一战吧！”',
    afterwards: '空木博士送给你一个<b>大师球</b>。<b>白银山</b>现在已经开放，精英训练家们正在传说的宝可梦藏身的地方等着你。',
  },
  hoenn: {
    name: '丰缘', professor: '小田卷博士', offer: '小田卷博士拿出了三个精灵球……',
    championIntro: '米可利就是冠军！“让我看看你和宝可梦们的力量吧。来一场优雅的对战！”',
    afterwards: '小田卷博士送给你一个<b>大师球</b>。<b>幻之岛</b>现在已经开放，精英训练家们正在传说的宝可梦藏身的地方等着你。',
  },
  sinnoh: {
    name: '神奥', professor: '山梨博士', offer: '山梨博士打开了公文包。里面有三个精灵球……',
    championIntro: '竹兰就是冠军！“我一直在等像你这样的训练家。让我看看你和宝可梦之间的羁绊吧！”',
    afterwards: '山梨博士送给你一个<b>大师球</b>。<b>严酷山</b>现在已经开放，精英训练家们正在传说的宝可梦藏身的地方等着你。',
  },
  unova: {
    name: '合众', professor: '红豆杉博士', offer: '红豆杉博士送来了一个礼物盒。里面有三个精灵球……',
    championIntro: '艾莉丝就是冠军！“我要和最喜欢的宝可梦们一起赢你！准备好，我们来了！”',
    afterwards: '红豆杉博士送给你一个<b>大师球</b>。<b>自然保护区</b>现在已经开放，精英训练家们正在传说的宝可梦藏身的地方等着你。',
  },
};

const ZH_ITEM_DESC = {
  pokeball: '用来捕捉野生宝可梦的基本款球。', greatball: '比精灵球更容易捕捉宝可梦的球。', ultraball: '性能非常高的球。', masterball: '必定能捕捉到野生宝可梦。',
  potion: '回复20点HP。', superpotion: '回复60点HP。', hyperpotion: '回复200点HP。', fullheal: '治愈所有异常状态。', revive: '让濒死的宝可梦复活，并回复一半HP。',
  firestone: '能让某些宝可梦进化。', waterstone: '能让某些宝可梦进化。', thunderstone: '能让某些宝可梦进化。', leafstone: '能让某些宝可梦进化。', moonstone: '能让某些宝可梦进化。',
  sunstone: '能让某些宝可梦进化。', kingsrock: '能让某些宝可梦进化。', metalcoat: '能让某些宝可梦进化。', dragonscale: '能让某些宝可梦进化。', upgrade: '能让某些宝可梦进化。', prismscale: '能让某些宝可梦进化。', deepseatooth: '能让某些宝可梦进化。', deepseascale: '能让某些宝可梦进化。', shinystone: '能让某些宝可梦进化。', duskstone: '能让某些宝可梦进化。', dawnstone: '能让某些宝可梦进化。', icestone: '能让某些宝可梦进化。', protector: '能让某些宝可梦进化。', electirizer: '能让某些宝可梦进化。', magmarizer: '能让某些宝可梦进化。', dubiousdisc: '能让某些宝可梦进化。', reapercloth: '能让某些宝可梦进化。', razorclaw: '能让某些宝可梦进化。', razorfang: '能让某些宝可梦进化。',
  megabracelet: '让携带对应超级石的宝可梦在对战中超级进化。', zring: '让携带Ｚ纯晶的宝可梦使出Ｚ招式。', dynamaxband: '让宝可梦极巨化，持续3回合。',
  meteorite: '陨石的碎片。可以让代欧奇希斯在四种形态之间变化。',
  rotomcatalog: '洛托姆喜欢的电器的目录。可以让洛托姆进入五种电器之一。', gracidea: '表达感谢的花。可以让谢米在陆上形态和天空形态之间变化。',
  revealglass: '能映出真相的镜子。可以让龙卷云、雷电云和土地云在化身形态和灵兽形态之间变化。', dnasplicers: '可以让酋雷姆与同行的莱希拉姆或捷克罗姆合体，也能让它们分离。',
  teraorb: '让宝可梦太晶化，变成自己的太晶属性。', maxsoup: '让拥有超极巨化样子的宝可梦从此可以超极巨化。', terashard: '将宝可梦的太晶属性改变成你选择的属性。',
  shinycharm: '完成一个地区的图鉴后得到的护符。遇到异色野生宝可梦的几率会变成3倍。',
  expshare: '开启后，未参加对战的宝可梦也能获得全部经验值，而不是一半。', luckyegg: '携带后，该宝可梦获得的经验值变成1.5倍。',
  nugget: '纯金做成的金珠。可以在包包里以₽5,000卖掉。', bignugget: '纯金做成的大金珠。可以在包包里以₽20,000卖掉。',
  parkball: '只能在捕虫大赛中使用的球。捉获率与超级球相同。', everstone: '让宝可梦携带后，该宝可梦将不会进化。', lavacookie: '釜炎镇的著名特产。能治愈所有异常状态和混乱。',
  heartscale: '闪耀着七彩光芒的漂亮心形鳞片。可以从包包里以₽500的价格卖掉。', rarebone: '对研究化石的人来说非常珍贵的骨头。可以从包包里以₽5,000的价格卖掉。', starpiece: '像星星一样闪耀的红色宝石碎片。可以从包包里以₽6,000的价格卖掉。',
  skullfossil: '很久以前的宝可梦的化石。使用后可以让头盖龙复活。', armorfossil: '很久以前的宝可梦的化石。使用后可以让盾甲龙复活。',
  leftovers: '携带后，每回合结束时回复最大HP的1/16。', lifeorb: '携带后，攻击招式的威力变成1.3倍，但每次攻击都会损失最大HP的1/10。',
  focussash: 'HP全满时携带，受到会陷入濒死的攻击时，能以1点HP撑过去。用过1次就会消失。',
  choiceband: '携带后，攻击变成1.5倍，但在替换下场前只能使用最先使出的招式。', choicespecs: '携带后，特攻变成1.5倍，但在替换下场前只能使用最先使出的招式。',
  choicescarf: '携带后，速度变成1.5倍，但在替换下场前只能使用最先使出的招式。', assaultvest: '携带后，特防变成1.5倍，但无法选择变化招式。',
  expertbelt: '携带后，效果绝佳的攻击招式威力变成1.2倍。', rockyhelmet: '携带后，用接触类招式攻击自己的宝可梦会损失最大HP的1/6。',
  eviolite: '还能进化的宝可梦携带后，防御和特防变成1.5倍。',
  oranberry: '携带者的HP降到一半时，回复10点HP。', sitrusberry: '携带者的HP降到一半时，回复最大HP的1/4。',
  cheriberry: '治愈麻痹。', chestoberry: '让携带者从睡眠中醒来。', pechaberry: '治愈中毒。', rawstberry: '治愈灼伤。', aspearberry: '治愈冰冻。', persimberry: '治愈混乱。', lumberry: '治愈任何异常状态或混乱。',
  liechiberry: '携带者的HP降到1/4时，提高攻击。', ganlonberry: '携带者的HP降到1/4时，提高防御。', salacberry: '携带者的HP降到1/4时，提高速度。',
  petayaberry: '携带者的HP降到1/4时，提高特攻。', apicotberry: '携带者的HP降到1/4时，提高特防。',
  abilitycapsule: '在宝可梦的两种普通特性之间切换。', abilitypatch: '让宝可梦拥有隐藏特性。',
};

const ZH_ABILITY_DESC = {
  adaptability: '属性一致加成从1.5倍变成2倍。', aerilate: '一般属性的招式变成飞行属性，威力提高20%。', aftermath: '被接触类招式打倒时，对手失去最大HP的1/4。',
  analytic: '最后行动时，招式威力提高30%。', angerpoint: '被击中要害后，攻击提高到最大。', anticipation: '出场时，如果对手拥有效果绝佳的招式，就会发抖。',
  arenatrap: '地面上的对手无法替换或逃走。对战外：探索时较难发现道具。', battlearmor: '不会被击中要害。', bigpecks: '不会被对手降低防御。',
  blaze: 'HP在1/3以下时，火属性招式威力提高50%。', chlorophyll: '大晴天时，速度变成2倍。', clearbody: '不会被对手降低能力。', cloudnine: '在场时，天气的影响会消失。',
  competitive: '被对手降低能力时，特攻大幅提高。', compoundeyes: '招式的命中率提高30%。', cursedbody: '受到攻击时，有时会封住该招式（30%）。', cutecharm: '被接触时，有时会让异性对手着迷（30%）。',
  damp: '谁都无法使用大爆炸、玉石俱碎和薄雾炸裂，对手的诱爆也无法发动。', defiant: '被对手降低能力时，攻击大幅提高。', download: '出场时，针对对手较低的防御或特防，提高自己的攻击或特攻。', drought: '出场时，使天气在5回合内变为大晴天。',
  dryskin: '水属性招式和下雨会回复HP，但大晴天和火属性招式造成的伤害会增加。', earlybird: '睡眠状态能以2倍的速度醒来。', effectspore: '被接触时，有时会让对手中毒、麻痹或睡眠（30%）。', electricsurge: '出场时，在5回合内布下电气场地。',
  filter: '受到的效果绝佳的伤害减少25%。', flamebody: '被接触时，有时会让对手灼伤（30%）。', flashfire: '受到火属性招式攻击时不会受伤，反而会强化自己。对战外：火属性宝可梦更容易出现。',
  forewarn: '出场时，读取对手最强的招式。', friendguard: '保护同伴。在单打对战中没有效果。', frisk: '出场时，察觉对手携带的道具。', gluttony: 'HP降到1/2时就会食用原本在1/4时才食用的树果。',
  guts: '处于异常状态时，攻击提高50%，灼伤也不会降低攻击。', harvest: '每回合结束时，有时会重新长出已食用的树果（大晴天时必定）。', healer: '治愈同伴的异常状态。在单打对战中没有效果。', hugepower: '攻击变成2倍。',
  hustle: '攻击提高50%，但物理招式的命中率降低。对战外：较强的野生宝可梦更容易出现。', hydration: '下雨时，每回合结束时治愈异常状态。', hypercutter: '不会被对手降低攻击。', icebody: '下冰雹时回复HP，且不会受到冰雹的伤害。',
  illuminate: '命中率不会降低。对战外：探索时较难发现道具。', immunity: '不会中毒。', imposter: '出场时变身成对手。', infiltrator: '招式可以穿过替身、反射壁、光墙、极光幕、神秘守护和白雾。',
  innardsout: '被招式打倒时，给予对手等同于自己剩余HP的伤害。', innerfocus: '不会畏缩，也不受威吓影响。', insomnia: '不会睡着。', intimidate: '出场时降低对手的攻击。对战外：弱小的野生宝可梦较难出现。',
  ironfist: '拳类招式的威力提高20%。', justified: '受到恶属性招式攻击时，攻击提高。', keeneye: '命中率不会降低。对战外：弱小的野生宝可梦较难出现。', leafguard: '大晴天时，不会陷入异常状态。',
  levitate: '飘浮在空中，不会受到地面属性招式的攻击。', lightningrod: '受到电属性招式攻击时不会受伤，反而提高特攻。', limber: '不会麻痹。', liquidooze: '吸取它HP的对手反而会受到伤害。', magicbounce: '将变化招式反弹给使用者。',
  magicguard: '只会受到攻击造成的伤害。', magnetpull: '钢属性的对手无法替换或逃走。对战外：钢属性宝可梦更容易出现。', marvelscale: '处于异常状态时，防御提高50%。', megalauncher: '波动和波导类招式的威力提高50%。',
  moldbreaker: '使出招式时，无视对手的防御类特性。', moxie: '打倒宝可梦后，攻击提高。', multiscale: 'HP全满时，受到的伤害减半。', naturalcure: '替换下场时，异常状态会治愈。', neutralizinggas: '在场时，对手的特性会失效。',
  noguard: '双方使出的招式必定命中。', oblivious: '不会着迷，也不受威吓影响。', overcoat: '不会受到天气的伤害，也不受粉末类招式影响。', overgrow: 'HP在1/3以下时，草属性招式威力提高50%。', owntempo: '不会混乱，也不受威吓影响。',
  parentalbond: '攻击2次，第2次造成1/4的伤害。', pickup: '对战外：没有携带道具时，对战后有时会捡来道具。', poisonpoint: '被接触时，有时会让对手中毒（30%）。', poisontouch: '接触类招式有时会让目标中毒（30%）。',
  pressure: '对手的招式会消耗2点PP。对战外：较强的野生宝可梦更容易出现。', quickfeet: '处于异常状态时，速度提高50%，麻痹也不会降低速度。', raindish: '下雨时回复HP。', rattled: '受到虫、幽灵或恶属性招式攻击，或受到威吓时，速度提高。',
  reckless: '会受到反作用力伤害的招式威力提高20%。', regenerator: '替换下场时，回复最大HP的1/3。', rivalry: '对同性造成的伤害增加，对异性造成的伤害减少。', rockhead: '不会受到反作用力伤害。', runaway: '必定能从野生宝可梦面前逃走。',
  sandforce: '沙暴时，岩石、地面和钢属性招式威力提高30%。不受沙暴伤害。', sandrush: '沙暴时，速度变成2倍。不受沙暴伤害。', sandveil: '沙暴时，较难被击中。不受沙暴伤害。', scrappy: '一般和格斗属性招式能击中幽灵属性，也不受威吓影响。',
  serenegrace: '招式追加效果的发动几率变成2倍。', shadowtag: '对手无法替换或逃走。', shedskin: '每回合结束时，有时会治愈自己的异常状态（1/3）。', sheerforce: '有追加效果的招式威力提高30%，但追加效果会消失。', shellarmor: '不会被击中要害。',
  shielddust: '不受对手招式的追加效果影响。', skilllink: '连续攻击招式必定击中5次。', sniper: '击中要害时的伤害更高。', snowcloak: '下冰雹时，较难被击中。不受冰雹伤害。', solarpower: '大晴天时，特攻提高50%，但每回合会损失HP。',
  soundproof: '不受声音类招式影响。', static: '被接触时，有时会让对手麻痹（30%）。对战外：电属性宝可梦更容易出现。', steadfast: '每次畏缩时，速度提高。', stench: '攻击时有时会让目标畏缩（10%）。对战外：探索时更容易发现道具。',
  stickyhold: '携带的道具不会被夺走。', sturdy: 'HP全满时，能挺住足以一击打倒自己的攻击。', swarm: 'HP在1/3以下时，虫属性招式威力提高50%。', swiftswim: '下雨时，速度变成2倍。', synchronize: '将灼伤、中毒或麻痹传给造成该状态的对手。',
  tangledfeet: '混乱时，较难被击中。', technician: '威力60以下的招式威力提高50%。', thickfat: '受到火和冰属性招式的伤害减半。', tintedlens: '“效果不好”的招式造成的伤害变成2倍。', torrent: 'HP在1/3以下时，水属性招式威力提高50%。',
  toughclaws: '接触类招式的威力提高30%。', trace: '出场时，复制对手的特性。', unaware: '无视对手的能力变化。', unburden: '失去携带的道具后，速度变成2倍。', unnerve: '对手无法食用树果。', vitalspirit: '不会睡着。对战外：较强的野生宝可梦更容易出现。',
  voltabsorb: '受到电属性招式攻击时不会受伤，反而回复HP。', waterabsorb: '受到水属性招式攻击时不会受伤，反而回复HP。', waterveil: '不会灼伤。', weakarmor: '受到物理招式攻击时，防御降低，速度大幅提高。', wonderskin: '较难被变化招式击中。',
  // Johto
  superluck: '招式更容易击中要害。',
  plus: '与拥有正电或负电特性的同伴配合。在单打对战中没有效果。',
  sapsipper: '受到草属性招式攻击时不会受到伤害，反而会提高攻击。',
  drizzle: '出场时降雨，持续5回合。',
  speedboost: '每回合结束时提高速度。',
  prankster: '变化招式会先制使出（优先度+1），但对恶属性无效。',
  telepathy: '能避开同伴的攻击。在单打对战中没有效果。',
  lightmetal: '体重减半。',
  contrary: '能力变化会逆转：提高变成降低，降低变成提高。',
  pickpocket: '没有携带道具时，会偷走接触自己的对手的道具。',
  honeygather: '对战外：没有携带道具时，对战后有时会采集甜甜蜜并卖掉。等级越高越容易采到。',
  magmaarmor: '不会陷入冰冻状态。',
  moody: '每回合结束时，一项能力会大幅提高，另一项能力会降低。',
  suctioncups: '不会被吼叫等招式强制替换下场。',
  sandstream: '出场时扬起沙暴，持续5回合。',
  megasol: '无论天气如何，自己的招式都会像在大晴天下一样发挥效果。',
  dragonize: '一般属性的招式变成龙属性，威力提高20%。',
  stalwart: '招式可以穿过替身，也不会被引向其他目标。',
  // Hoenn
  windrider: '不会受到风的招式的伤害，反而会提高攻击。我方刮起顺风时，攻击也会提高。',
  pixilate: '一般属性的招式变成妖精属性，威力提高20%。',
  poisonheal: '处于中毒状态时，HP不会减少，反而每回合回复最大HP的1/8。',
  truant: '使出招式后，下一回合会休息。',
  wonderguard: '只会受到效果绝佳的攻击的伤害。异常状态、天气等造成的伤害仍然有效。',
  normalize: '所有招式都变成一般属性，威力提高20%。',
  stall: '使出招式的顺序必定变为最后，在戏法空间中也一样。',
  heavymetal: '体重变为2倍。',
  purepower: '攻击变为2倍。',
  minus: '与拥有正电或负电特性的同伴配合。在单打对战中没有效果。',
  roughskin: '接触到自己的对手会损失最大HP的1/8。',
  strongjaw: '啃咬类招式的威力提高50%。',
  simple: '能力变化的幅度变为2倍。',
  solidrock: '受到效果绝佳的攻击时，伤害减少25%。',
  whitesmoke: '能力不会被对手降低。',
  toxicboost: '处于中毒状态时，物理招式的威力提高50%。',
  stormdrain: '将水属性招式引到自己身上。不会受到伤害，反而会提高特攻。',
  forecast: '飘浮泡泡的样子和属性会随天气改变。',
  colorchange: '属性会变成击中自己的招式的属性。',
  protean: '每次出场后第一次使出招式时，会变成与该招式相同的属性。',
  sharpness: '切割类招式的威力提高50%。',
  refrigerate: '一般属性的招式变成冰属性，威力提高20%。',
  primordialsea: '在场时会降下大雨，火属性的攻击无法使出。',
  desolateland: '在场时阳光会变得极其强烈，水属性的攻击无法使出。',
  airlock: '在场时，天气的影响会全部消失。',
  deltastream: '在场时会刮起强风，使飞行属性的弱点消失。',
  // Sinnoh
  flowergift: '大晴天时，樱花儿会绽放，自己和同伴的攻击与特防提高50%。',
  flareboost: '处于灼伤状态时，特殊招式的威力提高50%。',
  klutz: '携带的道具没有效果。超级石和Ｚ纯晶仍然有效。',
  heatproof: '火属性招式和灼伤造成的伤害减半。',
  snowwarning: '出场时会下雪。',
  motordrive: '受到电属性招式时不会受伤，反而会提高速度。',
  slowstart: '出场后的5回合内，攻击和速度减半。',
  baddreams: '对手睡眠时，每回合会损失最大HP的1/8。',
  watercompaction: '受到水属性招式攻击时，防御会大幅提高。', auraguard: '受到的接触类招式伤害减半。',
  multitype: '属性会随携带的石板改变。',
  // Unova
  defeatist: 'HP剩一半或更少时，攻击和特攻减半。',
  illusion: '出场时会变成队伍中最后一只健康的宝可梦的样子，直到受到攻击。',
  ironbarbs: '接触到自己的对手会损失最大HP的1/8。',
  mummy: '接触到自己的宝可梦，特性也会变成木乃伊。',
  slushrush: '冰雹或下雪时速度翻倍，并且不会受到冰雹的伤害。',
  teravolt: '使出招式时，无视对手的防御类特性。',
  turboblaze: '使出招式时，无视对手的防御类特性。',
  victorystar: '自己和同伴的招式命中率提高10%。',
  piercingdrill: '接触类招式能穿过守住等招式，造成原来1/4的伤害。', eelevate: '不会被地面属性招式击中。每打倒一只宝可梦，最高的能力就会提高。', unseenfist: '接触类招式能穿过守住等招式，造成原来1/4的伤害。',
  zenmode: '回合结束时，如果HP剩一半或更少，就会改变样子。HP多于一半时会恢复。',
};

const ZH_WEATHER = {
  sun: { name: '大晴天', start: '阳光变得强烈了！', end: '阳光恢复了原样。' },
  rain: { name: '下雨', start: '开始下雨了！', end: '雨停了。' },
  sand: { name: '沙暴', start: '开始刮沙暴了！', end: '沙暴停止了。', tick: '沙暴吹得正猛烈。' },
  hail: { name: '冰雹', start: '开始下冰雹了！', end: '冰雹停了。', tick: '冰雹下个不停。' },
  snow: { name: '下雪', start: '开始下雪了！', end: '雪停了。' },
  desolateland: { name: '大日照', start: '阳光变得极其强烈了！', end: '极其强烈的阳光恢复了原样。', stays: '极其强烈的阳光完全没有减弱！', stops: '水属性的攻击在极其强烈的阳光下蒸发了！' },
  primordialsea: { name: '大雨', start: '开始下起了大雨！', end: '大雨停了。', stays: '大雨势头不减！', stops: '火属性的攻击在大雨中熄灭了！' },
  deltastream: { name: '乱流', start: '神秘的乱流保护着飞行属性的宝可梦！', end: '神秘的乱流停止了。', stays: '神秘的乱流势头不减！' },
};
const ZH_TERRAIN = {
  electric: { name: '电气场地', start: '脚下电流飞闪！', end: '脚下的电流消失了。' },
  grassy: { name: '青草场地', start: '脚下青草如茵！', end: '脚下的青草消失了。' },
  psychic: { name: '精神场地', start: '脚下传来了奇妙的感觉！', end: '脚下的奇妙感觉消失了！' },
  misty: { name: '薄雾场地', start: '脚下雾气缭绕！', end: '脚下的雾气消失了。' },
};

(() => {
  const N = ZH_NAMES;
  const zhType = (t) => N.types[t], zhMon = (id) => N.pokemon[id - 1];
  POKEMON.slice(1).forEach((p) => localize(p, 'name', zhMon(p.id)));
  for (const [id, m] of Object.entries(MOVES)) { localize(m, 'name', N.moves[id]); localize(m, 'desc', ZH_MOVE_DESC[id]); localize(m, 'full', ZH_MOVE_FULL[id]); }
  for (const [id, a] of Object.entries(ABILITIES)) { localize(a, 'name', N.abilities[id]); localize(a, 'desc', ZH_ABILITY_DESC[id]); }
  for (const [id, m] of Object.entries(MEGA_FORMS)) localize(m, 'name', N.mega[id]);
  for (const t of TYPES) { localize(Z_MOVE_NAMES, t, N.zMoves[t]); localize(MAX_MOVES[t], 'name', N.maxMoves[t]); }
  for (const [id, g] of Object.entries(GMAX_FORMS)) localize(g.move, 'name', N.gmaxMoves[id]);
  for (const [id, z] of Object.entries(Z_EXCLUSIVE)) localize(z.move, 'name', N.zMoves[id]);
  for (const k of Object.keys(STAT_NAMES)) localize(STAT_NAMES, k, N.stats[k]);
  for (const [id, n] of Object.entries(NATURES)) localize(n, 'name', N.natures[id]);
  for (const [table, zh] of [[WEATHER, ZH_WEATHER], [TERRAIN, ZH_TERRAIN]]) {
    for (const [id, texts] of Object.entries(zh)) for (const [k, text] of Object.entries(texts)) localize(table[id], k, text);
  }
  for (const l of LOCATIONS) { localize(l, 'name', ZH_LOCATIONS[l.id][0]); localize(l, 'desc', ZH_LOCATIONS[l.id][1]); }
  for (const t of Object.values(TENT.tents)) localize(t, 'town', N.cities[t.town]);
  for (const [id, r] of Object.entries(REGIONS)) {
    for (const [k, text] of Object.entries(ZH_REGIONS[id] || {})) localize(r, k, text);
    for (const g of r.gyms) { localize(g, 'city', N.cities[g.city]); localize(g, 'badge', N.badges[g.badge]); }
  }

  // Items. Mega Stones, Z-Crystals, resist berries and TMs have descriptions built from other names, as in world.js.
  const zhItemDesc = (id, it) => {
    if (it.kind === 'mega') { const m = MEGA_FORMS[id]; return m.primal ? `让${zhMon(m.species)}携带后，一出场就会变成${N.mega[id]}。` : `让${zhMon(m.species)}携带后，可以超级进化成${N.mega[id]}。`; }
    if (it.zexclusive) { const z = Z_EXCLUSIVE[id]; return `让${zhMon(z.species)}携带后，可以将${N.moves[z.from]}升级成${N.zMoves[id]}。`; }
    if (it.kind === 'zcrystal') return `让宝可梦携带后，可以将${zhType(it.ztype)}属性招式升级成${N.zMoves[it.ztype]}。`;
    if (it.plate) return `让宝可梦携带后，${zhType(it.plate)}属性招式的威力变成1.2倍。还能让阿尔宙斯变成${zhType(it.plate)}属性。`;
    if (it.drive) return `让盖诺赛克特携带后，高科技光炮会变成${zhType(it.drive)}属性。`;
    if (it.boostFor) return `让${zhMon(it.boostFor)}携带后，会变成起源形态，${it.boost.map(zhType).join('属性和')}属性招式的威力变成1.2倍。`;
    if (it.resist) return it.resist === 'Normal' ? '受到一般属性招式攻击时，伤害减半一次。' : `受到效果绝佳的${zhType(it.resist)}属性招式攻击时，伤害减半一次。`;
    if (it.kind === 'tm') {
      const mv = MOVES[it.move], cat = ZH_TEXT[CAT_NAME[mv.cat]];
      const acc = mv.acc ? `命中率${mv.acc}%` : '必定命中';
      const stats = mv.cat === 'X' ? '' : mv.fixed ? `造成等同于使用者等级的伤害，${acc}。` : `威力${mv.pow || '不定'}，${acc}。`;
      return `学会${zhType(mv.type)}属性的${cat}招式${N.moves[it.move]}。${stats}`;
    }
    if (it.kind === 'vitamin') return `增加${evStep(it)}点${N.stats[it.stat]}的基础点数。`;
    if (it.kind === 'evberry') return `减少${VITAMIN_EVS}点${N.stats[it.stat]}的基础点数。`;
    if (it.power) return `携带后，每打倒一只宝可梦，${N.stats[it.power]}的基础点数增加${POWER_EVS}点，但携带者的速度减半。`;
    if (it.kind === 'mint') { const n = NATURES[it.nature]; return n.up ? `无论性格如何，都让宝可梦的${N.stats[n.up]}更容易成长，${N.stats[n.down]}更不容易成长。` : '无论性格如何，都让宝可梦的所有能力平均成长。'; }
    if (it.kind === 'bottlecap') return `让宝可梦的${it.all ? '全部六项' : '一项'}个体值视为31。需要达到Lv ${CAP_LEVEL}。`;
    if (it.kind === 'typeshard') return `集齐${DEN.cost}个，就能把一只宝可梦的太晶属性变成${N.types[it.tera]}。可以在太晶巢穴获得。`;
    return ZH_ITEM_DESC[id];
  };
  for (const [id, it] of Object.entries(ITEMS)) {
    localize(it, 'desc', zhItemDesc(id, it));
    localize(it, 'name', it.kind === 'tm' ? `招式学习器${id.slice(2)} ${N.moves[it.move]}` : it.kind === 'mint' ? N.natures[it.nature] + '薄荷' : it.kind === 'typeshard' ? N.types[it.tera] + '太晶碎块' : N.items[id]);
  }
  for (const [id, it] of Object.entries(TRAINER_HEALS)) localize(it, 'name', N.items[id]);
})();
