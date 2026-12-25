# Electric.Pet

Electron 桌面电子宠物（宝可梦）。透明置顶窗口，桌面漫游，右键图鉴菜单切换宠物。

## 运行

- `npm start` 启动；`npm test` 跑 `test/pet-state.test.js` 与 `test/assets.test.js`
- 存档：`%APPDATA%\electric-pet\pet-save.json`（character / shiny / ballStyle / roaming / x / y / party）
- 是 git 仓库（https://github.com/albinxi/electric-pet）；改动直接生效，重启 Electron 验证

## 小精灵素材规则（必须遵守）

每只小精灵有 **两个版本**，每个版本 **4 张 GIF**：

| 版本 | 目录 | 来源 |
| --- | --- | --- |
| 官方（五代 BW 像素） | `assets/sprites/<name>/` | PokéAPI sprites |
| SD（Showdown 战斗待机） | `assets/sprites/<name>-sd/` | Smogon Showdown |

每个目录下 4 张，命名固定：

```
<base>-anim.gif        正面（原色）
<base>-shiny.gif       正面（异色）
<base>-back.gif        背面（原色）
<base>-back-shiny.gif  背面（异色）
```

- 官方版 `<base>` = 英文名（如 `gengar`）；SD 版 `<base>` = 英文名 + `-sd`（如 `gengar-sd`）
- 叫声：`assets/cries/<name>.mp3`（Showdown cries，英文名命名；SD 版共用原色叫声，摸头时播放）
- 精灵球：`assets/balls/<id>.png`（PokeAPI items 道具图标，`tools/fetch-balls.js`；`pet-state.js` 的 `BALL_STYLES` 登记中文名，official/gen4 是特殊样式不走该目录）
- HOME 立绘：`D:\git\pokemon-home\<id>.png`（Pokémon HOME 高清图，`tools/fetch-home-art.js`；本仓库不保留立绘）
- 缺帧处理：官方五代某帧 404 时，用同代静态 PNG 补（保持文件名不变）
- 下载脚本在 `tools/fetch-*.ps1`（PowerShell 5.1 需 `Add-Type -AssemblyName System.Net.Http` + TLS12，图源 jsdelivr 镜像）
- 参考素材目录：`templates/`（原中文名文件夹已改英文）

## 添加新小精灵的步骤

1. `src/main/pet-state.js`：
   - `CHARACTERS` 加 `{ name: '中文名', type: '系别', bases: ['<name>'], anim: true }`（SD 条目程序自动生成，不用手写）
   - `SIGNATURE_MOVES` 加成名招式 `{ name: '招式名', fx: '<属性>' }`（fx 对应 pet.css 的 15 种属性特效 class）
   - `HEIGHTS` 加官方图鉴身高（米）
2. 跑 `tools/fetch-*.ps1` 下载 8 张图 + 叫声（参照 `fetch-gen2-batch.ps1`）
3. `node tools/gen-dex-numbers.js` 重建 `src/main/dex-numbers.js`（搜索用全国编号）
4. `node tools/build-sprite-boxes.js` 重建 `src/renderer/pet/sprite-boxes.js`（**必须**，否则新宠走首帧兜底，原色/异色可能大小不一致）
5. `node tools/build-manifest.js` 重建缩略图清单，开 `tools/contact-sheet.html` 审尺寸
6. `node tools/check-sprite-boxes.js` 检查同一宠物各版本缩放是否一致（应全为 OK）
7. `npm test` 必须过（会校验每只都有成名招式、SD 变体、8 张 GIF 和叫声）

## 窗口尺寸规则

- 窗口边长随宠物体型变化：`winSizeOf(height)` = `150 × √(身高 ÷ 0.7)`，最小 120、最大 280，取整 10
- 风妖精（0.7m）= 150 是基准最小单位
- 个别宠物用 `WIN_SIZE_OVERRIDES` 覆盖（如 `gengar: 150`），优先于公式
- 切换宠物时主进程 `setBounds` 改窗口尺寸（底边中心锚定，由扔球演出掩盖跳变）
- 渲染层 sprite 归一化：查 `sprite-boxes.js` 里各 GIF 的**全帧并集**包围盒，以风妖精内容占比为基准等比缩放，水平居中 + 底边对齐
  - 不能用首帧现测：同一宠物的原色/异色 GIF 是同一段动画但循环起点可能不同（帕奇利兹 SD 就是原色首帧尾巴张开、异色首帧尾巴收拢），只测首帧会让两版缩放差一倍
  - 清单缺项时才回退首帧测量（结果可能不一致，所以新加素材必须重跑 `build-sprite-boxes.js`）

## 右键菜单结构

```
主面板（黑色主题）
├── 搜索（中文名 / 英文 id / 图鉴编号）
├── 收藏 ▶ → 最近切换的 6 只
├── 宠物小精灵 ▶ → 系别列表 / 特殊时装 ▶ → 官方 / SD ▶ → 小精灵列表（SD 版名字不带 SD 后缀）
├── 哆啦A梦（特别嘉宾，直接切换；不进系别分组）
├── 异色 ✓
├── 精灵球样式 ▶ → 30 种（官方红白球 / 四代风格 / 28 种道具球）
├── 暂停漫游 / 恢复漫游
└── 退出
```

- 系别按**双属性**分组：角色带 `types` 数组（`pokedex-data.js` 的 `TYPES` 提供，缺项回退 `[ch.type]`），一只可同时进多个系别组（波波 → 一般 + 飞行）
- 「未知图腾」是伪系别（`TYPE_ORDER` 排最后）：28 形态（A–Z + ! + ?）各自是独立角色 `unown-<form>`，共用叫声 `unown.mp3`（pet.js 里 `unown-*` 归一到 unown）
- 「特殊时装」是伪系别，排在系别列表最前：皮卡丘换装、地区/超极巨喵喵、小智版甲贺忍蛙、迷你丘现形、玛机雅娜原色、颤弦蝾螈。菜单标签不加「系」。叫声按本体归一（`pikachu-*` → `pikachu.mp3` 等）
- 收藏自动记录最近切换，官方和 SD 各占一格；启动时至少放入当前宠物

## 托盘

- 左键：显示 / 重建宠物窗口
- 右键：显示或隐藏宠物、暂停或恢复漫游、退出

## 代码边界

- 养成系统（投喂/沐浴/心情/睡觉/进化）**已移除**，不要加回
- 行为只有 idle / walk / skill；不要加回 sit / climb / hang / fall
- 技能演出：只有属性弹丸特效，无背景光环、无头顶文字
- 切换演出：无红光（收回是白色压缩，放出是白光展开）
- 用户偏好：简洁、不要边框/背景特效、不要颜色滤镜、不要无意义晃动
