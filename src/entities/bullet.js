/**
 * 玩家子弹实体
 * ─────────────────────────────────────────────────────────────
 * 由玩家飞船自动发射，向右飞行，超出画布后自动销毁。
 * 支持多火力轨道（通过 vy 参数实现斜向子弹）。
 */
import { CONFIG }   from '../config/game-config.js';
import { getImage } from '../core/asset-loader.js';

export class Bullet {
    /**
     * @param {number} x  - 初始 X 坐标（中心点）
     * @param {number} y  - 初始 Y 坐标（中心点）
     * @param {number} vx - X 方向速度（px/s），默认向右
     * @param {number} vy - Y 方向速度（px/s），默认 0（水平直线）
     */
    constructor(x, y, vx = CONFIG.PLAYER_BULLET_SPEED, vy = 0) {
        this.x      = x;
        this.y      = y;
        this.vx     = vx;
        this.vy     = vy;
        this.width  = CONFIG.PLAYER_BULLET_WIDTH;
        this.height = CONFIG.PLAYER_BULLET_HEIGHT;
        this.damage = CONFIG.PLAYER_BULLET_DAMAGE;
        this.alive  = true;
    }

    /** 每帧更新位置，超出画布则销毁 */
    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        if (
            this.x > CONFIG.DESIGN_WIDTH + 60 ||
            this.x < -60 ||
            this.y < -60 ||
            this.y > CONFIG.DESIGN_HEIGHT + 60
        ) {
            this.alive = false;
        }
    }

    /** 渲染子弹，无图片时使用青色发光矩形占位 */
    render(ctx) {
        const img = getImage('bullet');
        if (img) {
            ctx.drawImage(
                img,
                this.x - this.width  / 2,
                this.y - this.height / 2,
                this.width,
                this.height
            );
        } else {
            // 占位：青色发光胶囊形
            ctx.save();
            ctx.fillStyle   = '#00eeff';
            ctx.shadowColor = '#00eeff';
            ctx.shadowBlur  = 10;
            ctx.beginPath();
            ctx.roundRect(
                this.x - this.width  / 2,
                this.y - this.height / 2,
                this.width,
                this.height,
                this.height / 2
            );
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.restore();
        }
    }
}
