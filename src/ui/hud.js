/**
 * HUD（游戏内抬头显示）
 * ─────────────────────────────────────────────────────────────
 * 绘制游戏运行中的实时信息：
 *   左上：游戏标题 + 血条
 *   右上：分数 / 距离 / 时间
 *   左下：火力等级（含倒计时）
 *   左下（护盾激活时）：护盾倒计时
 */
import { CONFIG }  from '../config/game-config.js';
import { VERSION } from '../config/version.js';

/**
 * 绘制 HUD
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../entities/player.js').Player} player
 * @param {import('../systems/score-system.js').ScoreSystem} score
 */
export function renderHUD(ctx, player, score) {
    const W = CONFIG.DESIGN_WIDTH;
    const H = CONFIG.DESIGN_HEIGHT;

    ctx.save();
    ctx.textBaseline = 'alphabetic';

    // ══════════════════════════════════════════════════
    // 左上区域：标题 + 血条
    // ══════════════════════════════════════════════════
    // 半透明背景板
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    roundRect(ctx, 10, 10, 272, 96, 10);
    ctx.fill();

    // 游戏名称
    ctx.fillStyle = '#ffe066';
    ctx.font      = 'bold 28px "微软雅黑", "PingFang SC", Arial';
    ctx.fillText('⚓ 船长向前冲', 20, 44);

    // 血条背景
    const hpBarX = 14, hpBarY = 54, hpBarW = 260, hpBarH = 22;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(hpBarX, hpBarY, hpBarW, hpBarH);

    // 血条前景（颜色随血量变化）
    const hpRatio = Math.max(0, player.hp / player.maxHp);
    const hpColor = hpRatio > 0.5 ? '#44dd44'
                  : hpRatio > 0.25 ? '#ffcc00'
                  : '#ff3333';
    ctx.fillStyle = hpColor;
    ctx.fillRect(hpBarX, hpBarY, hpBarW * hpRatio, hpBarH);

    // 血条边框
    ctx.strokeStyle = '#ffffff55';
    ctx.lineWidth   = 1;
    ctx.strokeRect(hpBarX, hpBarY, hpBarW, hpBarH);

    // 血量文字
    ctx.fillStyle = '#fff';
    ctx.font      = 'bold 13px Arial';
    ctx.fillText(`HP  ${Math.ceil(player.hp)} / ${player.maxHp}`, hpBarX + 6, hpBarY + 15);

    // ══════════════════════════════════════════════════
    // 右上区域：分数 / 距离 / 时间
    // ══════════════════════════════════════════════════
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    roundRect(ctx, W - 286, 10, 276, 96, 10);
    ctx.fill();

    ctx.textAlign = 'right';

    ctx.fillStyle = '#ffe066';
    ctx.font      = 'bold 22px Arial';
    ctx.fillText(`分数  ${score.getScore()}`, W - 16, 40);

    ctx.fillStyle = '#aaddff';
    ctx.font      = '19px Arial';
    ctx.fillText(`距离  ${score.getDistanceKm()} km`, W - 16, 66);

    ctx.fillStyle = '#ffccaa';
    ctx.font      = '19px Arial';
    ctx.fillText(`时间  ${Math.floor(score.time)} 秒`, W - 16, 92);

    ctx.textAlign = 'left';

    // ══════════════════════════════════════════════════
    // 左下区域：火力等级
    // ══════════════════════════════════════════════════
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    roundRect(ctx, 10, H - 64, 210, 54, 10);
    ctx.fill();

    ctx.fillStyle = '#ffaa00';
    ctx.font      = 'bold 20px "微软雅黑", Arial';
    ctx.fillText(
        `🔥 火力  ${'★'.repeat(player.fireLevel)}${'☆'.repeat(CONFIG.MAX_FIRE_LEVEL - player.fireLevel)}`,
        18, H - 34
    );

    // 加火力倒计时
    if (player.firePowerTime > 0) {
        ctx.fillStyle = '#ffdd88';
        ctx.font      = '14px Arial';
        ctx.fillText(`${player.firePowerTime.toFixed(1)} s`, 18, H - 14);
    }

    // ══════════════════════════════════════════════════
    // 护盾状态（有护盾时显示在火力右侧）
    // ══════════════════════════════════════════════════
    if (player.shieldTime > 0) {
        ctx.fillStyle = 'rgba(0, 60, 180, 0.50)';
        roundRect(ctx, 228, H - 64, 210, 54, 10);
        ctx.fill();

        ctx.fillStyle = '#88ccff';
        ctx.font      = 'bold 20px "微软雅黑", Arial';
        ctx.fillText(`🛡 护盾  ${player.shieldTime.toFixed(1)} s`, 236, H - 34);
    }

    // 右下：版本号（小字）
    ctx.textAlign    = 'right';
    ctx.fillStyle    = 'rgba(255,255,255,0.22)';
    ctx.font         = '16px Arial';
    ctx.fillText(`v${VERSION}`, W - 10, H - 8);

    ctx.restore();
}

/** 辅助：绘制圆角矩形路径 */
function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
}
