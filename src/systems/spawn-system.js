/**
 * 生成系统
 * ─────────────────────────────────────────────────────────────
 * 负责根据计时器和难度等级，在右侧随机生成：
 *   - 敌人（Bird / Octopus / Ship，随难度调整类型比例）
 *   - 障碍物（礁石）
 *   - 道具（加血 / 护盾 / 加火力）
 */
import { CONFIG }   from '../config/game-config.js';
import { Enemy }    from '../entities/enemy.js';
import { Obstacle } from '../entities/obstacle.js';
import { Pickup }   from '../entities/pickup.js';

/** 敌人类型列表 */
const ENEMY_TYPES  = ['bird', 'octopus', 'ship'];
/** 道具类型列表 */
const PICKUP_TYPES = ['heart', 'shield', 'bullet'];

export class SpawnSystem {
    /**
     * @param {import('../core/game.js').Game} game
     */
    constructor(game) {
        this.game = game;

        // 各类对象的生成计时器（初始值稍大，给玩家一点适应时间）
        this.enemyTimer    = 2.0;
        this.obstacleTimer = 3.0;
        this.pickupTimer   = CONFIG.SPAWN_PICKUP_INTERVAL;
    }

    /** 每帧更新计时器并按需生成 */
    update(dt) {
        const diff = this.game.difficultySystem;

        // ── 生成敌人 ──────────────────────────────────────
        this.enemyTimer -= dt;
        if (this.enemyTimer <= 0) {
            this._spawnEnemy();
            this.enemyTimer = diff.getSpawnInterval(CONFIG.SPAWN_ENEMY_INTERVAL);
        }

        // ── 生成障碍物 ────────────────────────────────────
        this.obstacleTimer -= dt;
        if (this.obstacleTimer <= 0) {
            this._spawnObstacle();
            this.obstacleTimer = diff.getSpawnInterval(CONFIG.SPAWN_OBSTACLE_INTERVAL);
        }

        // ── 生成道具（道具间隔不受难度影响，保持稳定） ──────
        this.pickupTimer -= dt;
        if (this.pickupTimer <= 0) {
            this._spawnPickup();
            this.pickupTimer = CONFIG.SPAWN_PICKUP_INTERVAL;
        }
    }

    /**
     * 获取随机 Y 坐标（保留上下边距，避免出生在边缘外）
     * @param {number} [margin=90]
     */
    _randomY(margin = 90) {
        return margin + Math.random() * (CONFIG.DESIGN_HEIGHT - margin * 2);
    }

    /** 生成随机类型的敌人 */
    _spawnEnemy() {
        const diff = this.game.difficultySystem;
        const r    = Math.random();

        // 早期以 Bird 为主，后期三种类型均等出现
        let type;
        if (diff.level < 1.4) {
            type = r < 0.60 ? 'bird' : (r < 0.85 ? 'octopus' : 'ship');
        } else if (diff.level < 1.9) {
            type = r < 0.40 ? 'bird' : (r < 0.72 ? 'octopus' : 'ship');
        } else {
            type = r < 0.34 ? 'bird' : (r < 0.67 ? 'octopus' : 'ship');
        }

        const x     = CONFIG.DESIGN_WIDTH + CONFIG.ENEMY_SPAWN_MARGIN;
        const y     = this._randomY();
        const enemy = new Enemy(type, x, y);

        // 应用难度速度加成
        enemy.speed  = diff.getEnemySpeed(enemy.speed);
        enemy.baseY  = y; // 摆动基准需同步更新

        this.game.enemies.push(enemy);
    }

    /** 生成礁石障碍物 */
    _spawnObstacle() {
        const x = CONFIG.DESIGN_WIDTH + 60;
        const y = this._randomY(100);
        this.game.obstacles.push(new Obstacle(x, y));
    }

    /** 生成随机道具（加血概率最高，护盾和加火力较少） */
    _spawnPickup() {
        const r = Math.random();
        let type;
        if      (r < 0.45) type = 'heart';   // 45% 概率加血
        else if (r < 0.70) type = 'shield';  // 25% 概率护盾
        else               type = 'bullet';  // 30% 概率加火力

        const x = CONFIG.DESIGN_WIDTH + 60;
        const y = this._randomY();
        this.game.pickups.push(new Pickup(x, y, type));
    }
}
