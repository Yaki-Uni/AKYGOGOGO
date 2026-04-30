/**
 * 道具效果系统
 * ─────────────────────────────────────────────────────────────
 * 集中处理玩家拾取道具后的效果应用，
 * 将道具类型与效果逻辑解耦，便于后续扩展新道具。
 */
import { CONFIG } from '../config/game-config.js';

export class PowerupSystem {
    /**
     * @param {import('../core/game.js').Game} game
     */
    constructor(game) {
        this.game = game;
    }

    /**
     * 应用道具效果到玩家
     * @param {import('../entities/pickup.js').Pickup} pickup
     */
    apply(pickup) {
        const player = this.game.player;

        switch (pickup.type) {
            case 'heart':
                // 恢复血量，不超过上限
                player.hp = Math.min(player.maxHp, player.hp + CONFIG.HEART_HEAL);
                break;

            case 'shield':
                // 激活/刷新护盾时间
                player.shieldTime = CONFIG.SHIELD_DURATION;
                break;

            case 'bullet':
                // 提升火力等级（上限为 MAX_FIRE_LEVEL），并刷新持续时间
                if (player.fireLevel < CONFIG.MAX_FIRE_LEVEL) {
                    player.fireLevel++;
                }
                // 每次拾取都重置持续时间，避免快速连续拾取白费
                player.firePowerTime = CONFIG.FIRE_POWER_DURATION;
                break;

            default:
                console.warn(`[PowerupSystem] 未知道具类型: ${pickup.type}`);
        }
    }
}
