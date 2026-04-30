/**
 * 核心游戏类
 * ─────────────────────────────────────────────────────────────
 * 作为整个游戏的"大脑"，负责：
 *   - 管理游戏状态机（start / playing / gameover）
 *   - 持有所有游戏对象（玩家、子弹、敌人、道具、障碍等）
 *   - 每帧驱动 update 和 render
 *   - 碰撞检测与效果触发
 *   - UI 按钮点击事件处理
 */
import { CONFIG }           from '../config/game-config.js';
import { Input }            from './input.js';
import { collides }         from './collision.js';
import { getImage }         from './asset-loader.js';
import { Player }           from '../entities/player.js';
import { Bullet }           from '../entities/bullet.js';
import { SpawnSystem }      from '../systems/spawn-system.js';
import { ScoreSystem }      from '../systems/score-system.js';
import { DifficultySystem } from '../systems/difficulty-system.js';
import { PowerupSystem }    from '../systems/powerup-system.js';
import { renderHUD }        from '../ui/hud.js';
import { renderStartScreen, isStartButtonClicked }   from '../ui/start-screen.js';
import { renderGameOver,    isRestartButtonClicked }  from '../ui/game-over.js';

// ══════════════════════════════════════════════════════════════
// 内部辅助类（粒子 & 飘字）
// ══════════════════════════════════════════════════════════════

/** 爆炸粒子（击毁敌人时触发） */
class Particle {
    constructor(x, y, color) {
        this.x       = x;
        this.y       = y;
        this.vx      = (Math.random() - 0.5) * 440;
        this.vy      = (Math.random() - 0.5) * 440;
        this.size    = 5 + Math.random() * 9;
        this.color   = color;
        this.maxLife = 0.45 + Math.random() * 0.3;
        this.life    = this.maxLife;
        this.alive   = true;
    }
    update(dt) {
        this.x    += this.vx * dt;
        this.y    += this.vy * dt;
        this.vx   *= Math.pow(0.06, dt); // 空气阻力衰减
        this.vy   *= Math.pow(0.06, dt);
        this.life -= dt;
        if (this.life <= 0) this.alive = false;
    }
    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle   = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur  = 6;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

/** 飘字（得分提示、伤害数字） */
class FloatingText {
    constructor(x, y, text, color = '#ffe066') {
        this.x       = x;
        this.y       = y;
        this.text    = text;
        this.color   = color;
        this.vy      = -75;
        this.maxLife = 1.1;
        this.life    = this.maxLife;
        this.alive   = true;
    }
    update(dt) {
        this.y    += this.vy * dt;
        this.life -= dt;
        if (this.life <= 0) this.alive = false;
    }
    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.save();
        ctx.globalAlpha  = alpha;
        ctx.fillStyle    = this.color;
        ctx.font         = 'bold 32px Arial';
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor  = this.color;
        ctx.shadowBlur   = 8;
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }
}

// ══════════════════════════════════════════════════════════════
// Game 主类
// ══════════════════════════════════════════════════════════════

export class Game {
    /**
     * @param {HTMLCanvasElement} canvas
     */
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx    = canvas.getContext('2d');

        // 游戏状态：'start' | 'playing' | 'gameover'
        this.state = 'start';

        // ── 游戏对象数组 ──────────────────────────────────
        this.player        = null;
        this.playerBullets = [];
        this.enemies       = [];
        this.enemyBullets  = [];
        this.obstacles     = [];
        this.pickups       = [];
        this.particles     = [];
        this.floatingTexts = [];

        // ── 系统实例 ──────────────────────────────────────
        this.spawnSystem      = null;
        this.scoreSystem      = null;
        this.difficultySystem = null;
        this.powerupSystem    = null;

        // ── 输入系统 ──────────────────────────────────────
        this.input = new Input(canvas);

        // ── 背景滚动偏移 ──────────────────────────────────
        this.bgX = 0;

        // ── 画面震动效果 ──────────────────────────────────
        this.shakeTime      = 0;
        this.shakeIntensity = 0;

        // 绑定 UI 按钮点击事件
        this._bindUIEvents();
    }

    /** 初始化游戏（显示开始界面） */
    init() {
        this.state = 'start';
    }

    /** 开始 / 重新开始游戏 */
    startGame() {
        // 重置所有游戏对象
        this.player        = new Player();
        this.playerBullets = [];
        this.enemies       = [];
        this.enemyBullets  = [];
        this.obstacles     = [];
        this.pickups       = [];
        this.particles     = [];
        this.floatingTexts = [];

        this.bgX            = 0;
        this.shakeTime      = 0;
        this.shakeIntensity = 0;

        // 初始化系统
        this.scoreSystem      = new ScoreSystem();
        this.difficultySystem = new DifficultySystem();
        this.spawnSystem      = new SpawnSystem(this);
        this.powerupSystem    = new PowerupSystem(this);

        // 拖拽起点同步到玩家初始位置，避免一开始就乱飞
        this.input.dragX = this.player.x;
        this.input.dragY = this.player.y;

        this.state = 'playing';
    }

    // ══════════════════════════════════════════════════════════
    // 每帧更新逻辑
    // ══════════════════════════════════════════════════════════

    /**
     * 主更新函数（由 loop.js 每帧调用）
     * @param {number} dt - 帧间隔时间（秒）
     */
    update(dt) {
        if (this.state !== 'playing') return;

        // ── 背景滚动 ──────────────────────────────────────
        this.bgX -= CONFIG.BG_SCROLL_SPEED * dt;
        if (this.bgX <= -CONFIG.DESIGN_WIDTH) {
            this.bgX += CONFIG.DESIGN_WIDTH;
        }

        // ── 玩家更新 ──────────────────────────────────────
        this.player.update(dt, this.input);

        // ── 玩家自动发射 ──────────────────────────────────
        if (this.player.fireCooldown <= 0) {
            this._firePlayerBullets();
            this.player.fireCooldown = CONFIG.PLAYER_FIRE_RATE;
        }

        // ── 更新各实体列表 ────────────────────────────────
        this._updateAndFilter(this.playerBullets, dt);
        this._updateEnemies(dt);
        this._updateAndFilter(this.enemyBullets, dt);
        this._updateAndFilter(this.obstacles, dt);
        this._updateAndFilter(this.pickups, dt);
        this._updateAndFilter(this.particles, dt);
        this._updateAndFilter(this.floatingTexts, dt);

        // ── 各系统更新 ────────────────────────────────────
        this.spawnSystem.update(dt);
        this.scoreSystem.update(dt);
        this.difficultySystem.update(dt);

        // ── 碰撞检测 ──────────────────────────────────────
        this._checkCollisions();

        // ── 越过障碍计分 ──────────────────────────────────
        for (const obs of this.obstacles) {
            if (!obs.passed && obs.x < this.player.x - this.player.width / 2) {
                obs.passed = true;
                this.scoreSystem.addObstaclePassed();
            }
        }

        // ── 画面震动倒计时 ────────────────────────────────
        if (this.shakeTime > 0) {
            this.shakeTime = Math.max(0, this.shakeTime - dt);
        }

        // ── 检测游戏结束 ──────────────────────────────────
        if (this.player.hp <= 0) {
            this.player.hp = 0;
            this.scoreSystem.saveHighScore();
            this.state = 'gameover';
        }
    }

    /**
     * 更新列表中所有实体，并原地过滤掉 alive=false 的实体
     * 使用原地过滤避免每帧创建新数组，减少 GC 压力
     */
    _updateAndFilter(list, dt) {
        for (const item of list) item.update(dt);
        let j = 0;
        for (let i = 0; i < list.length; i++) {
            if (list[i].alive) list[j++] = list[i];
        }
        list.length = j;
    }

    /** 更新敌人（需要额外调用 tryFire 并收集子弹） */
    _updateEnemies(dt) {
        for (const enemy of this.enemies) {
            enemy.update(dt);
            const bullets = enemy.tryFire(this.player);
            if (bullets) {
                for (const b of bullets) this.enemyBullets.push(b);
            }
        }
        // 原地过滤
        let j = 0;
        for (let i = 0; i < this.enemies.length; i++) {
            if (this.enemies[i].alive) this.enemies[j++] = this.enemies[i];
        }
        this.enemies.length = j;
    }

    /**
     * 根据当前火力等级发射玩家子弹
     * 火力轨道偏移：
     *   1 级 → [0]（单路）
     *   2 级 → [-gap, +gap]（上下两路）
     *   3 级 → [-gap*1.5, 0, +gap*1.5]（三路）
     */
    _firePlayerBullets() {
        const p   = this.player;
        const gap = CONFIG.FIRE_TRACK_GAP;

        const offsets = {
            1: [0],
            2: [-gap, gap],
            3: [-gap * 1.5, 0, gap * 1.5],
        };

        for (const dy of offsets[p.fireLevel]) {
            this.playerBullets.push(new Bullet(
                p.x + p.width / 2 + 10,  // 从船头发射
                p.y + dy,
                CONFIG.PLAYER_BULLET_SPEED,
                0
            ));
        }
    }

    // ══════════════════════════════════════════════════════════
    // 碰撞检测
    // ══════════════════════════════════════════════════════════

    _checkCollisions() {
        const player = this.player;

        // ── 玩家子弹 vs 敌人 ──────────────────────────────
        for (const bullet of this.playerBullets) {
            if (!bullet.alive) continue;
            for (const enemy of this.enemies) {
                if (!enemy.alive) continue;
                if (collides(bullet, enemy)) {
                    bullet.alive = false;
                    enemy.hp    -= bullet.damage;
                    if (enemy.hp <= 0) {
                        enemy.alive = false;
                        this.scoreSystem.addKill(enemy);
                        this._spawnExplosion(enemy.x, enemy.y, enemy.color);
                        this.floatingTexts.push(
                            new FloatingText(enemy.x, enemy.y - 50, `+${enemy.score}`)
                        );
                    }
                    break; // 一颗子弹只能打中一个敌人
                }
            }
        }

        // ── 敌方子弹 vs 玩家（护盾免疫） ────────────────
        if (player.shieldTime <= 0) {
            for (const bullet of this.enemyBullets) {
                if (!bullet.alive) continue;
                if (collides(bullet, player)) {
                    bullet.alive = false;
                    player.hp  -= bullet.damage;
                    player.onHit();
                    this._triggerShake();
                    this.floatingTexts.push(
                        new FloatingText(player.x, player.y - 55, `-${bullet.damage}`, '#ff4444')
                    );
                }
            }
        }

        // ── 障碍物 vs 玩家（护盾免疫） ───────────────────
        if (player.shieldTime <= 0) {
            for (const obs of this.obstacles) {
                if (!obs.alive) continue;
                if (collides(obs, player)) {
                    obs.alive   = false;
                    player.hp  -= CONFIG.OBSTACLE_DAMAGE;
                    player.onHit();
                    this._triggerShake();
                    this._spawnExplosion(obs.x, obs.y, '#888888');
                    this.floatingTexts.push(
                        new FloatingText(player.x, player.y - 55, `-${CONFIG.OBSTACLE_DAMAGE}`, '#ff8844')
                    );
                }
            }
        }

        // ── 道具 vs 玩家 ──────────────────────────────────
        for (const pickup of this.pickups) {
            if (!pickup.alive) continue;
            if (collides(pickup, player)) {
                pickup.alive = false;
                this.powerupSystem.apply(pickup);

                const labelMap = { heart: '+血量', shield: '护盾激活！', bullet: '火力提升！' };
                const colorMap = { heart: '#ff6688', shield: '#44aaff', bullet: '#ffaa00' };
                this.floatingTexts.push(new FloatingText(
                    pickup.x,
                    pickup.y - 45,
                    labelMap[pickup.type] || '拾取！',
                    colorMap[pickup.type] || '#ffffff'
                ));
            }
        }
    }

    /** 生成爆炸粒子效果 */
    _spawnExplosion(x, y, color) {
        for (let i = 0; i < CONFIG.PARTICLE_COUNT; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    /** 触发画面震动 */
    _triggerShake() {
        this.shakeTime      = CONFIG.SHAKE_DURATION;
        this.shakeIntensity = CONFIG.SHAKE_INTENSITY;
    }

    // ══════════════════════════════════════════════════════════
    // 渲染
    // ══════════════════════════════════════════════════════════

    /** 主渲染函数（由 loop.js 每帧调用） */
    render() {
        const ctx = this.ctx;
        const W   = CONFIG.DESIGN_WIDTH;
        const H   = CONFIG.DESIGN_HEIGHT;

        ctx.clearRect(0, 0, W, H);

        // ── 开始界面 ──────────────────────────────────────
        if (this.state === 'start') {
            renderStartScreen(ctx);
            return;
        }

        // ── 结束界面 ──────────────────────────────────────
        if (this.state === 'gameover') {
            renderGameOver(ctx, this.scoreSystem);
            return;
        }

        // ── 游戏中画面 ────────────────────────────────────

        // 画面震动：通过整体平移偏移实现
        let ox = 0, oy = 0;
        if (this.shakeTime > 0) {
            const s = this.shakeIntensity * (this.shakeTime / CONFIG.SHAKE_DURATION);
            ox = (Math.random() - 0.5) * s * 2;
            oy = (Math.random() - 0.5) * s * 2;
        }

        ctx.save();
        ctx.translate(ox, oy);

        // 背景
        this._renderBackground(ctx);

        // 游戏对象（从后到前绘制，保证正确遮挡顺序）
        for (const p of this.pickups)       p.render(ctx);
        for (const o of this.obstacles)     o.render(ctx);
        for (const b of this.playerBullets) b.render(ctx);
        for (const e of this.enemies)       e.render(ctx);
        for (const b of this.enemyBullets)  b.render(ctx);
        this.player.render(ctx);
        for (const p of this.particles)     p.render(ctx);
        for (const t of this.floatingTexts) t.render(ctx);

        ctx.restore();

        // HUD 不受震动影响（始终稳定显示）
        renderHUD(ctx, this.player, this.scoreSystem);
    }

    /**
     * 渲染双图无缝滚动背景
     * 原理：同时绘制两张背景图并排，随 bgX 向左滑动，
     * 当偏移量达到 -设计宽度 时重置，形成无限循环。
     */
    _renderBackground(ctx) {
        const img = getImage('background');
        const W   = CONFIG.DESIGN_WIDTH;
        const H   = CONFIG.DESIGN_HEIGHT;

        if (img) {
            ctx.drawImage(img, this.bgX,     0, W, H);
            ctx.drawImage(img, this.bgX + W, 0, W, H);
        } else {
            // 占位：深蓝渐变 + 波浪纹理
            const grad = ctx.createLinearGradient(0, 0, 0, H);
            grad.addColorStop(0,   '#001433');
            grad.addColorStop(0.5, '#002f5e');
            grad.addColorStop(1,   '#001020');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, W, H);

            // 简单波浪线
            ctx.strokeStyle = 'rgba(255,255,255,0.05)';
            ctx.lineWidth   = 1;
            for (let i = 0; i < 18; i++) {
                const y    = (i / 18) * H;
                const wave = Math.sin((this.bgX / 80) + i * 0.7) * 10;
                ctx.beginPath();
                ctx.moveTo(0, y + wave);
                ctx.lineTo(W, y - wave);
                ctx.stroke();
            }
        }
    }

    // ══════════════════════════════════════════════════════════
    // UI 按钮事件
    // ══════════════════════════════════════════════════════════

    /** 绑定 Canvas 上的点击 / 触摸事件，处理 UI 按钮交互 */
    _bindUIEvents() {
        const handleClick = (clientX, clientY) => {
            const rect  = this.canvas.getBoundingClientRect();
            const scaleX = CONFIG.DESIGN_WIDTH  / rect.width;
            const scaleY = CONFIG.DESIGN_HEIGHT / rect.height;
            const gx = (clientX - rect.left) * scaleX;
            const gy = (clientY - rect.top)  * scaleY;

            if (this.state === 'start' && isStartButtonClicked(gx, gy)) {
                this.startGame();
            } else if (this.state === 'gameover' && isRestartButtonClicked(gx, gy)) {
                this.startGame();
            }
        };

        this.canvas.addEventListener('click', (e) => {
            handleClick(e.clientX, e.clientY);
        });

        // 触屏：touchend 同时也触发 click，但 click 在移动端有 300ms 延迟
        // 直接监听 touchend 提供即时响应
        this.canvas.addEventListener('touchend', (e) => {
            if (e.changedTouches.length > 0) {
                const t = e.changedTouches[0];
                handleClick(t.clientX, t.clientY);
            }
        });
    }
}
