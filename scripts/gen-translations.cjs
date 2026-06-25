const fs = require('fs');
const path = require('path');

// Collect all unique words
const words = new Set();
for (let i = 1; i <= 5; i++) {
  const file = path.join(__dirname, '..', 'src', 'data', 'words', `difficulty-${i}.json`);
  const list = JSON.parse(fs.readFileSync(file, 'utf-8'));
  list.forEach(w => words.add(w));
}

const t = {
cat:'猫',dog:'狗',run:'跑',fire:'火',cold:'冷',hot:'热',ice:'冰',sun:'太阳',moon:'月亮',star:'星星',
tree:'树',rain:'雨',wind:'风',bird:'鸟',fish:'鱼',wolf:'狼',bear:'熊',lion:'狮子',frog:'青蛙',duck:'鸭子',
swim:'游泳',jump:'跳',walk:'走',fast:'快',slow:'慢',big:'大',red:'红色',blue:'蓝色',dark:'黑暗',gold:'金色',
ring:'戒指',sword:'剑',bow:'弓',arrow:'箭',rock:'岩石',hill:'山丘',lake:'湖',snow:'雪',sand:'沙',wood:'木',
iron:'铁',steel:'钢',gate:'大门',wall:'墙',door:'门',key:'钥匙',lock:'锁',path:'小路',road:'路',home:'家',
book:'书',page:'页',word:'词',song:'歌',bell:'铃',drum:'鼓',horn:'号角',flag:'旗帜',ship:'船',boat:'小船',
hand:'手',foot:'脚',head:'头',mind:'心',soul:'灵魂',life:'生命',love:'爱',hope:'希望',fear:'恐惧',rage:'愤怒',
wise:'智慧',bold:'勇敢',calm:'冷静',free:'自由',pure:'纯净',deep:'深',tall:'高',wild:'狂野',soft:'柔软',
claw:'爪',fang:'牙',wing:'翅膀',tail:'尾巴',hide:'皮',bone:'骨',skin:'皮肤',eye:'眼',ear:'耳',
grin:'笑',howl:'嚎叫',roar:'咆哮',hiss:'嘶嘶',grow:'生长',bite:'咬',kick:'踢',dash:'冲刺',leap:'跳跃',spin:'旋转',
swift:'迅捷',blaze:'火焰',stone:'石头',crown:'王冠',flame:'烈焰',storm:'风暴',frost:'冰霜',thief:'盗贼',knight:'骑士',dragon:'龙',
magic:'魔法',spell:'咒语',curse:'诅咒',bless:'祝福',charm:'魅力',ghost:'鬼魂',demon:'恶魔',angel:'天使',giant:'巨人',dwarf:'矮人',
blade:'刀',spear:'矛',staff:'法杖',armor:'盔甲',cloak:'斗篷',boots:'靴子',glove:'手套',chain:'锁链',plate:'板甲',scale:'鳞片',
ocean:'海洋',river:'河流',cloud:'云',earth:'大地',light:'光',night:'夜',dawn:'黎明',dusk:'黄昏',realm:'领域',
brave:'英勇',mighty:'强大',cunning:'狡猾',fierce:'凶猛',gentle:'温柔',noble:'贵族',cruel:'残忍',kindle:'点燃',bright:'明亮',
slash:'斩',crush:'粉碎',smash:'猛击',block:'格挡',dodge:'闪避',parry:'招架',thrust:'刺',charge:'冲锋',retreat:'撤退',defend:'防御',
raven:'乌鸦',eagle:'鹰',viper:'毒蛇',hydra:'九头蛇',phoenix:'凤凰',griffin:'狮鹫',wyvern:'飞龙',basilisk:'蛇怪',gorgon:'蛇妖',troll:'巨魔',
saber:'军刀',lance:'长矛',mace:'锤',flail:'链枷',knife:'刀',arrow:'箭',cross:'十字',shield:'盾',helmet:'头盔',greave:'护腿',
never:'从不',again:'再次',alone:'独自',above:'上方',below:'下方',under:'之下',behind:'之后',beyond:'超越',around:'周围',within:'之内',
ace:'王牌',dot:'点',spy:'间谍',cop:'警察',rob:'抢劫',win:'赢',lose:'输',tie:'平局',bet:'赌',bid:'出价',
fog:'雾',ash:'灰',pit:'坑',den:'巢穴',cave:'洞穴',peak:'顶峰',vale:'山谷',ford:'渡口',isle:'岛',bay:'海湾',
gems:'宝石',ores:'矿石',herb:'草药',root:'根',vine:'藤',seed:'种子',leaf:'叶',moss:'苔',fern:'蕨',bush:'灌木',
hawk:'鹰',crow:'乌鸦',dove:'鸽子',wren:'鹪鹩',lark:'云雀',goat:'山羊',boar:'野猪',deer:'鹿',hare:'野兔',fox:'狐狸',
anti:'反',arch:'拱门',bolt:'螺栓',card:'卡',chip:'芯片',cube:'方块',dart:'飞镖',disk:'圆盘',echo:'回声',flux:'流动',
gear:'齿轮',grid:'网格',hack:'黑客',jade:'玉',knot:'结',lens:'透镜',loop:'循环',maze:'迷宫',node:'节点',omen:'预兆',
onyx:'玛瑙',opal:'猫眼石',pact:'契约',peak:'巅峰',pier:'码头',plot:'阴谋',prism:'棱镜',quake:'地震',quest:'任务',rift:'裂缝',
rune:'符文',sage:'智者',seal:'封印',shard:'碎片',silk:'丝绸',slot:'槽',span:'跨度',spar:'桅杆',tome:'卷轴',unit:'单位',
void:'虚空',volt:'伏特',ward:'病房',warp:'扭曲',zone:'区域',apex:'顶点',brim:'边缘',chop:'砍',dusk:'黄昏',flux:'流',
hunt:'狩猎',track:'追踪',chase:'追逐',catch:'抓住',evade:'躲避',escape:'逃脱',pursue:'追击',ambush:'伏击',strike:'打击',vanish:'消失',
anvil:'铁砧',forge:'锻造',altar:'祭坛',tower:'塔',castle:'城堡',dungeon:'地牢',tavern:'酒馆',market:'市场',shrine:'神殿',portal:'传送门',
crisp:'脆',frost:'霜',spire:'尖塔',glade:'空地',grove:'小树林',thorn:'刺',bloom:'开花',petal:'花瓣',coral:'珊瑚',pearl:'珍珠',
amber:'琥珀',jade:'翡翠',onyx:'黑玛瑙',ruby:'红宝石',topaz:'黄玉',beryl:'绿柱石',agate:'玛瑙',lapis:'青金石',jasper:'碧玉',quartz:'石英',
haste:'急速',vigor:'活力',focus:'专注',guard:'守卫',valor:'勇气',mercy:'仁慈',wrath:'愤怒',pride:'骄傲',greed:'贪婪',sloth:'懒惰',
alpha:'阿尔法',bravo:'棒',delta:'三角洲',gamma:'伽马',omega:'欧米伽',sigma:'西格玛',theta:'西塔',kappa:'卡帕',lambda:'兰布达',nexus:'枢纽',
array:'数组',batch:'批',cache:'缓存',debug:'调试',event:'事件',fetch:'获取',graph:'图',hash:'哈希',index:'索引',joker:'小丑',
laser:'激光',macro:'宏',patch:'补丁',query:'查询',relay:'中继',scope:'范围',token:'令牌',unset:'取消',viral:'病毒',watch:'监视',
adapt:'适应',build:'构建',craft:'制作',deploy:'部署',embed:'嵌入',flip:'翻转',grasp:'抓住',hoist:'升起',ignite:'点燃',judge:'判断',
cliff:'悬崖',fjord:'峡湾',glen:'峡谷',heath:'荒野',knoll:'小山',marsh:'沼泽',plain:'平原',ridge:'山脊',slope:'坡',tract:'地带',
thunder:'雷',phantom:'幽灵',crystal:'水晶',fortress:'堡垒',eclipse:'日食',diamond:'钻石',serpent:'蛇',vampire:'吸血鬼',
werewolf:'狼人',sorcery:'巫术',warrior:'战士',hunter:'猎人',monster:'怪兽',treasure:'宝藏',ancient:'古老',eternal:'永恒',
shadow:'影子',mirror:'镜子',silence:'寂静',solitude:'孤独',tempest:'暴风雨',victory:'胜利',courage:'勇气',justice:'正义',
freedom:'自由',destiny:'命运',mystery:'神秘',fortune:'财富',revenge:'复仇',harmony:'和谐',balance:'平衡',shatter:'粉碎',
blizzard:'暴雪',volcano:'火山',tornado:'龙卷风',tsunami:'海啸',avalanche:'雪崩',comet:'彗星',nebula:'星云',galaxy:'星系',
champion:'冠军',emperor:'皇帝',empress:'女皇',general:'将军',captain:'队长',soldier:'士兵',villain:'恶棍',outlaw:'亡命徒',
kingdom:'王国',village:'村庄',citadel:'城堡',bastion:'堡垒',labyrinth:'迷宫',chamber:'密室',library:'图书馆',armory:'军械库',
dagger:'匕首',cutlass:'弯刀',halberd:'戟',morning:'早晨',scimitar:'弯刀',catapult:'投石机',ballista:'弩炮',trebuchet:'投石车',
bramble:'荆棘',thicket:'灌木丛',meadow:'草地',pasture:'牧场',orchard:'果园',vineyard:'葡萄园',glacier:'冰川',cavern:'洞穴',
furnace:'熔炉',crucible:'坩埚',cauldron:'大锅',artisan:'工匠',alchemy:'炼金术',potion:'药水',elixir:'灵药',essence:'精华',
griffin:'狮鹫',pegasus:'飞马',centaur:'半人马',minotaur:'牛头人',chimera:'奇美拉',banshee:'女妖',specter:'幽灵',wraith:'鬼魂',
cascade:'瀑布',horizon:'地平线',infinity:'无限',paradox:'悖论',fractal:'分形',quantum:'量子',cosmic:'宇宙',stellar:'恒星',
browser:'浏览器',compile:'编译',console:'控制台',default:'默认',element:'元素',factory:'工厂',gateway:'网关',handler:'处理器',
install:'安装',keyword:'关键字',monitor:'监视器',network:'网络',package:'包',refresh:'刷新',segment:'段',trigger:'触发',
upgrade:'升级',version:'版本',widget:'组件',capture:'捕获',derived:'派生',execute:'执行',extract:'提取',gradient:'渐变',
habitat:'栖息地',impulse:'冲动',journey:'旅程',lantern:'灯笼',miracle:'奇迹',nomadic:'游牧',obsidian:'黑曜石',pendant:'吊坠',
radiant:'光芒',sanctum:'圣所',totemic:'图腾',unison:'齐奏',vibrant:'活力',whisper:'低语',zenith:'顶点',beacon:'灯塔',
council:'议会',dynasty:'王朝',edict:'法令',falcon:'隼',galleon:'大帆船',herald:'使者',incense:'香',jubilee:'庆典',
midnight:'午夜',guardian:'守护者',sentinel:'哨兵',paladin:'圣骑士',necromancer:'亡灵法师',adventurer:'冒险家',
dragons:'龙群',goblins:'哥布林',skeletons:'骷髅',zombies:'僵尸',vampires:'吸血鬼',werewolves:'狼人',elementals:'元素',
thunderbolt:'雷电',earthquake:'地震',avalanche:'雪崩',hurricane:'飓风',wildfire:'野火',maelstrom:'大漩涡',cataclysm:'灾变',
excalibur:'王者之剑',longsword:'长剑',broadsword:'阔剑',claymore:'大剑',warhammer:'战锤',battleaxe:'战斧',crossbow:'弩',
obsidian:'黑曜石',sapphire:'蓝宝石',emerald:'绿宝石',amethyst:'紫水晶',turquoise:'绿松石',moonstone:'月亮石',bloodstone:'血石',
sanctuary:'圣殿',cathedral:'大教堂',monastery:'修道院',mausoleum:'陵墓',observatory:'天文台',menagerie:'动物园',archives:'档案室',
champion:'冠军',conqueror:'征服者',warlord:'军阀',overlord:'霸主',sorcerer:'术士',alchemist:'炼金术士',engineer:'工程师',
berserker:'狂战士',gladiator:'角斗士',centurion:'百夫长',crusader:'十字军',templar:'圣殿骑士',samurai:'武士',ronin:'浪人',
basilisk:'蛇怪',cockatrice:'鸡蛇',manticore:'蝎尾狮',wyvern:'飞龙',leviathan:'海怪',behemoth:'巨兽',colossus:'巨像',
protocol:'协议',function:'函数',variable:'变量',constant:'常量',abstract:'抽象',template:'模板',generator:'生成器',
magnetic:'磁力',electric:'电力',molecular:'分子',particle:'粒子',velocity:'速度',momentum:'动量',pressure:'压力',
frontier:'边境',outskirts:'郊外',wilderness:'荒野',badlands:'荒地',highlands:'高地',lowlands:'低地',
fortress:'要塞',bastion:'堡垒',rampart:'城墙',bulwark:'壁垒',stockade:'栅栏',barricade:'路障',barracks:'军营',
cerulean:'天蓝',crimson:'深红',emerald:'翠绿',magenta:'品红',indigo:'靛蓝',scarlet:'猩红',viridian:'铬绿',
eclipse:'日食',solstice:'至日',equinox:'春分',zenith:'天顶',nadir:'天底',horizon:'地平线',firmament:'苍穹',
lightning:'闪电',catastrophe:'大灾难',apocalypse:'天启',armageddon:'末日之战',ragnarok:'诸神黄昏',
annihilate:'歼灭',obliterate:'抹除',exterminate:'根除',eradicate:'消灭',demolish:'拆除',
leviathan:'利维坦',juggernaut:'巨无霸',behemoth:'比蒙巨兽',colossus:'巨像',titan:'泰坦',
devastation:'毁灭',destruction:'破坏',desolation:'荒芜',carnage:'屠杀',massacre:'大屠杀',
earthquake:'地震',hurricane:'飓风',avalanche:'雪崩',whirlwind:'旋风',firestorm:'火焰风暴',
battleship:'战舰',dreadnought:'无畏舰',destroyer:'驱逐舰',submarine:'潜艇',flagship:'旗舰',
excavation:'挖掘',expedition:'远征',excursion:'远足',pilgrimage:'朝圣',odyssey:'奥德赛',
necropolis:'亡灵城',mausoleum:'陵墓',cathedral:'大教堂',monastery:'修道院',citadel:'要塞',
alchemist:'炼金术士',enchanter:'附魔师',conjurer:'咒术师',illusionist:'幻术师',prophet:'先知',
bloodthirst:'嗜血',thunderstruck:'雷击',heartbroken:'心碎',soulshatter:'灵魂碎裂',mindbreaker:'心灵破碎',
benevolent:'仁慈',malevolent:'邪恶',omnipotent:'全能',omniscient:'全知',primordial:'原始',
uncharted:'未知',forgotten:'遗忘',abandoned:'废弃',desecrated:'亵渎',consecrate:'祝圣',
annihilator:'歼灭者',devastator:'毁灭者',eviscerator:'开膛手',obliterator:'抹除者',executioner:'刽子手',
labyrinthine:'迷宫般',cataclysmic:'灾变的',apocalyptic:'末日的',primordial:'太古的',otherworldly:'超凡的',
nightshade:'夜影',wolfsbane:'狼毒',mandragora:'曼德拉草',belladonna:'颠茄',hemlock:'毒芹',
dragonfire:'龙息',thunderclap:'雷击',starfall:'星落',moonbeam:'月光',sunburst:'日光',
battle:'战斗',quest:'探索',legend:'传说',saga:'传奇',epic:'史诗',myth:'神话',fable:'寓言',
hero:'英雄',sage:'贤者',lord:'领主',king:'国王',queen:'女王',prince:'王子',princess:'公主',
force:'力量',power:'能量',might:'威力',strength:'力量',energy:'能量',spirit:'精神',will:'意志',
holy:'神圣',divine:'神性',sacred:'神圣',blessed:'祝福',cursed:'诅咒',dark:'黑暗',fallen:'堕落',
rising:'升起',falling:'坠落',endless:'无尽',timeless:'永恒',boundless:'无边',fearless:'无畏',
bandit:'强盗',raider:'掠夺者',pirate:'海盗',smuggler:'走私者',assassin:'刺客',rogue:'盗贼',
forest:'森林',desert:'沙漠',tundra:'冻原',jungle:'丛林',swamp:'沼泽',reef:'暗礁',abyss:'深渊',
fight:'战斗',clash:'冲突',battle:'战斗',war:'战争',siege:'围攻',raid:'突袭',skirmish:'小冲突',
ancient:'远古',elder:'长者',primal:'原始',arcane:'奥术',mystic:'神秘',secret:'秘密',forbidden:'禁忌',
broken:'破碎',shattered:'粉碎',cracked:'裂开',split:'分裂',torn:'撕裂',severed:'切断',scarred:'伤痕'
};

const result = {};
let missing = 0;
for (const w of words) {
  if (t[w]) {
    result[w] = t[w];
  } else {
    result[w] = '';
    missing++;
  }
}

const out = path.join(__dirname, '..', 'src', 'data', 'word-translations.json');
fs.writeFileSync(out, JSON.stringify(result, null, 2));
console.log(`Translated: ${words.size - missing}, Missing: ${missing}, Total: ${words.size}`);
