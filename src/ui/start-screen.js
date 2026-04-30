/**
 * 开始界面
 * ─────────────────────────────────────────────────────────────
 * 显示游戏标题、操作说明、"开始游戏"按钮和历史最高分。
 * 背景使用游戏背景图（无图则用渐变色）。
 */
import { CONFIG }   from '../config/game-config.js';
import { getImage } from '../core/asset-loader.js';
import { VERSION }  from '../config/version.js';

// 开始按钮区域（游戏坐标系）
const BTN_W = 320;
const BTN_H = 86;

function getBtnBounds() {
    const W = CONFIG.DESIGN_WIDTH;
    const H = CONFIG.DESIGN_HEIGHT;
    return {
        x: W / 2 - BTN_W / 2,
        y: H / 2 + 120,
    };
}

/**
 * 绘制开始界面
 * @param {CanvasRenderingContext2D} ctx
 */
export function renderStartScreen(ctx) {
    const W = CONFIG.DESIGN_WIDTH;
    const H = CONFIG.DESIGN_HEIGHT;

    // ── 背景 ──────────────────────────────────────────
    const bg = getImage('background');
    if (bg) {
        ctx.drawImage(bg, 0, 0, W, H);
        ctx.fillStyle = 'rgba(0, 10, 30, 0.60)';
        ctx.fillRect(0, 0, W, H);
    } else {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, '#001833');
        grad.addColorStop(1, '#004466');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
    }

    ctx.save();
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'alphabetic';

    // ── 游戏标题 ──────────────────────────────────────
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur  = 36;
    ctx.fillStyle   = '#ffe066';
    ctx.font        = 'bold 118px "微软雅黑", "PingFang SC", Arial';
    ctx.fillText('⚓ 船长向前冲', W / 2, H / 2 - 60);
    ctx.shadowBlur = 0;

    // ── 副标题 / 操作说明 ─────────────────────────────
    ctx.fillStyle = '#cceeff';
    ctx.font      = '36px "微软雅黑", Arial';
    ctx.fillText('触屏拖拽 · 鼠标拖拽 控制舰船', W / 2, H / 2 + 18);

    ctx.fillStyle = '#88aacc';
    ctx.font      = '28px Arial';
    ctx.fillText('自动前进  自动射击  躲避怪物  收集道具', W / 2, H / 2 + 65);

    // ── 开始按钮 ──────────────────────────────────────
    const btn = getBtnBounds();

    ctx.shadowColor = '#ffe066';
    ctx.shadowBlur  = 24;
    ctx.fillStyle   = '#ffe066';
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, BTN_W, BTN_H, 18);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#002233';
    ctx.font      = 'bold 42px "微软雅黑", Arial';
    ctx.fillText('开  始  游  戏', W / 2, btn.y + 56);

    // ── 最高分 ────────────────────────────────────────
    const high = parseInt(localStorage.getItem('captainHighScore') || '0');
    if (high > 0) {
        ctx.fillStyle = '#ffcc88';
        ctx.font      = '30px "微软雅黑", Arial';
        ctx.fillText(`🏆 最高分：${high} 分`, W / 2, btn.y + 130);
    }

    // ── 版本号 ────────────────────────────────────────
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.font      = '20px Arial';
    ctx.fillText(`v${VERSION}`, W - 16, H - 12);

    ctx.restore();
}

/**
 * 判断游戏坐标是否点击了"开始游戏"按钮
 * @param {number} gx - 游戏 X
 * @param {number} gy - 游戏 Y
 * @returns {boolean}
 */
export function isStartButtonClicked(gx, gy) {
    const btn = getBtnBounds();
    return gx >= btn.x && gx <= btn.x + BTN_W &&
           gy >= btn.y && gy <= btn.y + BTN_H;
}
