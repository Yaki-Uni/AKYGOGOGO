/**
 * 礁石障碍物实体
 * ─────────────────────────────────────────────────────────────
 * 从右侧刷出，向左移动，碰到玩家造成伤害。
 * 带有轻微随机旋转，使外观更自然。
 */
import { CONFIG }   from '../config/game-config.js';
import { getImage } from '../core/asset-loader.js';

export class Obstacle {
    /**
     * @param {number} x - 初始 X（中心）
     * @param {number} y - 初始 Y（中心）
     */
    constructor(x, y) {
        this.x      = x;
        this.y      = y;
        this.width  = CONFIG.OBSTACLE_WIDTH;
        this.height = CONFIG.OBSTACLE_HEIGHT;
        this.speed  = CONFIG.OBSTACLE_SPEED;
        this.alive  = true;

        /** 是否已被玩家越过（用于计分，每个障碍只计一次） */
        this.passed = false;

        /** 固定旋转角度，每次生成随机 */
        this.rotation = (Math.random() - 0.5) * 0.8;
    }

    update(dt) {
        this.x -= this.speed * dt;

        // 移出左侧边界后销毁
        if (this.x < -this.width) {
            this.alive = false;
        }
    }

    render(ctx) {
        const img = getImage('stone');

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        if (img) {
            ctx.drawImage(
                img,
                -this.width  / 2,
                -this.height / 2,
                this.width,
                this.height
            );
        } else {
            // 占位：灰色多边形礁石
            ctx.fillStyle   = '#7a7a8a';
            ctx.strokeStyle = '#404050';
            ctx.lineWidth   = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        ctx.restore();
    }
}
