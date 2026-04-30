/**
 * 碰撞检测模块
 * ─────────────────────────────────────────────────────────────
 * 采用 AABB（轴对齐矩形）算法。
 * 所有实体的 x, y 均为 中心点 坐标，width/height 为整体尺寸。
 */

/**
 * 判断两个实体是否碰撞
 * @param {Object} a        - 实体 A，需含 x, y, width, height
 * @param {Object} b        - 实体 B，需含 x, y, width, height
 * @param {number} [shrink] - 碰撞盒缩小系数（< 1 更宽松，避免视觉上"刚擦边"就扣血）
 * @returns {boolean}
 */
export function collides(a, b, shrink = 0.72) {
    const hw_a = (a.width  * shrink) / 2;
    const hh_a = (a.height * shrink) / 2;
    const hw_b = (b.width  * shrink) / 2;
    const hh_b = (b.height * shrink) / 2;

    return (
        Math.abs(a.x - b.x) < hw_a + hw_b &&
        Math.abs(a.y - b.y) < hh_a + hh_b
    );
}
