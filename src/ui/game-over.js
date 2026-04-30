/**
 * 游戏结束界面
 * ─────────────────────────────────────────────────────────────
 * 显示本局统计数据：最终分数、行驶距离、击杀数、生存时间，
 * 以及"再来一局"按钮。若刷新最高分则高亮提示。
 */
import { CONFIG } from '../config/game-config.js';

// 再来一局按钮尺寸
const BTN_W = 340;
const BTN_H = 86;

function getBtnBounds() {
    const W = CONFIG.DESIGN_WIDTH;
    const H = CONFIG.DESIGN_HEIGHT;
    return {
        x: W / 2 - BTN_W / 2,
        y: H / 2 + 170,
    };
}

/**
 * 绘制游戏结束界面
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../systems/score-system.js').ScoreSystem} score
 */
export function renderGameOver(ctx, score) {
    const W = CONFIG.DESIGN_WIDTH;
    const H = CONFIG.DESIGN_HEIGHT;

    // ── 半透明遮罩 ────────────────────────────────────
    ctx.fillStyle = 'rgba(0, 5, 20, 0.86)';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'alphabetic';

    // ── 标题 ──────────────────────────────────────────
    ctx.fillStyle   = '#ff4444';
    ctx.shadowColor = '#ff4444';
    ctx.shadowBlur  = 36;
    ctx.font        = 'bold 100px "微软雅黑", Arial';
    ctx.fillText('游 戏 结 束', W / 2, H / 2 - 150);
    ctx.shadowBlur = 0;

    // ── 数据面板背景 ──────────────────────────────────
    const panelW = 580, panelH = 230;
    const panelX = W / 2 - panelW / 2;
    const panelY = H / 2 - 90;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.beginPath();
    ctx.roundRect(panelX, panelY, panelW, panelH, 18);
    ctx.fill();

    // ── 分数（主要展示） ──────────────────────────────
    ctx.fillStyle = '#ffe066';
    ctx.font      = 'bold 58px Arial';
    ctx.fillText(`${score.getScore()} 分`, W / 2, panelY + 72);

    // ── 统计子项 ──────────────────────────────────────
    ctx.fillStyle = '#aaddff';
    ctx.font      = '30px Arial';
    ctx.fillText(`行驶距离：${score.getDistanceKm()} km`, W / 2, panelY + 122);
    ctx.fillText(`击败敌人：${score.kills} 个`, W / 2, panelY + 162);
    ctx.fillText(`生存时间：${Math.floor(score.time)} 秒`, W / 2, panelY + 202);

    // ── 最高分提示 ────────────────────────────────────
    const high = parseInt(localStorage.getItem('captainHighScore') || '0');
    if (score.getScore() > 0 && score.getScore() >= high) {
        ctx.fillStyle   = '#ffd700';
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur  = 18;
        ctx.font        = 'bold 36px "微软雅黑", Arial';
        ctx.fillText('🏆 新纪录！', W / 2, panelY + 252);
        ctx.shadowBlur = 0;
    } else if (high > 0) {
        ctx.fillStyle = '#ffcc88';
        ctx.font      = '28px Arial';
        ctx.fillText(`最高分：${high} 分`, W / 2, panelY + 252);
    }

    // ── 再来一局按钮 ──────────────────────────────────
    const btn = getBtnBounds();

    ctx.shadowColor = '#44cc88';
    ctx.shadowBlur  = 22;
    ctx.fillStyle   = '#44cc88';
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, BTN_W, BTN_H, 18);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#002211';
    ctx.font      = 'bold 42px "微软雅黑", Arial';
    ctx.fillText('再  来  一  局', W / 2, btn.y + 56);

    ctx.restore();
}

/**
 * 判断游戏坐标是否点击了"再来一局"按钮
 * @param {number} gx
 * @param {number} gy
 * @returns {boolean}
 */
export function isRestartButtonClicked(gx, gy) {
    const btn = getBtnBounds();
    return gx >= btn.x && gx <= btn.x + BTN_W &&
           gy >= btn.y && gy <= btn.y + BTN_H;
}
