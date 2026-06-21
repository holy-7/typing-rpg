# Typing RPG — 键盘打字闯关游戏 设计文档

> 日期：2026-06-21 | 状态：待审核

---

## 1. 项目概述

一款基于浏览器的**像素风横版打字闯关游戏**。玩家通过键盘输入英文单词来控制角色完成关卡任务，包括打怪兽、抓小偷、赛车竞速三种模式。核心目的是**在游戏中练习打字**，让枯燥的打字练习变得有趣。

---

## 2. 核心设计决策

| 维度 | 选择 |
|------|------|
| 平台 | Web 网页版（浏览器即玩） |
| 画面风格 | 像素风 2D 横版 / 纵版 |
| 核心机制 | 敌人/障碍头顶浮现单词，打完单词触发动作 |
| 打字语言 | 英文为主，架构预留中文扩展 |
| 关卡结构 | 主线故事模式 + 无尽街机模式 |
| 难度递进 | 单词长度 + 出现速度 + 移动躲避 + 特殊机制综合加压 |
| 技术栈 | React 18 + TypeScript + Vite + Canvas 2D + Zustand |

---

## 3. 架构概览

```
┌─────────────────────────────────────────────────────────────────┐
│                          React App                                │
│  ┌──────────┐  ┌────────┐  ┌──────────────┐  ┌────────┐         │
│  │ MainMenu  │  │LevelSel│  │  GameScreen   │  │ Stats  │         │
│  │  开始界面  │  │关卡选择  │  │ ┌──────────┐ │  │ 统计   │         │
│  └──────────┘  └────────┘  │ │ Canvas   │ │  └────────┘         │
│  ┌──────────┐              │ │ 游戏渲染  │ │                     │
│  │ Settings │              │ ├──────────┤ │                     │
│  │ 设置     │              │ │ HUD 叠层  │ │                     │
│  └──────────┘              │ └──────────┘ │                     │
│                            └──────────────┘                     │
├─────────────────────────────────────────────────────────────────┤
│              Game Engine (纯 TypeScript，零 React 依赖)           │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐   │
│  │ GameLoop │ │  Sprite   │ │ WordMgr  │ │ EnemyController  │   │
│  │ 60fps循环 │ │ 像素渲染  │ │ 单词管理  │ │ 敌人生成&行为     │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐   │
│  │Particle  │ │Collision │ │  Input    │ │    EventBus      │   │
│  │ 粒子特效  │ │ 碰撞检测  │ │ 键盘输入  │ │  事件总线(通信)   │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘   │
├─────────────────────────────────────────────────────────────────┤
│                       Data Layer                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────────┐                    │
│  │WordBank  │ │LevelDef  │ │  SaveData    │                    │
│  │词库 JSON │ │关卡配置   │ │ LocalStorage │                    │
│  └──────────┘ └──────────┘ └──────────────┘                    │
└─────────────────────────────────────────────────────────────────┘
```

### 设计原则

- **UI 与游戏分离**：React 管理 UI 层，Canvas 负责游戏渲染，互不侵入
- **事件总线通信**：引擎发出事件 → React 更新 HUD；React 发出指令 → 引擎切换状态
- **场景即配置**：三种游戏模式共享引擎核心，差异仅在场景类和关卡配置
- **引擎可独立测试**：游戏引擎是纯 TypeScript 类，不依赖 React DOM

---

## 4. 三种游戏模式

### 4.1 打怪兽（森林世界 · Monster）

```
画面：横版卷轴，角色在左，怪物从右出现并靠近
核心：怪物头顶浮现单词 → 玩家打完单词 → 角色挥剑攻击
失败：怪物走到角色面前（时间耗尽）

变化层次：
  - 小怪（3-5 字母词）→ 一刀秒
  - 精英怪（6-8 字母词）→ 需要打 2-3 个词
  - Boss（9+ 字母词）→ 多阶段，每阶段换一个词
  - 飞行怪 → 先打一个词跳起来，再打词攻击
```

### 4.2 抓小偷（城市世界 · Chase）

```
画面：横版追逐，角色在左追，小偷在右逃跑
核心：打完一个词 → 角色加速冲刺一段距离
      小偷头顶也有词，打完可以减速小偷
失败：小偷跑出画面右边

变化层次：
  - 路障（箱子/栅栏）→ 头顶有词，打完才能跳过
  - 分岔路 → 选择追哪边（不同路线难度/奖励）
  - 路人挡道 → 打完词让路人让开
```

### 4.3 赛车（沙漠世界 · Racing）

```
画面：纵版俯视，赛车在下方，赛道向下滚动
核心：正确打字 → 赛车加速
      打错或太慢 → 速度下降
失败：时间耗尽未达终点 / 被对手超过

变化层次：
  - 障碍物（岩石/仙人掌）→ 词浮现，打完变道躲避
  - 对手赛车 → 打完词超越
  - 加速带 → 无词空档，纯速度爽感
  - 单词使用赛车主题词（NITRO、TURBO、DRIFT）
```

### 统一核心循环

```
单词浮现 → 玩家输入 → 正确？→ 触发动作 + 动画 + 特效
                              ↘ 错误 → 抖动反馈 + 连错惩罚（重置当前单词进度）
```

---

## 5. 游戏引擎设计

### 5.1 引擎类结构

```
GameEngine
├── init(canvas, levelConfig)     // 初始化
├── start() / pause() / resume()  // 生命周期
├── destroy()                     // 清理
├── GameLoop        → requestAnimationFrame 60fps 循环
├── SpriteRenderer  → 像素精灵绘制（角色/敌人/背景/UI指示器）
├── WordManager     → 选词、显示、监听输入匹配
├── EnemyController → 敌人生成、AI、移动轨迹
├── ParticleSystem  → 火花、爆炸、连击特效
├── CollisionDetector → AABB 碰撞
├── InputHandler    → 捕获键盘事件，传递到 WordManager
└── EventBus        → 向 React 发射事件
```

### 5.2 一帧的生命周期（60fps）

```
1. InputHandler   → 读取本帧按键，追加到 WordManager 输入缓冲
2. WordManager    → 匹配活跃单词，推进进度/触发错误
3. EnemyController→ 更新敌人位置，决定是否生成新敌人
4. CollisionDetector → 检测敌人是否到达警戒线/角色
5. ParticleSystem → 更新粒子状态（生命周期、位置、透明度）
6. SpriteRenderer → 清除画布 → 绘制背景 → 绘制角色 → 绘制敌人
                   → 绘制单词标签 → 绘制粒子 → 绘制 HUD 指示器
7. 检查胜败条件
```

### 5.3 事件总线协议

```
引擎 → React：
  'stats:update'     { wpm, accuracy, combo, score }
  'health:change'    { current, max }
  'word:active'      { word, progress, target: enemyId }
  'word:wrong'       { word, input }
  'level:complete'   { wpm, accuracy, stars, score, time }
  'level:fail'       { reason, progress }

React → 引擎：
  'game:pause'
  'game:resume'
  'game:restart'
  'game:quit'
```

---

## 6. 数据结构

### 6.1 关卡配置

```json
{
  "worlds": [
    {
      "id": "forest",
      "name": "森林世界",
      "icon": "🦖",
      "theme": "monster",
      "levels": [
        {
          "id": "forest-1",
          "name": "初入森林",
          "mode": "monster",
          "difficulty": 1,
          "settings": {
            "wordMinLen": 3,        "wordMaxLen": 5,
            "wordInterval": 3000,   "maxActiveWords": 2,
            "enemySpeed": 0.5,      "playerHealth": 5,
            "timeLimit": 120,
            "winCondition": { "type": "defeatAll", "count": 8 }
          },
          "enemies": [
            { "type": "slime", "count": 5, "hp": 1 },
            { "type": "goblin", "count": 2, "hp": 2 },
            { "type": "boss_troll", "count": 1, "hp": 5 }
          ]
        }
      ]
    },
    { "id": "city",   "name": "城市追捕", "icon": "🏃", "theme": "chase",  "levels": [...] },
    { "id": "desert", "name": "沙漠竞速", "icon": "🏎️", "theme": "racing", "levels": [...] }
  ]
}
```

跨三个世界共有约 15 个主线关卡 + 无尽模式。


### 6.2 词库

| 难度 | 词长 | 示例 | 适用关卡 |
|------|------|------|----------|
| ⭐ | 3-4 字母 | cat, dog, run, fire | 世界 1 前段 |
| ⭐⭐ | 4-5 字母 | swift, blaze, stone | 世界 1 后段 |
| ⭐⭐⭐ | 6-7 字母 | thunder, phantom, crystal | 世界 2 |
| ⭐⭐⭐⭐ | 7-8 字母 | fortress, midnight, eclipse | 世界 3 |
| ⭐⭐⭐⭐⭐ | 9+ 字母 | lightning, catastrophe | Boss 关 |

词库按难度和主题分类（动物、食物、科技、自然等），存储在 `src/data/words/` 下的 JSON 文件中。

### 6.3 存档结构

```
{
  "progress": {
    "forest-1": { "stars": 3, "bestWPM": 45, "bestAcc": 98 },
    "forest-2": { "stars": 2, "bestWPM": 42, "bestAcc": 95 }
  },
  "stats": {
    "totalGamesPlayed": 23,
    "averageWPM": 40,
    "averageAcc": 94
  },
  "unlockedWorlds": ["forest", "city"],
  "settings": {
    "soundVolume": 0.7,
    "showKeyboard": true
  }
}
```

---

## 7. React 组件树 & 路由

### 7.1 路由

| 路径 | 组件 | 说明 |
|------|------|------|
| `/` | `MainMenu` | 标题画面 |
| `/select` | `LevelSelect` | 世界 & 关卡选择 |
| `/game/:levelId` | `GameScreen` | 游戏画面 |
| `/stats` | `Stats` | 个人统计 & 成就 |
| `/settings` | `Settings` | 设置页 |

### 7.2 组件树

```
App
├── MainMenu          → 标题 + 开始/统计/设置按钮
├── LevelSelect       → WorldMap → WorldCard[] → LevelNode[]
├── GameScreen        → GameCanvas + HUD + Overlays
│   ├── GameCanvas    → Canvas 元素（引擎渲染区域）
│   ├── HUD           → HealthBar / WpmDisplay / ComboDisplay / ScoreDisplay
│   │                    / ProgressBar / ActiveWordHint
│   ├── PauseOverlay
│   ├── LevelCompleteOverlay
│   └── LevelFailOverlay
├── Stats             → WPM 趋势 / 准确率 / 成就徽章
└── Settings          → 音量 / 键盘显示 / 重置进度
```

### 7.3 游戏画面布局

```
┌────────────────────────────────────────┐
│  ❤️❤️❤️🖤🖤     WPM 42    ⭐520         │ ← HUD 顶栏
│                                        │
│                                        │
│         🧙                          🐉 │ ← Canvas 游戏区
│         角色                    enemy  │
│                                    ┌──┐│
│                               THUND│ER││ ← 敌人头顶单词
│                                    └──┘│
│  ┌───────────────────────────────────┐ │
│  │ > THUN_                           │ │ ← 底部输入提示区
│  └───────────────────────────────────┘ │
│  COMBO x5!  🔥                        │ ← 特效文字
└────────────────────────────────────────┘
```

---

## 8. 技术栈 & 目录结构

### 8.1 技术栈

| 类别 | 选择 | 理由 |
|------|------|------|
| 框架 | React 18 + TypeScript | 类型安全，组件化 |
| 构建 | Vite | 快速 HMR |
| 路由 | React Router v6 | 标准路由方案 |
| 状态管理 | Zustand | 轻量，TS 友好 |
| 渲染 | Canvas 2D API | 打字游戏不需 WebGL |
| 字体 | Press Start 2P | 免费像素风字体 |
| 音效 | Howler.js | 跨浏览器音频方案 |
| 存储 | LocalStorage | 存档/设置/统计 |
| 词库 | 内置 JSON | 覆盖 5 级难度 |

### 8.2 目录结构

```
src/
├── main.tsx                      # React 入口
├── App.tsx                       # 路由配置
├── engine/                       # 游戏引擎（零 React 依赖）
│   ├── GameEngine.ts
│   ├── GameLoop.ts
│   ├── SpriteRenderer.ts
│   ├── WordManager.ts
│   ├── EnemyController.ts
│   ├── ParticleSystem.ts
│   ├── CollisionDetector.ts
│   ├── InputHandler.ts
│   └── EventBus.ts
├── scenes/                       # 三种游戏模式场景
│   ├── MonsterScene.ts
│   ├── ChaseScene.ts
│   └── RacingScene.ts
├── components/                   # React UI 组件
│   ├── MainMenu/
│   ├── LevelSelect/
│   ├── GameScreen/
│   ├── HUD/
│   ├── Overlays/
│   ├── Stats/
│   └── Settings/
├── stores/                       # Zustand stores
│   ├── gameStore.ts
│   ├── progressStore.ts
│   └── settingsStore.ts
├── data/                         # 静态数据
│   ├── levels.json
│   └── words/
├── assets/                       # 资源
│   ├── sounds/
│   └── fonts/
├── hooks/                        # 自定义 hooks
│   └── useGameEngine.ts
└── utils/
    └── wpmCalculator.ts
```

---

## 9. 非功能需求

- **性能**：稳定 60fps，Canvas 渲染在移动端不卡顿
- **兼容性**：支持 Chrome/Firefox/Edge 最新两个大版本
- **可访问性**：支持纯键盘操作，无需鼠标
- **离线可用**：纯前端应用，无后端依赖（后续可加 PWA）

---

## 10. 不在 V1 范围内（留待后续）

- 中文输入法支持
- 多人联机对战
- 自定义关卡编辑器
- 后端排行榜
- 移动端触屏虚拟键盘
- PWA 离线安装

---

## 11. 开发阶段

| 阶段 | 内容 | 预计文件数 |
|------|------|-----------|
| Phase 1 | 项目脚手架 + 引擎核心（GameLoop, EventBus, Input, Canvas） | ~10 |
| Phase 2 | WordManager + 第一个游戏模式（打怪兽） | ~5 |
| Phase 3 | React UI（MainMenu, LevelSelect, HUD, Overlays） | ~12 |
| Phase 4 | 第二、三游戏模式（抓小偷、赛车） | ~4 |
| Phase 5 | 统计、设置、存档、音效、词库完善 | ~8 |
| Phase 6 | 无尽模式 + 打磨（粒子特效、动画、平衡性） | ~5 |
