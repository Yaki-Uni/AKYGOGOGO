/**
 * 计分系统
 * ─────────────────────────────────────────────────────────────
 * 负责：
 *   - 生存时间得分（每秒 +N 分）
 *   - 击杀敌人得分
 *   - 越过障碍得分
 *   - 行驶距离记录
 *   - 本地最高分（LocalStorage）
 */
import { CONFIG } from '../config/game-config.js';

export class ScoreSystem {
    constructor() {
        this.score           = 0;    // 当前总分（浮点，展示时取整）
        this.distance        = 0;    // 行驶距离（像素虚拟单位）
        this.kills           = 0;    // 击杀总数
        this.time            = 0;    // 生存时间（秒）
        this.obstaclesPassed = 0;    // 越过障碍数

        // 从 LocalStorage 读取历史最高分
        this.highScore = parseInt(localStorage.getItem('captainHighScore') || '0');
    }

    /** 每帧调用：生存得分 + 距离增加 */
    update(dt) {
        this.time     += dt;
        this.score    += CONFIG.SCORE_PER_SECOND * dt;
        this.distance += CONFIG.BG_SCROLL_SPEED  * dt;
    }

    /**
     * 记录击杀并加分
     * @param {import('../entities/enemy.js').Enemy} enemy
     */
    addKill(enemy) {
        this.kills++;
        this.score += enemy.score;
    }

    /** 越过障碍加分 */
    addObstaclePassed() {
        this.obstaclesPassed++;
        this.score += CONFIG.SCORE_PER_OBSTACLE;
    }

    /** 获取整数分数（用于 UI 显示） */
    getScore() {
        return Math.floor(this.score);
    }

    /** 获取行驶距离（km，保留一位小数） */
    getDistanceKm() {
        return (this.distance / 1000).toFixed(1);
    }

    /** 游戏结束时保存最高分到 LocalStorage */
    saveHighScore() {
        const s = this.getScore();
        if (s > this.highScore) {
            this.highScore = s;
            localStorage.setItem('captainHighScore', String(s));
        }
    }
}
