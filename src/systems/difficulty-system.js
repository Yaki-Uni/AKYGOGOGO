/**
 * 难度系统
 * ─────────────────────────────────────────────────────────────
 * 随游戏时间线性提升难度倍率，影响：
 *   - 敌人生成频率
 *   - 障碍生成频率
 *   - 敌人移动速度
 *
 * 难度在 DIFFICULTY_RAMP_TIME 秒内从 1 线性增长到 DIFFICULTY_MAX_MULTI。
 * 前期增长缓慢，让新玩家有适应时间。
 */
import { CONFIG } from '../config/game-config.js';

export class DifficultySystem {
    constructor() {
        this.time  = 0;   // 已流逝时间（秒）
        this.level = 1;   // 当前难度等级（1.0 ~ DIFFICULTY_MAX_MULTI）
    }

    /** 每帧更新难度等级 */
    update(dt) {
        this.time += dt;

        // 线性插值：t=0 时 level=1，t=RAMP_TIME 时 level=MAX_MULTI
        const t = Math.min(this.time / CONFIG.DIFFICULTY_RAMP_TIME, 1);
        this.level = 1 + (CONFIG.DIFFICULTY_MAX_MULTI - 1) * t;
    }

    /**
     * 根据难度调整生成间隔（难度越高，间隔越短）
     * @param {number} baseInterval - 基础生成间隔（秒）
     * @returns {number} 调整后的间隔（秒）
     */
    getSpawnInterval(baseInterval) {
        return Math.max(
            baseInterval / this.level,
            CONFIG.DIFFICULTY_MIN_SPAWN_INTERVAL
        );
    }

    /**
     * 根据难度调整敌人速度（难度越高，速度越快）
     * @param {number} baseSpeed - 基础速度
     * @returns {number} 调整后速度
     */
    getEnemySpeed(baseSpeed) {
        // 速度增幅比 level 更平缓，避免后期太夸张
        return baseSpeed * (1 + (this.level - 1) * 0.28);
    }
}
