/**
 * 道具拾取物实体
 * ─────────────────────────────────────────────────────────────
 * 支持三种类型：
 *   'heart'  - 加血
 *   'shield' - 护盾（5秒免伤）
 *   'bullet' - 加火力（提升火力等级）
 *
 * 道具带有上下浮动动画和发光光晕，便于玩家识别。
 */
import { CONFIG }   from '../config/game-config.js';
import { getImage } from '../core/asset-loader.js';

/** 各类型道具的占位颜色（无图片时使用） */
const FALLBACK_COLOR = {
    heart:  '#ff4466',
    shield: '#44aaff',
    bullet: '#ffaa00',
};

export class Pickup {
    /**
     * @param {number} x    - 初始 X（中心）
     * @param {number} y    - 初始 Y（中心）
     * @param {string} type - 'heart' | 'shield' | 'bullet'
     */
    constructor(x, y, type) {
        this.x      = x;
        this.y      = y;
        this.type   = type;
        this.width  = CONFIG.PICKUP_WIDTH;
        this.height = CONFIG.PICKUP_HEIGHT;
        this.speed  = CONFIG.PICKUP_SPEED;
        this.alive  = true;

        // 浮动动画参数
        this.baseY      = y;
        this.floatTime  = Math.random() * Math.PI * 2;  // 随机初相位，避免所有道具同步
        this.floatSpeed = 1.8 + Math.random() * 0.8;    // 浮动速度
        this.floatAmp   = 14;                            // 浮动幅度（px）
    }

    update(dt) {
        // 向左平移
        this.x -= this.speed * dt;
        // 上下浮动
        this.floatTime += dt * this.floatSpeed;
        this.y = this.baseY + Math.sin(this.floatTime) * this.floatAmp;
        // 移出左侧则销毁
        if (this.x < -this.width) {
            this.alive = false;
        }
    }

    render(ctx) {
        const img   = getImage(this.type);
        const color = FALLBACK_COLOR[this.type] || '#ffffff';

        ctx.save();
        // 发光光晕效果
        ctx.shadowColor = color;
        ctx.shadowBlur  = 22;

        if (img) {
            ctx.drawImage(
                img,
                this.x - this.width  / 2,
                this.y - this.height / 2,
                this.width,
                this.height
            );
        } else {
            // 占位：带光晕的彩色圆形
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.shadowBlur = 0;
        ctx.restore();
    }
}
