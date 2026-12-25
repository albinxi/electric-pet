# Electric.Pet 桌面电子宠物

[English](README.md)

一个 Electron 桌面宠物：透明置顶窗口里的小精灵，在桌面上自由漫游。
全图鉴 **676 只** 小精灵（#1–649 外加后续世代人气宠），另有特殊时装、未知图腾形态和特别嘉宾，合计 **720** 个可切换条目。每只都有 **官方五代 BW 像素** 和 **Showdown 战斗待机（SD）** 两个版本。

## 安装与运行

### 1. 装 Node.js

安装 Node.js **18 或更高版本**（LTS 即可）：https://nodejs.org/

验证：

```bash
node -v
npm -v
```

### 2. 拷贝项目

把整个项目文件夹拷到新电脑（任意位置）。

> **不用拷 `node_modules/`**（体积大、且含平台相关的原生文件），到新机器后重新安装即可。
> 如果已经一起拷过去了也没关系，第 3 步会覆盖修好；想彻底干净可先删掉 `node_modules` 再装。

### 3. 安装依赖

```bash
npm install
```

### 4. 运行

```bash
npm start
```

宠物窗口会出现在桌面上（透明、置顶、无边框），托盘区出现小图标。

### 5. 测试（可选）

核心逻辑与素材存在性检查，不需要图形环境：

```bash
npm test
```

## 玩法

这是一个纯观赏 / 互动向的桌面宠物，**没有养成数值**：

- 宠物在桌面上自由漫游，转向时短暂展示背面 GIF 作为转身动画
- 待机时偶尔自动释放**成名招式**（耿鬼→暗影球、皮卡丘→十万伏特……），只有属性配色的弹丸特效
- **摸头**（左键点击）：播放对应叫声并跳一下
- 窗口大小随宠物体型变化：按官方图鉴身高换算（风妖精 0.7m = 150px 基准），小个子小窗、大个子大窗

### 交互

- **左键拖拽**：移动宠物
- **左键点击**：摸头（叫声 + 跳一下）
- **右键**：图鉴风格菜单（黑色主题），Esc 或点击别处关闭：
  - 搜索：中文名、英文 id、或图鉴编号
  - 收藏 ▶：最近切换的 6 只
  - 宠物小精灵 ▶ → 系别列表 ▶ → **官方 / SD** ▶ → 小精灵列表（显示「中文名 / 英文名」）
  - 哆啦A梦 ▶：特别嘉宾，站立 / 飞行，不进系别分组
  - 异色 ✓：切换原色 / 异色
  - 精灵球样式 ▶：官方红白球 / 四代风格 / 28 种道具球
  - 暂停漫游 / 恢复漫游
  - 退出
- **托盘图标**：左键显示或重建宠物；右键可显示/隐藏、暂停漫游、退出

### 切换演出

切换宠物时播放扔球演出：当前宠物白色压缩收回 → 精灵球合拢 → 扔出新球 → 白光展开新宠物。
精灵球样式可选官方红白球（PokéAPI 静态 PNG + CSS 抛物线）或四代风格（Anarlaurendil spritesheet 逐帧下落，CC-BY）。

## 素材说明

每只小精灵有两个版本，每个版本 4 张 GIF（正面原色 / 正面异色 / 背面原色 / 背面异色）：

| 版本 | 目录 | 来源 |
| --- | --- | --- |
| 官方（五代 BW 像素） | `assets/sprites/<name>/` | PokéAPI sprites |
| SD（Showdown 战斗待机） | `assets/sprites/<name>-sd/` | Smogon Showdown |

叫声：`assets/cries/<name>.mp3`（Showdown cries，SD 版共用原色叫声）。

HOME 立绘放在仓库外：`D:\git\pokemon-home\<id>.png`。

## 存档位置

- 存档：`%APPDATA%\electric-pet\pet-save.json`（当前宠物 / 异色 / 精灵球样式 / 漫游开关 / 窗口位置 / 最近 6 只收藏；拷项目文件夹**不会**带走存档）
- 行为日志（`PET_DEBUG=1` 时）：`%APPDATA%\electric-pet\behavior.log`

## 目录结构

```
src/
  main/
    main.js          主进程：透明窗口、托盘、菜单窗口、漫游、窗口尺寸
    pet-state.js     角色表（CHARACTERS / SIGNATURE_MOVES / HEIGHTS）与快照逻辑
    pokedex-data.js  全图鉴数据（由 tools/merge-pokedex.js 生成）
    dex-numbers.js   搜索用全国图鉴编号
    store.js         electron-store 持久化
  preload/preload.js contextBridge API
  renderer/
    pet/             宠物舞台（sprite 渲染、漫游动画、技能特效、扔球演出）
    menu/            图鉴风格右键菜单（黑色主题）
assets/
  sprites/           宠物素材：每只一个文件夹（官方）+ 一个 -sd 文件夹（SD）
  cries/             叫声 mp3
tools/               素材下载与图鉴工具（fetch-*.ps1 / fetch-all.js 等）
test/                核心逻辑与素材存在性测试
```

## 宠物阵容（720 只 × 官方 / SD 两版）

以下每只在菜单里都同时有「官方」和「SD」两个版本。按系别分类（双属性宠物会同时出现在两个系别；未知图腾 28 形态单独一组；特殊时装排在最前）：

<!-- ROSTER -->

### 特殊时装（14）

| 中文名 | 英文 id |
| --- | --- |
| 摇滚皮卡丘 | `pikachu-rockstar` |
| 偶像皮卡丘 | `pikachu-popstar` |
| 贵妇皮卡丘 | `pikachu-belle` |
| 博士皮卡丘 | `pikachu-phd` |
| 换装皮卡丘 | `pikachu-cosplay` |
| 搭档皮卡丘 | `pikachu-partner` |
| 超极巨化皮卡丘 | `pikachu-gmax` |
| 阿罗拉喵喵 | `meowth-alola` |
| 伽勒尔喵喵 | `meowth-galar` |
| 超极巨化喵喵 | `meowth-gmax` |
| 小智版甲贺忍蛙 | `greninja-ash` |
| 迷你丘（现形） | `mimikyu-busted` |
| 玛机雅娜（原色） | `magearna-original` |
| 颤弦蝾螈 | `toxtricity` |

### 一般（89）

| 中文名 | 英文 id |
| --- | --- |
| 卡比兽 | `snorlax` |
| 伊布 | `eevee` |
| 喵喵 | `meowth` |
| 波波 | `pidgey` |
| 比比鸟 | `pidgeotto` |
| 大比鸟 | `pidgeot` |
| 小拉达 | `rattata` |
| 拉达 | `raticate` |
| 烈雀 | `spearow` |
| 大嘴雀 | `fearow` |
| 胖丁 | `jigglypuff` |
| 胖可丁 | `wigglytuff` |
| 猫老大 | `persian` |
| 大葱鸭 | `farfetchd` |
| 嘟嘟 | `doduo` |
| 嘟嘟利 | `dodrio` |
| 大舌头 | `lickitung` |
| 吉利蛋 | `chansey` |
| 袋兽 | `kangaskhan` |
| 肯泰罗 | `tauros` |
| 百变怪 | `ditto` |
| 多边兽 | `porygon` |
| 尾立 | `sentret` |
| 大尾立 | `furret` |
| 咕咕 | `hoothoot` |
| 猫头夜鹰 | `noctowl` |
| 宝宝丁 | `igglybuff` |
| 长尾怪手 | `aipom` |
| 麒麟奇 | `girafarig` |
| 土龙弟弟 | `dunsparce` |
| 熊宝宝 | `teddiursa` |
| 圈圈熊 | `ursaring` |
| 多边兽２型 | `porygon2` |
| 惊角鹿 | `stantler` |
| 图图犬 | `smeargle` |
| 大奶罐 | `miltank` |
| 幸福蛋 | `blissey` |
| 蛇纹熊 | `zigzagoon` |
| 直冲熊 | `linoone` |
| 傲骨燕 | `taillow` |
| 大王燕 | `swellow` |
| 懒人獭 | `slakoth` |
| 过动猿 | `vigoroth` |
| 请假王 | `slaking` |
| 咕妞妞 | `whismur` |
| 吼爆弹 | `loudred` |
| 爆音怪 | `exploud` |
| 露力丽 | `azurill` |
| 向尾喵 | `skitty` |
| 优雅猫 | `delcatty` |
| 晃晃斑 | `spinda` |
| 青绵鸟 | `swablu` |
| 猫鼬斩 | `zangoose` |
| 飘浮泡泡 | `castform` |
| 变隐龙 | `kecleon` |
| 姆克儿 | `starly` |
| 姆克鸟 | `staravia` |
| 姆克鹰 | `staraptor` |
| 大牙狸 | `bidoof` |
| 大尾狸 | `bibarel` |
| 双尾怪手 | `ambipom` |
| 卷卷耳 | `buneary` |
| 长耳兔 | `lopunny` |
| 魅力喵 | `glameow` |
| 东施喵 | `purugly` |
| 小福蛋 | `happiny` |
| 聒噪鸟 | `chatot` |
| 小卡比兽 | `munchlax` |
| 大舌舔 | `lickilicky` |
| 多边兽乙型 | `porygon-z` |
| 雷吉奇卡斯 | `regigigas` |
| 阿尔宙斯 | `arceus` |
| 探探鼠 | `patrat` |
| 步哨鼠 | `watchog` |
| 小约克 | `lillipup` |
| 哈约克 | `herdier` |
| 长毛狗 | `stoutland` |
| 豆豆鸽 | `pidove` |
| 咕咕鸽 | `tranquill` |
| 高傲雉鸡 | `unfezant` |
| 差不多娃娃 | `audino` |
| 泡沫栗鼠 | `minccino` |
| 奇诺栗鼠 | `cinccino` |
| 四季鹿 | `deerling` |
| 萌芽鹿 | `sawsbuck` |
| 爆炸头水牛 | `bouffalant` |
| 毛头小鹰 | `rufflet` |
| 勇士雄鹰 | `braviary` |
| 美洛耶塔 | `meloetta` |

### 火（52）

| 中文名 | 英文 id |
| --- | --- |
| 喷火龙 | `charizard` |
| 小火龙 | `charmander` |
| 火伊布 | `flareon` |
| 水晶灯火灵 | `chandelure` |
| 火斑喵 | `litten` |
| 火球鼠 | `cyndaquil` |
| 火稚鸡 | `torchic` |
| 小火焰猴 | `chimchar` |
| 暖暖猪 | `tepig` |
| 火狐狸 | `fennekin` |
| 炎兔儿 | `scorbunny` |
| 呆火鳄 | `fuecoco` |
| 火恐龙 | `charmeleon` |
| 六尾 | `vulpix` |
| 九尾 | `ninetales` |
| 卡蒂狗 | `growlithe` |
| 风速狗 | `arcanine` |
| 小火马 | `ponyta` |
| 烈焰马 | `rapidash` |
| 鸭嘴火兽 | `magmar` |
| 火焰鸟 | `moltres` |
| 火岩鼠 | `quilava` |
| 火暴兽 | `typhlosion` |
| 熔岩虫 | `slugma` |
| 熔岩蜗牛 | `magcargo` |
| 戴鲁比 | `houndour` |
| 黑鲁加 | `houndoom` |
| 鸭嘴宝宝 | `magby` |
| 炎帝 | `entei` |
| 凤王 | `ho-oh` |
| 力壮鸡 | `combusken` |
| 火焰鸡 | `blaziken` |
| 呆火驼 | `numel` |
| 喷火驼 | `camerupt` |
| 煤炭龟 | `torkoal` |
| 猛火猴 | `monferno` |
| 烈焰猴 | `infernape` |
| 鸭嘴炎兽 | `magmortar` |
| 席多蓝恩 | `heatran` |
| 比克提尼 | `victini` |
| 炒炒猪 | `pignite` |
| 炎武王 | `emboar` |
| 爆香猴 | `pansear` |
| 爆香猿 | `simisear` |
| 火红不倒翁 | `darumaka` |
| 达摩狒狒 | `darmanitan` |
| 烛光灵 | `litwick` |
| 灯火幽灵 | `lampent` |
| 熔蚁兽 | `heatmor` |
| 燃烧虫 | `larvesta` |
| 火神蛾 | `volcarona` |
| 莱希拉姆 | `reshiram` |

### 水（114）

| 中文名 | 英文 id |
| --- | --- |
| 水伊布 | `vaporeon` |
| 波加曼 | `piplup` |
| 卡璞·鳍鳍 | `tapufini` |
| 杰尼龟 | `squirtle` |
| 小锯鳄 | `totodile` |
| 水跃鱼 | `mudkip` |
| 水水獭 | `oshawott` |
| 呱呱泡蛙 | `froakie` |
| 球球海狮 | `popplio` |
| 泪眼蜥 | `sobble` |
| 润水鸭 | `quaxly` |
| 暴鲤龙 | `gyarados` |
| 拉普拉斯 | `lapras` |
| 卡咪龟 | `wartortle` |
| 水箭龟 | `blastoise` |
| 可达鸭 | `psyduck` |
| 哥达鸭 | `golduck` |
| 蚊香蝌蚪 | `poliwag` |
| 蚊香君 | `poliwhirl` |
| 蚊香泳士 | `poliwrath` |
| 玛瑙水母 | `tentacool` |
| 毒刺水母 | `tentacruel` |
| 呆呆兽 | `slowpoke` |
| 呆壳兽 | `slowbro` |
| 小海狮 | `seel` |
| 白海狮 | `dewgong` |
| 大舌贝 | `shellder` |
| 刺甲贝 | `cloyster` |
| 大钳蟹 | `krabby` |
| 巨钳蟹 | `kingler` |
| 墨海马 | `horsea` |
| 海刺龙 | `seadra` |
| 角金鱼 | `goldeen` |
| 金鱼王 | `seaking` |
| 海星星 | `staryu` |
| 宝石海星 | `starmie` |
| 鲤鱼王 | `magikarp` |
| 菊石兽 | `omanyte` |
| 多刺菊石兽 | `omastar` |
| 化石盔 | `kabuto` |
| 镰刀盔 | `kabutops` |
| 蓝鳄 | `croconaw` |
| 大力鳄 | `feraligatr` |
| 灯笼鱼 | `chinchou` |
| 电灯怪 | `lanturn` |
| 玛力露 | `marill` |
| 玛力露丽 | `azumarill` |
| 蚊香蛙皇 | `politoed` |
| 乌波 | `wooper` |
| 沼王 | `quagsire` |
| 呆呆王 | `slowking` |
| 千针鱼 | `qwilfish` |
| 太阳珊瑚 | `corsola` |
| 铁炮鱼 | `remoraid` |
| 章鱼桶 | `octillery` |
| 巨翅飞鱼 | `mantine` |
| 刺龙王 | `kingdra` |
| 水君 | `suicune` |
| 沼跃鱼 | `marshtomp` |
| 巨沼怪 | `swampert` |
| 莲叶童子 | `lotad` |
| 莲帽小童 | `lombre` |
| 乐天河童 | `ludicolo` |
| 长翅鸥 | `wingull` |
| 大嘴鸥 | `pelipper` |
| 溜溜糖球 | `surskit` |
| 利牙鱼 | `carvanha` |
| 巨牙鲨 | `sharpedo` |
| 吼吼鲸 | `wailmer` |
| 吼鲸王 | `wailord` |
| 泥泥鳅 | `barboach` |
| 鲶鱼王 | `whiscash` |
| 龙虾小兵 | `corphish` |
| 铁螯龙虾 | `crawdaunt` |
| 丑丑鱼 | `feebas` |
| 美纳斯 | `milotic` |
| 海豹球 | `spheal` |
| 海魔狮 | `sealeo` |
| 帝牙海狮 | `walrein` |
| 珍珠贝 | `clamperl` |
| 猎斑鱼 | `huntail` |
| 樱花鱼 | `gorebyss` |
| 古空棘鱼 | `relicanth` |
| 爱心鱼 | `luvdisc` |
| 盖欧卡 | `kyogre` |
| 波皇子 | `prinplup` |
| 帝王拿波 | `empoleon` |
| 大尾狸 | `bibarel` |
| 泳圈鼬 | `buizel` |
| 浮潜鼬 | `floatzel` |
| 无壳海兔 | `shellos` |
| 海兔兽 | `gastrodon` |
| 荧光鱼 | `finneon` |
| 霓虹鱼 | `lumineon` |
| 小球飞鱼 | `mantyke` |
| 帕路奇亚 | `palkia` |
| 霏欧纳 | `phione` |
| 玛纳霏 | `manaphy` |
| 双刃丸 | `dewott` |
| 大剑鬼 | `samurott` |
| 冷水猴 | `panpour` |
| 冷水猿 | `simipour` |
| 圆蝌蚪 | `tympole` |
| 蓝蟾蜍 | `palpitoad` |
| 蟾蜍王 | `seismitoad` |
| 野蛮鲈鱼 | `basculin` |
| 原盖海龟 | `tirtouga` |
| 肋骨海龟 | `carracosta` |
| 鸭宝宝 | `ducklett` |
| 舞天鹅 | `swanna` |
| 轻飘飘 | `frillish` |
| 胖嘟嘟 | `jellicent` |
| 保姆曼波 | `alomomola` |
| 凯路迪欧 | `keldeo` |

### 电（40）

| 中文名 | 英文 id |
| --- | --- |
| 皮卡丘 | `pikachu` |
| 雷伊布 | `jolteon` |
| 正电拍拍 | `plusle` |
| 负电拍拍 | `minun` |
| 帕奇利兹 | `pachirisu` |
| 卡璞·鸣鸣 | `tapukoko` |
| 雷丘 | `raichu` |
| 小磁怪 | `magnemite` |
| 三合一磁怪 | `magneton` |
| 霹雳电球 | `voltorb` |
| 顽皮雷弹 | `electrode` |
| 电击兽 | `electabuzz` |
| 闪电鸟 | `zapdos` |
| 灯笼鱼 | `chinchou` |
| 电灯怪 | `lanturn` |
| 皮丘 | `pichu` |
| 咩利羊 | `mareep` |
| 茸茸羊 | `flaaffy` |
| 电龙 | `ampharos` |
| 电击怪 | `elekid` |
| 雷公 | `raikou` |
| 落雷兽 | `electrike` |
| 雷电兽 | `manectric` |
| 小猫怪 | `shinx` |
| 勒克猫 | `luxio` |
| 伦琴猫 | `luxray` |
| 自爆磁怪 | `magnezone` |
| 电击魔兽 | `electivire` |
| 洛托姆 | `rotom` |
| 斑斑马 | `blitzle` |
| 雷电斑马 | `zebstrika` |
| 电飞鼠 | `emolga` |
| 电电虫 | `joltik` |
| 电蜘蛛 | `galvantula` |
| 麻麻小鱼 | `tynamo` |
| 麻麻鳗 | `eelektrik` |
| 麻麻鳗鱼王 | `eelektross` |
| 泥巴鱼 | `stunfisk` |
| 雷电云 | `thundurus` |
| 捷克罗姆 | `zekrom` |

### 草（81）

| 中文名 | 英文 id |
| --- | --- |
| 叶伊布 | `leafeon` |
| 风妖精 | `whimsicott` |
| 卡璞·哞哞 | `tapubulu` |
| 纸御剑 | `kartana` |
| 妙蛙种子 | `bulbasaur` |
| 菊草叶 | `chikorita` |
| 木守宫 | `treecko` |
| 草苗龟 | `turtwig` |
| 藤藤蛇 | `snivy` |
| 哈力栗 | `chespin` |
| 木木枭 | `rowlet` |
| 敲音猴 | `grookey` |
| 新叶喵 | `sprigatito` |
| 妙蛙草 | `ivysaur` |
| 妙蛙花 | `venusaur` |
| 走路草 | `oddish` |
| 臭臭花 | `gloom` |
| 霸王花 | `vileplume` |
| 派拉斯 | `paras` |
| 派拉斯特 | `parasect` |
| 喇叭芽 | `bellsprout` |
| 口呆花 | `weepinbell` |
| 大食花 | `victreebel` |
| 蛋蛋 | `exeggcute` |
| 椰蛋树 | `exeggutor` |
| 蔓藤怪 | `tangela` |
| 月桂叶 | `bayleef` |
| 大竺葵 | `meganium` |
| 美丽花 | `bellossom` |
| 毽子草 | `hoppip` |
| 毽子花 | `skiploom` |
| 毽子棉 | `jumpluff` |
| 向日种子 | `sunkern` |
| 向日花怪 | `sunflora` |
| 时拉比 | `celebi` |
| 森林蜥蜴 | `grovyle` |
| 蜥蜴王 | `sceptile` |
| 莲叶童子 | `lotad` |
| 莲帽小童 | `lombre` |
| 乐天河童 | `ludicolo` |
| 橡实果 | `seedot` |
| 长鼻叶 | `nuzleaf` |
| 狡猾天狗 | `shiftry` |
| 蘑蘑菇 | `shroomish` |
| 斗笠菇 | `breloom` |
| 毒蔷薇 | `roselia` |
| 刺球仙人掌 | `cacnea` |
| 梦歌仙人掌 | `cacturne` |
| 触手百合 | `lileep` |
| 摇篮百合 | `cradily` |
| 热带龙 | `tropius` |
| 树林龟 | `grotle` |
| 土台龟 | `torterra` |
| 含羞苞 | `budew` |
| 罗丝雷朵 | `roserade` |
| 结草贵妇 | `wormadam` |
| 樱花宝 | `cherubi` |
| 樱花儿 | `cherrim` |
| 尖牙笼 | `carnivine` |
| 雪笠怪 | `snover` |
| 暴雪王 | `abomasnow` |
| 巨蔓藤 | `tangrowth` |
| 谢米 | `shaymin` |
| 青藤蛇 | `servine` |
| 君主蛇 | `serperior` |
| 花椰猴 | `pansage` |
| 花椰猿 | `simisage` |
| 虫宝包 | `sewaddle` |
| 宝包茧 | `swadloon` |
| 保姆虫 | `leavanny` |
| 木棉球 | `cottonee` |
| 百合根娃娃 | `petilil` |
| 裙儿小姐 | `lilligant` |
| 沙铃仙人掌 | `maractus` |
| 四季鹿 | `deerling` |
| 萌芽鹿 | `sawsbuck` |
| 哎呀球菇 | `foongus` |
| 败露球菇 | `amoonguss` |
| 种子铁球 | `ferroseed` |
| 坚果哑铃 | `ferrothorn` |
| 毕力吉翁 | `virizion` |

### 冰（29）

| 中文名 | 英文 id |
| --- | --- |
| 冰伊布 | `glaceon` |
| 雪妖女 | `froslass` |
| 拉普拉斯 | `lapras` |
| 白海狮 | `dewgong` |
| 刺甲贝 | `cloyster` |
| 迷唇姐 | `jynx` |
| 急冻鸟 | `articuno` |
| 狃拉 | `sneasel` |
| 小山猪 | `swinub` |
| 长毛猪 | `piloswine` |
| 信使鸟 | `delibird` |
| 迷唇娃 | `smoochum` |
| 雪童子 | `snorunt` |
| 冰鬼护 | `glalie` |
| 海豹球 | `spheal` |
| 海魔狮 | `sealeo` |
| 帝牙海狮 | `walrein` |
| 雷吉艾斯 | `regice` |
| 雪笠怪 | `snover` |
| 暴雪王 | `abomasnow` |
| 玛狃拉 | `weavile` |
| 象牙猪 | `mamoswine` |
| 迷你冰 | `vanillite` |
| 多多冰 | `vanillish` |
| 双倍多多冰 | `vanilluxe` |
| 喷嚏熊 | `cubchoo` |
| 冻原熊 | `beartic` |
| 几何雪花 | `cryogonal` |
| 酋雷姆 | `kyurem` |

### 格斗（43）

| 中文名 | 英文 id |
| --- | --- |
| 爆肌蚊 | `buzzwole` |
| 费洛美螂 | `pheromosa` |
| 葱游兵 | `sirfetchd` |
| 沙瓦郎 | `hitmonlee` |
| 快拳郎 | `hitmonchan` |
| 猴怪 | `mankey` |
| 火暴猴 | `primeape` |
| 蚊香泳士 | `poliwrath` |
| 腕力 | `machop` |
| 豪力 | `machoke` |
| 怪力 | `machamp` |
| 赫拉克罗斯 | `heracross` |
| 无畏小子 | `tyrogue` |
| 战舞郎 | `hitmontop` |
| 力壮鸡 | `combusken` |
| 火焰鸡 | `blaziken` |
| 斗笠菇 | `breloom` |
| 幕下力士 | `makuhita` |
| 铁掌力士 | `hariyama` |
| 玛沙那 | `meditite` |
| 恰雷姆 | `medicham` |
| 猛火猴 | `monferno` |
| 烈焰猴 | `infernape` |
| 利欧路 | `riolu` |
| 路卡利欧 | `lucario` |
| 不良蛙 | `croagunk` |
| 毒骷蛙 | `toxicroak` |
| 艾路雷朵 | `gallade` |
| 炒炒猪 | `pignite` |
| 炎武王 | `emboar` |
| 搬运小匠 | `timburr` |
| 铁骨土人 | `gurdurr` |
| 修建老匠 | `conkeldurr` |
| 投摔鬼 | `throh` |
| 打击鬼 | `sawk` |
| 滑滑小子 | `scraggy` |
| 头巾混混 | `scrafty` |
| 功夫鼬 | `mienfoo` |
| 师父鼬 | `mienshao` |
| 勾帕路翁 | `cobalion` |
| 代拉基翁 | `terrakion` |
| 毕力吉翁 | `virizion` |
| 凯路迪欧 | `keldeo` |

### 毒（57）

| 中文名 | 英文 id |
| --- | --- |
| 耿鬼 | `gengar` |
| 鬼斯 | `gastly` |
| 双蛋瓦斯 | `weezing` |
| 妙蛙种子 | `bulbasaur` |
| 妙蛙草 | `ivysaur` |
| 妙蛙花 | `venusaur` |
| 独角虫 | `weedle` |
| 铁壳蛹 | `kakuna` |
| 大针蜂 | `beedrill` |
| 阿柏蛇 | `ekans` |
| 阿柏怪 | `arbok` |
| 尼多兰 | `nidoran-f` |
| 尼多娜 | `nidorina` |
| 尼多后 | `nidoqueen` |
| 尼多朗 | `nidoran-m` |
| 尼多力诺 | `nidorino` |
| 尼多王 | `nidoking` |
| 超音蝠 | `zubat` |
| 大嘴蝠 | `golbat` |
| 走路草 | `oddish` |
| 臭臭花 | `gloom` |
| 霸王花 | `vileplume` |
| 毛球 | `venonat` |
| 摩鲁蛾 | `venomoth` |
| 喇叭芽 | `bellsprout` |
| 口呆花 | `weepinbell` |
| 大食花 | `victreebel` |
| 玛瑙水母 | `tentacool` |
| 毒刺水母 | `tentacruel` |
| 臭泥 | `grimer` |
| 臭臭泥 | `muk` |
| 鬼斯通 | `haunter` |
| 瓦斯弹 | `koffing` |
| 圆丝蛛 | `spinarak` |
| 阿利多斯 | `ariados` |
| 叉字蝠 | `crobat` |
| 千针鱼 | `qwilfish` |
| 毒粉蛾 | `dustox` |
| 毒蔷薇 | `roselia` |
| 溶食兽 | `gulpin` |
| 吞食兽 | `swalot` |
| 饭匙蛇 | `seviper` |
| 含羞苞 | `budew` |
| 罗丝雷朵 | `roserade` |
| 臭鼬噗 | `stunky` |
| 坦克臭鼬 | `skuntank` |
| 钳尾蝎 | `skorupi` |
| 龙王蝎 | `drapion` |
| 不良蛙 | `croagunk` |
| 毒骷蛙 | `toxicroak` |
| 百足蜈蚣 | `venipede` |
| 车轮球 | `whirlipede` |
| 蜈蚣王 | `scolipede` |
| 破破袋 | `trubbish` |
| 灰尘山 | `garbodor` |
| 哎呀球菇 | `foongus` |
| 败露球菇 | `amoonguss` |

### 地面（58）

| 中文名 | 英文 id |
| --- | --- |
| 穿山鼠 | `sandshrew` |
| 穿山王 | `sandslash` |
| 尼多后 | `nidoqueen` |
| 尼多王 | `nidoking` |
| 地鼠 | `diglett` |
| 三地鼠 | `dugtrio` |
| 小拳石 | `geodude` |
| 隆隆石 | `graveler` |
| 隆隆岩 | `golem` |
| 大岩蛇 | `onix` |
| 卡拉卡拉 | `cubone` |
| 嘎啦嘎啦 | `marowak` |
| 独角犀牛 | `rhyhorn` |
| 钻角犀兽 | `rhydon` |
| 乌波 | `wooper` |
| 沼王 | `quagsire` |
| 天蝎 | `gligar` |
| 大钢蛇 | `steelix` |
| 小山猪 | `swinub` |
| 长毛猪 | `piloswine` |
| 小小象 | `phanpy` |
| 顿甲 | `donphan` |
| 幼基拉斯 | `larvitar` |
| 沙基拉斯 | `pupitar` |
| 沼跃鱼 | `marshtomp` |
| 巨沼怪 | `swampert` |
| 土居忍士 | `nincada` |
| 呆火驼 | `numel` |
| 喷火驼 | `camerupt` |
| 大颚蚁 | `trapinch` |
| 超音波幼虫 | `vibrava` |
| 沙漠蜻蜓 | `flygon` |
| 泥泥鳅 | `barboach` |
| 鲶鱼王 | `whiscash` |
| 天秤偶 | `baltoy` |
| 念力土偶 | `claydol` |
| 固拉多 | `groudon` |
| 土台龟 | `torterra` |
| 海兔兽 | `gastrodon` |
| 圆陆鲨 | `gible` |
| 尖牙陆鲨 | `gabite` |
| 烈咬陆鲨 | `garchomp` |
| 沙河马 | `hippopotas` |
| 河马兽 | `hippowdon` |
| 超甲狂犀 | `rhyperior` |
| 天蝎王 | `gliscor` |
| 象牙猪 | `mamoswine` |
| 螺钉地鼠 | `drilbur` |
| 龙头地鼠 | `excadrill` |
| 蓝蟾蜍 | `palpitoad` |
| 蟾蜍王 | `seismitoad` |
| 黑眼鳄 | `sandile` |
| 混混鳄 | `krokorok` |
| 流氓鳄 | `krookodile` |
| 泥巴鱼 | `stunfisk` |
| 泥偶小人 | `golett` |
| 泥偶巨人 | `golurk` |
| 土地云 | `landorus` |

### 飞行（83）

| 中文名 | 英文 id |
| --- | --- |
| 喷火龙 | `charizard` |
| 巴大蝴 | `butterfree` |
| 木木枭 | `rowlet` |
| 暴鲤龙 | `gyarados` |
| 快龙 | `dragonite` |
| 暴飞龙 | `salamence` |
| 波波 | `pidgey` |
| 比比鸟 | `pidgeotto` |
| 大比鸟 | `pidgeot` |
| 烈雀 | `spearow` |
| 大嘴雀 | `fearow` |
| 超音蝠 | `zubat` |
| 大嘴蝠 | `golbat` |
| 大葱鸭 | `farfetchd` |
| 嘟嘟 | `doduo` |
| 嘟嘟利 | `dodrio` |
| 飞天螳螂 | `scyther` |
| 化石翼龙 | `aerodactyl` |
| 急冻鸟 | `articuno` |
| 闪电鸟 | `zapdos` |
| 火焰鸟 | `moltres` |
| 咕咕 | `hoothoot` |
| 猫头夜鹰 | `noctowl` |
| 芭瓢虫 | `ledyba` |
| 安瓢虫 | `ledian` |
| 叉字蝠 | `crobat` |
| 波克基古 | `togetic` |
| 天然雀 | `natu` |
| 天然鸟 | `xatu` |
| 毽子草 | `hoppip` |
| 毽子花 | `skiploom` |
| 毽子棉 | `jumpluff` |
| 蜻蜻蜓 | `yanma` |
| 黑暗鸦 | `murkrow` |
| 天蝎 | `gligar` |
| 信使鸟 | `delibird` |
| 巨翅飞鱼 | `mantine` |
| 盔甲鸟 | `skarmory` |
| 洛奇亚 | `lugia` |
| 凤王 | `ho-oh` |
| 狩猎凤蝶 | `beautifly` |
| 傲骨燕 | `taillow` |
| 大王燕 | `swellow` |
| 长翅鸥 | `wingull` |
| 大嘴鸥 | `pelipper` |
| 雨翅蛾 | `masquerain` |
| 铁面忍者 | `ninjask` |
| 青绵鸟 | `swablu` |
| 七夕青鸟 | `altaria` |
| 热带龙 | `tropius` |
| 烈空坐 | `rayquaza` |
| 姆克儿 | `starly` |
| 姆克鸟 | `staravia` |
| 姆克鹰 | `staraptor` |
| 绅士蛾 | `mothim` |
| 三蜜蜂 | `combee` |
| 蜂女王 | `vespiquen` |
| 飘飘球 | `drifloon` |
| 随风球 | `drifblim` |
| 乌鸦头头 | `honchkrow` |
| 聒噪鸟 | `chatot` |
| 小球飞鱼 | `mantyke` |
| 波克基斯 | `togekiss` |
| 远古巨蜓 | `yanmega` |
| 天蝎王 | `gliscor` |
| 豆豆鸽 | `pidove` |
| 咕咕鸽 | `tranquill` |
| 高傲雉鸡 | `unfezant` |
| 滚滚蝙蝠 | `woobat` |
| 心蝙蝠 | `swoobat` |
| 象征鸟 | `sigilyph` |
| 始祖小鸟 | `archen` |
| 始祖大鸟 | `archeops` |
| 鸭宝宝 | `ducklett` |
| 舞天鹅 | `swanna` |
| 电飞鼠 | `emolga` |
| 毛头小鹰 | `rufflet` |
| 勇士雄鹰 | `braviary` |
| 秃鹰丫头 | `vullaby` |
| 秃鹰娜 | `mandibuzz` |
| 龙卷云 | `tornadus` |
| 雷电云 | `thundurus` |
| 土地云 | `landorus` |

### 超能力（68）

| 中文名 | 英文 id |
| --- | --- |
| 梦幻 | `mew` |
| 太阳伊布 | `espeon` |
| 风铃铃 | `chimecho` |
| 基拉祈 | `jirachi` |
| 卡璞·蝶蝶 | `tapulele` |
| 凯西 | `abra` |
| 勇基拉 | `kadabra` |
| 胡地 | `alakazam` |
| 呆呆兽 | `slowpoke` |
| 呆壳兽 | `slowbro` |
| 催眠貘 | `drowzee` |
| 引梦貘人 | `hypno` |
| 蛋蛋 | `exeggcute` |
| 椰蛋树 | `exeggutor` |
| 宝石海星 | `starmie` |
| 魔墙人偶 | `mr-mime` |
| 迷唇姐 | `jynx` |
| 超梦 | `mewtwo` |
| 天然雀 | `natu` |
| 天然鸟 | `xatu` |
| 呆呆王 | `slowking` |
| 果然翁 | `wobbuffet` |
| 麒麟奇 | `girafarig` |
| 迷唇娃 | `smoochum` |
| 洛奇亚 | `lugia` |
| 时拉比 | `celebi` |
| 拉鲁拉丝 | `ralts` |
| 奇鲁莉安 | `kirlia` |
| 沙奈朵 | `gardevoir` |
| 玛沙那 | `meditite` |
| 恰雷姆 | `medicham` |
| 跳跳猪 | `spoink` |
| 噗噗猪 | `grumpig` |
| 月石 | `lunatone` |
| 太阳岩 | `solrock` |
| 天秤偶 | `baltoy` |
| 念力土偶 | `claydol` |
| 小果然 | `wynaut` |
| 铁哑铃 | `beldum` |
| 金属怪 | `metang` |
| 巨金怪 | `metagross` |
| 拉帝亚斯 | `latias` |
| 拉帝欧斯 | `latios` |
| 代欧奇希斯 | `deoxys` |
| 铃铛响 | `chingling` |
| 铜镜怪 | `bronzor` |
| 青铜钟 | `bronzong` |
| 魔尼尼 | `mime-jr` |
| 艾路雷朵 | `gallade` |
| 由克希 | `uxie` |
| 艾姆利多 | `mesprit` |
| 亚克诺姆 | `azelf` |
| 克雷色利亚 | `cresselia` |
| 比克提尼 | `victini` |
| 食梦梦 | `munna` |
| 梦梦蚀 | `musharna` |
| 滚滚蝙蝠 | `woobat` |
| 心蝙蝠 | `swoobat` |
| 象征鸟 | `sigilyph` |
| 哥德宝宝 | `gothita` |
| 哥德小童 | `gothorita` |
| 哥德小姐 | `gothitelle` |
| 单卵细胞球 | `solosis` |
| 双卵细胞球 | `duosion` |
| 人造细胞卵 | `reuniclus` |
| 小灰怪 | `elgyem` |
| 大宇怪 | `beheeyem` |
| 美洛耶塔 | `meloetta` |

### 虫（65）

| 中文名 | 英文 id |
| --- | --- |
| 巴大蝴 | `butterfree` |
| 爆肌蚊 | `buzzwole` |
| 费洛美螂 | `pheromosa` |
| 绿毛虫 | `caterpie` |
| 铁甲蛹 | `metapod` |
| 独角虫 | `weedle` |
| 铁壳蛹 | `kakuna` |
| 大针蜂 | `beedrill` |
| 派拉斯 | `paras` |
| 派拉斯特 | `parasect` |
| 毛球 | `venonat` |
| 摩鲁蛾 | `venomoth` |
| 飞天螳螂 | `scyther` |
| 凯罗斯 | `pinsir` |
| 芭瓢虫 | `ledyba` |
| 安瓢虫 | `ledian` |
| 圆丝蛛 | `spinarak` |
| 阿利多斯 | `ariados` |
| 蜻蜻蜓 | `yanma` |
| 榛果球 | `pineco` |
| 佛烈托斯 | `forretress` |
| 巨钳螳螂 | `scizor` |
| 壶壶 | `shuckle` |
| 赫拉克罗斯 | `heracross` |
| 刺尾虫 | `wurmple` |
| 甲壳茧 | `silcoon` |
| 狩猎凤蝶 | `beautifly` |
| 盾甲茧 | `cascoon` |
| 毒粉蛾 | `dustox` |
| 溜溜糖球 | `surskit` |
| 雨翅蛾 | `masquerain` |
| 土居忍士 | `nincada` |
| 铁面忍者 | `ninjask` |
| 脱壳忍者 | `shedinja` |
| 电萤虫 | `volbeat` |
| 甜甜萤 | `illumise` |
| 太古羽虫 | `anorith` |
| 太古盔甲 | `armaldo` |
| 圆法师 | `kricketot` |
| 音箱蟀 | `kricketune` |
| 结草儿 | `burmy` |
| 结草贵妇 | `wormadam` |
| 绅士蛾 | `mothim` |
| 三蜜蜂 | `combee` |
| 蜂女王 | `vespiquen` |
| 钳尾蝎 | `skorupi` |
| 远古巨蜓 | `yanmega` |
| 虫宝包 | `sewaddle` |
| 宝包茧 | `swadloon` |
| 保姆虫 | `leavanny` |
| 百足蜈蚣 | `venipede` |
| 车轮球 | `whirlipede` |
| 蜈蚣王 | `scolipede` |
| 石居蟹 | `dwebble` |
| 岩殿居蟹 | `crustle` |
| 盖盖虫 | `karrablast` |
| 骑士蜗牛 | `escavalier` |
| 电电虫 | `joltik` |
| 电蜘蛛 | `galvantula` |
| 小嘴蜗 | `shelmet` |
| 敏捷虫 | `accelgor` |
| 铁蚁 | `durant` |
| 燃烧虫 | `larvesta` |
| 火神蛾 | `volcarona` |
| 盖诺赛克特 | `genesect` |

### 岩石（47）

| 中文名 | 英文 id |
| --- | --- |
| 小拳石 | `geodude` |
| 隆隆石 | `graveler` |
| 隆隆岩 | `golem` |
| 大岩蛇 | `onix` |
| 独角犀牛 | `rhyhorn` |
| 钻角犀兽 | `rhydon` |
| 菊石兽 | `omanyte` |
| 多刺菊石兽 | `omastar` |
| 化石盔 | `kabuto` |
| 镰刀盔 | `kabutops` |
| 化石翼龙 | `aerodactyl` |
| 树才怪 | `sudowoodo` |
| 壶壶 | `shuckle` |
| 熔岩蜗牛 | `magcargo` |
| 太阳珊瑚 | `corsola` |
| 幼基拉斯 | `larvitar` |
| 沙基拉斯 | `pupitar` |
| 班基拉斯 | `tyranitar` |
| 朝北鼻 | `nosepass` |
| 可可多拉 | `aron` |
| 可多拉 | `lairon` |
| 波士可多拉 | `aggron` |
| 月石 | `lunatone` |
| 太阳岩 | `solrock` |
| 触手百合 | `lileep` |
| 摇篮百合 | `cradily` |
| 太古羽虫 | `anorith` |
| 太古盔甲 | `armaldo` |
| 古空棘鱼 | `relicanth` |
| 雷吉洛克 | `regirock` |
| 头盖龙 | `cranidos` |
| 战槌龙 | `rampardos` |
| 盾甲龙 | `shieldon` |
| 护城龙 | `bastiodon` |
| 盆才怪 | `bonsly` |
| 超甲狂犀 | `rhyperior` |
| 大朝北鼻 | `probopass` |
| 石丸子 | `roggenrola` |
| 地幔岩 | `boldore` |
| 庞岩怪 | `gigalith` |
| 石居蟹 | `dwebble` |
| 岩殿居蟹 | `crustle` |
| 原盖海龟 | `tirtouga` |
| 肋骨海龟 | `carracosta` |
| 始祖小鸟 | `archen` |
| 始祖大鸟 | `archeops` |
| 代拉基翁 | `terrakion` |

### 幽灵（33）

| 中文名 | 英文 id |
| --- | --- |
| 耿鬼 | `gengar` |
| 鬼斯 | `gastly` |
| 迷你丘 | `mimikyu` |
| 赛富豪 | `gholdengo` |
| 雪妖女 | `froslass` |
| 水晶灯火灵 | `chandelure` |
| 坚盾剑怪 | `aegislash` |
| 来悲茶 | `sinistea` |
| 怖思壶 | `polteageist` |
| 多龙巴鲁托 | `dragapult` |
| 鬼斯通 | `haunter` |
| 梦妖 | `misdreavus` |
| 脱壳忍者 | `shedinja` |
| 勾魂眼 | `sableye` |
| 怨影娃娃 | `shuppet` |
| 诅咒娃娃 | `banette` |
| 夜巡灵 | `duskull` |
| 彷徨夜灵 | `dusclops` |
| 飘飘球 | `drifloon` |
| 随风球 | `drifblim` |
| 梦妖魔 | `mismagius` |
| 花岩怪 | `spiritomb` |
| 黑夜魔灵 | `dusknoir` |
| 洛托姆 | `rotom` |
| 骑拉帝纳 | `giratina` |
| 哭哭面具 | `yamask` |
| 迭失棺 | `cofagrigus` |
| 轻飘飘 | `frillish` |
| 胖嘟嘟 | `jellicent` |
| 烛光灵 | `litwick` |
| 灯火幽灵 | `lampent` |
| 泥偶小人 | `golett` |
| 泥偶巨人 | `golurk` |

### 龙（30）

| 中文名 | 英文 id |
| --- | --- |
| 多龙巴鲁托 | `dragapult` |
| 迷你龙 | `dratini` |
| 哈克龙 | `dragonair` |
| 快龙 | `dragonite` |
| 宝贝龙 | `bagon` |
| 甲壳龙 | `shelgon` |
| 暴飞龙 | `salamence` |
| 刺龙王 | `kingdra` |
| 超音波幼虫 | `vibrava` |
| 沙漠蜻蜓 | `flygon` |
| 七夕青鸟 | `altaria` |
| 拉帝亚斯 | `latias` |
| 拉帝欧斯 | `latios` |
| 烈空坐 | `rayquaza` |
| 圆陆鲨 | `gible` |
| 尖牙陆鲨 | `gabite` |
| 烈咬陆鲨 | `garchomp` |
| 帝牙卢卡 | `dialga` |
| 帕路奇亚 | `palkia` |
| 骑拉帝纳 | `giratina` |
| 牙牙 | `axew` |
| 斧牙龙 | `fraxure` |
| 双斧战龙 | `haxorus` |
| 赤面龙 | `druddigon` |
| 单首龙 | `deino` |
| 双首暴龙 | `zweilous` |
| 三首恶龙 | `hydreigon` |
| 莱希拉姆 | `reshiram` |
| 捷克罗姆 | `zekrom` |
| 酋雷姆 | `kyurem` |

### 恶（39）

| 中文名 | 英文 id |
| --- | --- |
| 月亮伊布 | `umbreon` |
| 黑暗鸦 | `murkrow` |
| 狃拉 | `sneasel` |
| 戴鲁比 | `houndour` |
| 黑鲁加 | `houndoom` |
| 班基拉斯 | `tyranitar` |
| 土狼犬 | `poochyena` |
| 大狼犬 | `mightyena` |
| 长鼻叶 | `nuzleaf` |
| 狡猾天狗 | `shiftry` |
| 勾魂眼 | `sableye` |
| 利牙鱼 | `carvanha` |
| 巨牙鲨 | `sharpedo` |
| 梦歌仙人掌 | `cacturne` |
| 铁螯龙虾 | `crawdaunt` |
| 阿勃梭鲁 | `absol` |
| 乌鸦头头 | `honchkrow` |
| 臭鼬噗 | `stunky` |
| 坦克臭鼬 | `skuntank` |
| 花岩怪 | `spiritomb` |
| 龙王蝎 | `drapion` |
| 玛狃拉 | `weavile` |
| 达克莱伊 | `darkrai` |
| 扒手猫 | `purrloin` |
| 酷豹 | `liepard` |
| 黑眼鳄 | `sandile` |
| 混混鳄 | `krokorok` |
| 流氓鳄 | `krookodile` |
| 滑滑小子 | `scraggy` |
| 头巾混混 | `scrafty` |
| 索罗亚 | `zorua` |
| 索罗亚克 | `zoroark` |
| 驹刀小兵 | `pawniard` |
| 劈斩司令 | `bisharp` |
| 秃鹰丫头 | `vullaby` |
| 秃鹰娜 | `mandibuzz` |
| 单首龙 | `deino` |
| 双首暴龙 | `zweilous` |
| 三首恶龙 | `hydreigon` |

### 钢（41）

| 中文名 | 英文 id |
| --- | --- |
| 赛富豪 | `gholdengo` |
| 基拉祈 | `jirachi` |
| 坚盾剑怪 | `aegislash` |
| 纸御剑 | `kartana` |
| 玛机雅娜 | `magearna` |
| 小磁怪 | `magnemite` |
| 三合一磁怪 | `magneton` |
| 佛烈托斯 | `forretress` |
| 大钢蛇 | `steelix` |
| 巨钳螳螂 | `scizor` |
| 盔甲鸟 | `skarmory` |
| 大嘴娃 | `mawile` |
| 可可多拉 | `aron` |
| 可多拉 | `lairon` |
| 波士可多拉 | `aggron` |
| 铁哑铃 | `beldum` |
| 金属怪 | `metang` |
| 巨金怪 | `metagross` |
| 雷吉斯奇鲁 | `registeel` |
| 帝王拿波 | `empoleon` |
| 盾甲龙 | `shieldon` |
| 护城龙 | `bastiodon` |
| 铜镜怪 | `bronzor` |
| 青铜钟 | `bronzong` |
| 路卡利欧 | `lucario` |
| 自爆磁怪 | `magnezone` |
| 大朝北鼻 | `probopass` |
| 帝牙卢卡 | `dialga` |
| 席多蓝恩 | `heatran` |
| 龙头地鼠 | `excadrill` |
| 骑士蜗牛 | `escavalier` |
| 种子铁球 | `ferroseed` |
| 坚果哑铃 | `ferrothorn` |
| 齿轮儿 | `klink` |
| 齿轮组 | `klang` |
| 齿轮怪 | `klinklang` |
| 驹刀小兵 | `pawniard` |
| 劈斩司令 | `bisharp` |
| 铁蚁 | `durant` |
| 勾帕路翁 | `cobalion` |
| 盖诺赛克特 | `genesect` |

### 妖精（29）

| 中文名 | 英文 id |
| --- | --- |
| 迷你丘 | `mimikyu` |
| 仙子伊布 | `sylveon` |
| 波克比 | `togepi` |
| 风妖精 | `whimsicott` |
| 卡璞·鸣鸣 | `tapukoko` |
| 卡璞·蝶蝶 | `tapulele` |
| 卡璞·哞哞 | `tapubulu` |
| 卡璞·鳍鳍 | `tapufini` |
| 玛机雅娜 | `magearna` |
| 皮皮 | `clefairy` |
| 皮可西 | `clefable` |
| 胖丁 | `jigglypuff` |
| 胖可丁 | `wigglytuff` |
| 魔墙人偶 | `mr-mime` |
| 皮宝宝 | `cleffa` |
| 宝宝丁 | `igglybuff` |
| 波克基古 | `togetic` |
| 玛力露 | `marill` |
| 玛力露丽 | `azumarill` |
| 布鲁 | `snubbull` |
| 布鲁皇 | `granbull` |
| 拉鲁拉丝 | `ralts` |
| 奇鲁莉安 | `kirlia` |
| 沙奈朵 | `gardevoir` |
| 露力丽 | `azurill` |
| 大嘴娃 | `mawile` |
| 魔尼尼 | `mime-jr` |
| 波克基斯 | `togekiss` |
| 木棉球 | `cottonee` |

### 未知图腾（28）

| 中文名 | 英文 id |
| --- | --- |
| 未知图腾A | `unown-a` |
| 未知图腾B | `unown-b` |
| 未知图腾C | `unown-c` |
| 未知图腾D | `unown-d` |
| 未知图腾E | `unown-e` |
| 未知图腾F | `unown-f` |
| 未知图腾G | `unown-g` |
| 未知图腾H | `unown-h` |
| 未知图腾I | `unown-i` |
| 未知图腾J | `unown-j` |
| 未知图腾K | `unown-k` |
| 未知图腾L | `unown-l` |
| 未知图腾M | `unown-m` |
| 未知图腾N | `unown-n` |
| 未知图腾O | `unown-o` |
| 未知图腾P | `unown-p` |
| 未知图腾Q | `unown-q` |
| 未知图腾R | `unown-r` |
| 未知图腾S | `unown-s` |
| 未知图腾T | `unown-t` |
| 未知图腾U | `unown-u` |
| 未知图腾V | `unown-v` |
| 未知图腾W | `unown-w` |
| 未知图腾X | `unown-x` |
| 未知图腾Y | `unown-y` |
| 未知图腾Z | `unown-z` |
| 未知图腾！ | `unown-exclamation` |
| 未知图腾？ | `unown-question` |
