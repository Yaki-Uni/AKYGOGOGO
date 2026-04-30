/**
 * 敌方实体
 * ─────────────────────────────────────────────────────────────
 * 支持三种类型，各有不同行为：
 *
 *   'bird'    - 速度快，上下摆动，向玩家发射高速直线弹
 *   'octopus' - 速度慢，发射3路扇形散射弹
 *   'ship'    - 血量高，发射瞄准玩家的中速炮弹，显示血条
 */
import { CONFIG }      from '../config/game-config.js';
import { getImage }    from '../core/asset-loader.js';
import { EnemyBullet } from './enemy-bullet.js';

/** 各类型的基础参数映射 */
const TYPE_CFG = {
    bird: {
        width:       CONFIG.BIRD_WIDTH,
        height:      CONFIG.BIRD_HEIGHT,
        hp:          CONFIG.BIRD_HP,
        speed:       CONFIG.BIRD_SPEED,
        fireRate:    CONFIG.BIRD_FIRE_RATE,
        bulletSpeed: CONFIG.BIRD_BULLET_SPEED,
        damage:      CONFIG.BIRD_BULLET_DAMAGE,
        score:       CONFIG.BIRD_SCORE,
        color:       '#ffcc00',
        wobbleAmp:   85,
        wobbleSpeed: 2.8,
    },
    octopus: {
        width:       CONFIG.OCTOPUS_WIDTH,
        height:      CONFIG.OCTOPUS_HEIGHT,
        hp:          CONFIG.OCTOPUS_HP,
        speed:       CONFIG.OCTOPUS_SPEED,
        fireRate:    CONFIG.OCTOPUS_FIRE_RATE,
        bulletSpeed: CONFIG.OCTOPUS_BULLET_SPEED,
        damage:      CONFIG.OCTOPUS_BULLET_DAMAGE,
        score:       CONFIG.OCTOPUS_SCORE,
        color:       '#bb44ff',
        wobbleAmp:   30,
        wobbleSpeed: 1.2,
    },
    ship: {
        width:       CONFIG.SHIP_WIDTH,
        height:      CONFIG.SHIP_HEIGHT,
        hp:          CONFIG.SHIP_HP,
        speed:       CONFIG.SHIP_SPEED,
        fireRate:    CONFIG.SHIP_FIRE_RATE,
        bulletSpeed: CONFIG.SHIP_BULLET_SPEED,
        damage:      CONFIG.SHIP_BULLET_DAMAGE,
        score:       CONFIG.SHIP_SCORE,
        color:       '#ff4444',
        wobbleAmp:   18,
        wobbleSpeed: 0.7,
    },
};

export class Enemy {
    /**
     * @param {'bird'|'octopus'|'ship'} type
     * @param {number} x - 初始 X（中心）
     * @param {number} y - 初始 Y（中心）
     */
    constructor(type, x, y) {
        this.type  = type;
        const cfg  = TYPE_CFG[type];

        this.x     = x;
        this.y     = y;
        this.width  = cfg.width;
        this.height = cfg.height;
        this.maxHp  = cfg.hp;
        this.hp     = cfg.hp;
        this.speed  = cfg.speed;
        this.score  = cfg.score;
        this.color  = cfg.color;

        // 发射参数
        this.fireRate    = cfg.fireRate;
        this.bulletSpeed = cfg.bulletSpeed;
        this.damage      = cfg.damage;

        // 随机初始发射延迟，避免所有敌人同时开炮
        this.fireCooldown = cfg.fireRate * (0.3 + Math.random() * 0.7);

        // 上下摆动动画
        this.wobbleAmp   = cfg.wobbleAmp;
        this.wobbleSpeed = cfg.wobbleSpeed;
        this.baseY       = y;
        this.time        = Math.random() * Math.PI * 2;

        this.alive = true;
    }

    /**
     * 每帧更新移动和计时
     * @param {number} dt
     */
    update(dt) {
        // 向左移动
        this.x    -= this.speed * dt;
        this.time += dt;

        // 上下摆动（Bird 摆幅最大）
        this.y = this.baseY + Math.sin(this.time * this.wobbleSpeed) * this.wobbleAmp;

        // 越出左侧边界则销毁
        if (this.x < -(this.width + 60)) {
            this.alive = false;
        }

        // 发射冷却递减
        this.fireCooldown -= dt;
    }

    /**
     * 尝试发射子弹（每次调用判断是否冷却完毕）
     * @param {import('./player.js').Player} player
     * @returns {EnemyBullet[] | null}
     */
    tryFire(player) {
        if (this.fireCooldown > 0) return null;
        this.fireCooldown = this.fireRate;

        const bullets = [];

        if (this.type === 'bird') {
            // Bird：朝玩家方向发射一颗高速直线弹
            const dx  = player.x - this.x;
            const dy  = player.y - this.y;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            bullets.push(new EnemyBullet(
                this.x - this.width / 2,
                this.y,
                (dx / len) * this.bulletSpeed,
                (dy / len) * this.bulletSpeed,
                this.damage,
                '#ffdd00'
            ));

        } else if (this.type === 'octopus') {
            // Octopus：向左方发射 3 路扇形散射弹（角度间隔约 23°）
            const spreadAngles = [-0.4, 0, 0.4]; // 弧度偏移
            for (const offset of spreadAngles) {
                const angle = Math.PI + offset; // 基础朝左（π），加上扇形偏移
                bullets.push(new EnemyBullet(
                    this.x,
                    this.y,
                    Math.cos(angle) * this.bulletSpeed,
                    Math.sin(angle) * this.bulletSpeed,
                    this.damage,
                    '#dd44ff'
                ));
            }

        } else if (this.type === 'ship') {
            // Ship：瞄准玩家发射中速炮弹
            const dx  = player.x - this.x;
            const dy  = player.y - this.y;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            bullets.push(new EnemyBullet(
                this.x,
                this.y,
                (dx / len) * this.bulletSpeed,
                (dy / len) * this.bulletSpeed,
                this.damage,
                '#ff4444'
            ));
        }

        return bullets.length ? bullets : null;
    }

    render(ctx) {
        const img = getImage(this.type);

        ctx.save();

        if (img) {
            // Ship 和 Octopus 从右侧来，需要水平翻转图片朝向左
            if (this.type === 'ship' || this.type === 'bird') {
                ctx.translate(this.x, this.y);
                ctx.scale(-1, 1); // 水平翻转
                ctx.drawImage(img, -this.width / 2, -this.height / 2, this.width, this.height);
            } else {
                ctx.drawImage(img, this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
            }
        } else {
            // 占位：彩色椭圆
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.ellipse(this.x, this.y, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();

        // 血量条（仅对 HP > 2 的敌人显示，即 Octopus & Ship）
        if (this.maxHp > 2) {
            const bw = this.width;
            const bh = 8;
            const bx = this.x - bw / 2;
            const by = this.y - this.height / 2 - 14;

            ctx.fillStyle = '#333';
            ctx.fillRect(bx, by, bw, bh);

            const ratio = Math.max(0, this.hp / this.maxHp);
            ctx.fillStyle = ratio > 0.5 ? '#44dd44' : ratio > 0.25 ? '#ffcc00' : '#ff3333';
            ctx.fillRect(bx, by, bw * ratio, bh);

            ctx.strokeStyle = '#ffffff44';
            ctx.lineWidth = 1;
            ctx.strokeRect(bx, by, bw, bh);
        }
    }
}
