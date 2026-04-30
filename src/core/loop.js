/**
 * 游戏循环模块
 * ─────────────────────────────────────────────────────────────
 * 使用 requestAnimationFrame 驱动主循环。
 * 对 dt（帧间隔时间）做上限限制，避免切换标签页后返回时出现大跳帧。
 */

/** 单帧最大时间增量（秒）。超过此值的 dt 会被截断，防止物理异常 */
const MAX_DT = 0.05;

/**
 * 启动游戏主循环
 * @param {import('./game.js').Game} game - 游戏实例
 */
export function startLoop(game) {
    let lastTime = null;

    function frame(timestamp) {
        // 第一帧初始化时间基准
        if (lastTime === null) {
            lastTime = timestamp;
        }

        // 计算时间增量（ms → s），并限制最大值
        const dt = Math.min((timestamp - lastTime) / 1000, MAX_DT);
        lastTime = timestamp;

        // 更新逻辑 & 渲染
        game.update(dt);
        game.render();

        requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
}
