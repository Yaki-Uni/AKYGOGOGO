/**
 * 敌方子弹实体
 * ─────────────────────────────────────────────────────────────
 * 由各种敌人发射，支持任意方向飞行，超出画布后销毁。
 */
import { CONFIG } from '../config/game-config.js';

export class EnemyBullet {
    /**
     * @param {number} x      - 初始 X（中心）
     * @param {number} y      - 初始 Y（中心）
     * @param {number} vx     - X 速度（px/s）
     * @param {number} vy     - Y 速度（px/s）
     * @param {number} damage - 碰撞伤害值
     * @param {string} color  - 子弹颜色（CSS 颜色字符串）
     */
    constructor(x, y, vx, vy, damage, color = '#ff4400') {
        this.x      = x;
        this.y      = y;
        this.vx     = vx;
        this.vy     = vy;
        this.damage = damage;
        this.width  = 22;
        this.height = 22;
        this.color  = color;
        this.alive  = true;
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // 超出扩展边界后销毁（留一点余量，避免边缘闪烁）
        if (
            this.x < -120 ||
            this.x > CONFIG.DESIGN_WIDTH  + 120 ||
            this.y < -120 ||
            this.y > CONFIG.DESIGN_HEIGHT + 120
        ) {
            this.alive = false;
        }
    }

    /** 渲染为彩色发光圆形 */
    render(ctx) {
        ctx.save();
        ctx.fillStyle   = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur  = 12;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        // 内部高亮点，增强视觉层次
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        ctx.arc(this.x - 2, this.y - 2, this.width / 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();
    }
}
