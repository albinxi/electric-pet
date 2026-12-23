# sprites 目录

当前素材：

每个进化阶段一套完整 sprite（命名：`<base>.png` 站立，`<base>-walk/-sleep/-eat/-play.png` 动作帧）：

- `fox*.png` — 幼狐（stage-0）：白狐红纹
- `fox-stage1*.png` — 灵狐（stage-1）：青玉配饰、五尾
- `fox-stage2*.png` — 天狐（stage-2）：金冠云袍、九尾
- `tray.png` — 16x16 托盘图标（由 `tools/make-tray.js` 从 fox.png 生成）

状态表现目前用 CSS 滤镜/动画实现（见 `src/renderer/pet/pet.css`）：

- 生病：去饱和 + 颤抖；睡觉：变暗 + zzz；开心：蹦跳
- 进化阶段：灵兽青玉光晕 / 神兽鎏金光晕

TODO（待正式美术素材）：

- 各心情状态的独立帧或 sprite-sheet：normal / happy / hungry / tired / bored / sick / sleeping / evolved
- 各进化阶段造型：幼狐（stage-0）/ 灵狐（stage-1）/ 九尾天狐（stage-2）
- 行走循环帧（左右朝向）
- 新图抠白底：`node tools/cutout.js <input> <output> 40`
