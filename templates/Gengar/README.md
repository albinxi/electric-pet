# 耿鬼（Gengar）资料

数据来源：[PokéAPI](https://pokeapi.co/api/v2/pokemon/gengar)，2026-12-21 抓取。

## 基本信息

| 项目 | 值 |
| --- | --- |
| 全国图鉴 | #0094 |
| 中文名 | 耿鬼 |
| 分类 | 影子宝可梦 |
| 属性 | 幽灵 + 毒 |
| 特性 | 咒术之躯（cursed-body） |
| 身高 | 1.5 m |
| 体重 | 40.5 kg |
| 基础经验 | 225 |
| 捕获率 | 45 |
| 成长速度 | 慢（medium-slow） |

## 种族值

| HP | 攻击 | 防御 | 特攻 | 特防 | 速度 | 总和 |
| --- | --- | --- | --- | --- | --- | --- |
| 60 | 65 | 60 | **130** | 75 | **110** | 500 |

## 进化链

鬼斯（Gastly）→ 鬼斯通（Haunter，25 级）→ **耿鬼**（通信交换进化）
详见 `evolution-chain.json`。

## 图鉴描述

> 如果突然被寒气侵袭，那就是被耿鬼袭击的证据。没有可逃之法，所以死心吧。

## 招式

共 128 个可学招式（含各世代等级/技能机/遗传），完整列表见 `pokemon.json` 的 `moves` 字段。

## 文件清单

| 文件 | 内容 |
| --- | --- |
| `pokemon.json` | 基础数据：种族值、招式、属性、特性、sprite 链接 |
| `species.json` | 物种数据：图鉴描述、进化、捕获率、蛋群等 |
| `evolution-chain.json` | 完整进化链（鬼斯 → 鬼斯通 → 耿鬼） |
| `type-ghost.json` / `type-poison.json` | 属性克制关系 |
| `official-artwork.png` | 官方立绘（475×475） |
| `front.png` / `back.png` / `front-shiny.png` | 游戏内像素 sprite（含闪光） |
