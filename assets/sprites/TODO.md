# sprites 目录

当前素材管线：每只小精灵两个版本，每个版本 4 张 GIF。

| 版本 | 目录 | 来源 |
| --- | --- | --- |
| 官方（五代 BW 像素） | `assets/sprites/<name>/` | PokéAPI sprites |
| SD（Showdown 战斗待机） | `assets/sprites/<name>-sd/` | Smogon Showdown |

每个目录：

```
<base>-anim.gif        正面（原色）
<base>-shiny.gif       正面（异色）
<base>-back.gif        背面（原色）
<base>-back-shiny.gif  背面（异色）
```

- 官方版 `<base>` = 英文名（如 `gengar`）；SD 版 `<base>` = 英文名 + `-sd`
- 叫声：`assets/cries/<name>.mp3`（SD 共用原色；未知图腾共用 `unown.mp3`；特殊时装共用本体）
- 精灵球：`assets/balls/<id>.png`
- HOME 立绘在仓库外：`D:\git\pokemon-home\<id>.png`
- 缺帧：官方五代某帧 404 时，用同代静态 PNG 补（文件名仍为 `.gif`）
- 托盘图标：`tray.png`（`tools/make-tray.js`）

行为只用待机 GIF：行走靠窗口位移 + 正面/背面交替；没有坐下、爬墙、倒挂专用帧。

新增素材后必须：

1. `node tools/build-sprite-boxes.js`
2. `node tools/check-sprite-boxes.js`
3. `npm test`（会检查 8 张 GIF 和叫声是否齐全）
