# 船长向前冲

一个纯前端 HTML5 横版手机小游戏，支持 GitHub Pages 部署。

## 玩法简介

- 触屏 / 鼠标**拖拽**控制舰船移动
- 舰船**自动前进、自动射击**
- 躲避从右侧涌来的怪物（Bird / Octopus / Ship）和礁石
- 收集道具（加血 ❤️ / 护盾 🛡 / 加火力 🔥）
- 血量归零则游戏结束，冲取最高分！

---

## 本地运行

> **ES Modules 需要 HTTP 服务器，不能直接双击 `index.html` 打开。**

### 方式一：npx serve（推荐）

```bash
# 安装依赖（仅首次需要）
npm install

# 启动本地服务
npm run dev
```

浏览器访问 `http://localhost:3000`，**手机横屏**效果最佳。

### 方式二：Python 内置服务器

```bash
# Python 3
python -m http.server 3000
```

---

## GitHub Pages 部署

1. 将整个项目文件夹推送到 GitHub 仓库
2. 进入仓库 → **Settings** → **Pages**
3. Source 选择 `main` 分支 / `root` 目录，保存
4. 稍等片刻即可通过 `https://<用户名>.github.io/<仓库名>/` 访问

---

## 项目结构

```
Shipping/
├── index.html              # 主入口 HTML
├── package.json            # 本地开发脚本
├── Icon/                   # 图片资源（Background/Character/Bird/...）
├── styles/
│   ├── reset.css           # CSS 重置
│   └── game.css            # 游戏布局样式
└── src/
    ├── main.js             # 程序入口（Canvas 初始化 & 自适应缩放）
    ├── config/
    │   ├── game-config.js  # 所有游戏参数（集中配置）
    │   └── version.js      # 版本号（缓存刷新用）
    ├── core/
    │   ├── game.js         # 核心游戏类（状态机 & 主逻辑）
    │   ├── loop.js         # requestAnimationFrame 游戏循环
    │   ├── input.js        # 触屏 / 鼠标 / 键盘输入处理
    │   ├── collision.js    # AABB 碰撞检测
    │   └── asset-loader.js # 图片资源预加载
    ├── entities/
    │   ├── player.js       # 玩家飞船
    │   ├── bullet.js       # 玩家子弹
    │   ├── enemy.js        # 敌方实体（Bird / Octopus / Ship）
    │   ├── enemy-bullet.js # 敌方子弹
    │   ├── obstacle.js     # 礁石障碍物
    │   └── pickup.js       # 道具拾取物
    ├── systems/
    │   ├── spawn-system.js      # 生成系统
    │   ├── score-system.js      # 计分系统
    │   ├── difficulty-system.js # 难度系统
    │   └── powerup-system.js    # 道具效果系统
    └── ui/
        ├── hud.js          # 游戏内 HUD（血条 / 分数 / 火力）
        ├── start-screen.js # 开始界面
        └── game-over.js    # 结束界面
```

---

## 缓存刷新说明

发布新版本时，同步修改以下两处版本号即可强制浏览器刷新缓存：

1. `src/config/version.js` → `VERSION = 'x.x.x'`
2. `index.html` → `?v=x.x.x`（CSS 和 JS 引用后的查询参数）

---

## 参数调整

所有游戏数值（速度、血量、伤害、生成频率等）集中在：

```
src/config/game-config.js
```

修改此文件即可调整游戏平衡，无需深入业务代码。
