/**
 * 玩家飞船实体
 * ─────────────────────────────────────────────────────────────
 * 负责：
 *   - 根据输入（拖拽 / 键盘）平滑移动
 *   - 管理 HP、护盾、火力等级、发射冷却等状态
 *   - 渲染飞船图像及护盾光环
 */
import { CONFIG }   from '../config/game-config.js';
import { getImage } from '../core/asset-loader.js';

export class Player {
    constructor() {
        // ── 位置与尺寸 ──────────────────────────────────
        this.x      = CONFIG.PLAYER_START_X;
        this.y      = CONFIG.PLAYER_START_Y;
        this.width  = CONFIG.PLAYER_WIDTH;
        this.height = CONFIG.PLAYER_HEIGHT;

        // 平滑移动的目标位置（拖拽更新目标，物理位置追踪目标）
        this.targetX = this.x;
        this.targetY = this.y;

        // ── 生命值 ───────────────────────────────────────
        this.hp    = CONFIG.PLAYER_MAX_HP;
        this.maxHp = CONFIG.PLAYER_MAX_HP;

        // ── 护盾（剩余秒数 > 0 表示有护盾） ─────────────
        this.shieldTime = 0;

        // ── 火力等级 & 加火力剩余时间 ────────────────────
        this.fireLevel    = 1;
        this.firePowerTime = 0;

        // ── 发射冷却计时 ─────────────────────────────────
        this.fireCooldown = 0;

        // ── 受伤闪烁计时 ─────────────────────────────────
        this.flashTime = 0;
    }

    /**
     * 每帧更新
     * @param {number} dt                           - 时间增量（秒）
     * @param {import('../core/input.js').Input} input
     */
    update(dt, input) {
        // ── 更新移动目标 ──────────────────────────────────
        if (input.isDragging) {
            // 拖拽直接设置目标位置
            this.targetX = input.dragX;
            this.targetY = input.dragY;
        }

        // 键盘辅助控制（桌面端）
        const spd = CONFIG.PLAYER_KB_SPEED * dt;
        if (input.keys['ArrowUp']    || input.keys['KeyW']) this.targetY -= spd;
        if (input.keys['ArrowDown']  || input.keys['KeyS']) this.targetY += spd;
        if (input.keys['ArrowLeft']  || input.keys['KeyA']) this.targetX -= spd;
        if (input.keys['ArrowRight'] || input.keys['KeyD']) this.targetX += spd;

        // 限制在游戏可活动区域
        const mx = CONFIG.PLAYER_MARGIN_X;
        const my = CONFIG.PLAYER_MARGIN_Y;
        this.targetX = Math.max(mx, Math.min(CONFIG.DESIGN_WIDTH  - mx, this.targetX));
        this.targetY = Math.max(my, Math.min(CONFIG.DESIGN_HEIGHT - my, this.targetY));

        // 平滑跟随（指数插值 lerp），让移动有顺滑手感
        // lerpFactor 越大跟随越快，0.05 为"残留量"基数
        const lerpFactor = 1 - Math.pow(0.04, dt);
        this.x += (this.targetX - this.x) * lerpFactor;
        this.y += (this.targetY - this.y) * lerpFactor;

        // ── 护盾计时 ─────────────────────────────────────
        if (this.shieldTime > 0) {
            this.shieldTime = Math.max(0, this.shieldTime - dt);
        }

        // ── 加火力计时 ───────────────────────────────────
        if (this.firePowerTime > 0) {
            this.firePowerTime -= dt;
            if (this.firePowerTime <= 0) {
                this.firePowerTime = 0;
                this.fireLevel = 1; // 道具时间到期，恢复默认火力
            }
        }

        // ── 受伤闪烁计时 ──────────────────────────────────
        if (this.flashTime > 0) {
            this.flashTime = Math.max(0, this.flashTime - dt);
        }

        // ── 子弹发射冷却 ──────────────────────────────────
        this.fireCooldown -= dt;
    }

    /** 触发受伤视觉效果 */
    onHit() {
        this.flashTime = CONFIG.FLASH_DURATION;
    }

    render(ctx) {
        ctx.save();

        // 受伤闪烁：每 0.05s 切换一次透明度
        if (this.flashTime > 0 && Math.floor(this.flashTime / 0.05) % 2 === 0) {
            ctx.globalAlpha = 0.35;
        }

        const img = getImage('player');
        if (img) {
            ctx.drawImage(
                img,
                this.x - this.width  / 2,
                this.y - this.height / 2,
                this.width,
                this.height
            );
        } else {
            // 占位：蓝色椭圆船形
            ctx.fillStyle = '#2255ee';
            ctx.beginPath();
            ctx.ellipse(this.x, this.y, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();

        // ── 护盾光环（单独绘制，不受闪烁影响） ──────────
        if (this.shieldTime > 0) {
            ctx.save();
            // 光环随时间脉动（sin 波）
            const pulse = 0.35 + 0.25 * Math.sin(Date.now() / 180);
            ctx.strokeStyle = `rgba(80, 160, 255, ${pulse})`;
            ctx.lineWidth   = 7;
            ctx.shadowColor = '#4499ff';
            ctx.shadowBlur  = 24;
            ctx.beginPath();
            ctx.ellipse(
                this.x, this.y,
                this.width  * 0.78,
                this.height * 0.78,
                0, 0, Math.PI * 2
            );
            ctx.stroke();
            ctx.restore();
        }
    }
}
