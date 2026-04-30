/**
 * 程序入口
 * ─────────────────────────────────────────────────────────────
 * 负责：
 *   1. 获取并配置 Canvas（设置内部分辨率）
 *   2. 注册自适应缩放逻辑（等比缩放 + 黑边填充）
 *   3. 预加载全部图片资源
 *   4. 创建 Game 实例并启动主循环
 */
import { loadAllAssets } from './core/asset-loader.js';
import { Game }          from './core/game.js';
import { startLoop }     from './core/loop.js';
import { CONFIG }        from './config/game-config.js';
import { VERSION }       from './config/version.js';

console.log(`🚢 船长向前冲 v${VERSION} 正在初始化...`);

// ── 获取 Canvas ────────────────────────────────────────────────
const canvas = document.getElementById('game-canvas');

// 设置 Canvas 内部像素分辨率为设计分辨率（不随 CSS 缩放改变）
canvas.width  = CONFIG.DESIGN_WIDTH;
canvas.height = CONFIG.DESIGN_HEIGHT;

// ── 自适应缩放 ─────────────────────────────────────────────────
/**
 * 计算并应用 Canvas 的 CSS 缩放：
 *   - 保持宽高比（等比缩放）
 *   - 超出区域用黑色背景填充（由 CSS 保证）
 *   - 使用 window.innerHeight 而非 100vh，为移动端地址栏留出实际高度
 */
function resizeCanvas() {
    const dw = CONFIG.DESIGN_WIDTH;
    const dh = CONFIG.DESIGN_HEIGHT;

    const winW = window.innerWidth;
    const winH = window.innerHeight;

    // 计算同时满足宽高限制的最大等比缩放系数
    const scale = Math.min(winW / dw, winH / dh);

    const displayW = dw * scale;
    const displayH = dh * scale;

    // 通过 CSS 属性缩放，内部 canvas.width/height 保持不变
    canvas.style.width  = `${displayW}px`;
    canvas.style.height = `${displayH}px`;
    // 居中对齐（配合 CSS position:absolute）
    canvas.style.left   = `${(winW - displayW) / 2}px`;
    canvas.style.top    = `${(winH - displayH) / 2}px`;
}

resizeCanvas();

// 窗口大小变化时重新计算（旋转屏幕、折叠屏等场景）
window.addEventListener('resize', resizeCanvas);

// 移动端横竖屏切换时延迟重算（浏览器需要一帧完成布局调整）
window.addEventListener('orientationchange', () => {
    setTimeout(resizeCanvas, 250);
});

// ── 加载资源 & 启动游戏 ────────────────────────────────────────
(async () => {
    try {
        // 预加载所有图片（失败的图片会优雅降级，不会中断启动）
        await loadAllAssets();

        const game = new Game(canvas);
        game.init();
        startLoop(game);

        console.log('🚢 游戏启动成功！');
    } catch (err) {
        console.error('❌ 游戏初始化失败:', err);
    }
})();
