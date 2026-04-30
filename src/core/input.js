/**
 * 输入处理模块
 * ─────────────────────────────────────────────────────────────
 * 同时支持：
 *   - 触屏拖拽（手机端主要操作方式）
 *   - 鼠标拖拽（桌面端）
 *   - 键盘方向键 / WASD（桌面端辅助）
 *
 * 所有坐标会自动从屏幕空间映射到游戏设计分辨率空间，
 * 外部代码可直接使用 input.dragX / input.dragY，无需关心缩放。
 */
import { CONFIG } from '../config/game-config.js';

export class Input {
    /**
     * @param {HTMLCanvasElement} canvas - 监听事件的目标 Canvas
     */
    constructor(canvas) {
        this.canvas = canvas;

        /** 当前拖拽目标的游戏坐标 */
        this.dragX = CONFIG.PLAYER_START_X;
        this.dragY = CONFIG.PLAYER_START_Y;

        /** 是否正在拖拽 */
        this.isDragging = false;

        /** 键盘按键状态表 */
        this.keys = {};

        this._bindEvents();
    }

    /**
     * 将浏览器屏幕坐标转换为游戏设计分辨率坐标
     * 需要考虑 Canvas 的 CSS 缩放和偏移
     */
    _toGameCoords(clientX, clientY) {
        const rect   = this.canvas.getBoundingClientRect();
        const scaleX = CONFIG.DESIGN_WIDTH  / rect.width;
        const scaleY = CONFIG.DESIGN_HEIGHT / rect.height;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top)  * scaleY,
        };
    }

    _bindEvents() {
        const c = this.canvas;

        // ── 触屏事件 ──────────────────────────────────────────
        // passive: false 是必须的，否则无法调用 preventDefault()
        c.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const t   = e.touches[0];
            const pos = this._toGameCoords(t.clientX, t.clientY);
            this.dragX      = pos.x;
            this.dragY      = pos.y;
            this.isDragging = true;
        }, { passive: false });

        c.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const t   = e.touches[0];
            const pos = this._toGameCoords(t.clientX, t.clientY);
            this.dragX = pos.x;
            this.dragY = pos.y;
        }, { passive: false });

        c.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.isDragging = false;
        }, { passive: false });

        // ── 鼠标事件（桌面端） ────────────────────────────────
        c.addEventListener('mousedown', (e) => {
            const pos = this._toGameCoords(e.clientX, e.clientY);
            this.dragX      = pos.x;
            this.dragY      = pos.y;
            this.isDragging = true;
        });

        // mousemove 监听在 window 上，防止鼠标移出 Canvas 后丢失追踪
        window.addEventListener('mousemove', (e) => {
            if (!this.isDragging) return;
            const pos = this._toGameCoords(e.clientX, e.clientY);
            this.dragX = pos.x;
            this.dragY = pos.y;
        });

        window.addEventListener('mouseup', () => {
            this.isDragging = false;
        });

        // ── 键盘事件（桌面端辅助控制） ────────────────────────
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            // 防止方向键滚动页面
            if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
}
