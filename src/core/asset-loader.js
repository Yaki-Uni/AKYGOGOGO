/**
 * 资源加载器
 * ─────────────────────────────────────────────────────────────
 * 负责预加载所有图片资源，并提供统一的访问接口。
 * 加载失败时返回 null，不抛异常，业务代码应做好占位降级处理。
 */

/** 图片缓存表（key → HTMLImageElement | null） */
const imageCache = {};

/**
 * 图片资源定义
 * key  : 业务代码中使用的标识符
 * path : 相对于 index.html 的路径
 */
const IMAGE_DEFS = {
    background: 'Icon/Background.png',
    player:     'Icon/Character.png',
    bullet:     'Icon/Bullet.png',
    shield:     'Icon/Shield.png',
    stone:      'Icon/Stone.png',
    heart:      'Icon/Heart.png',
    bird:       'Icon/Bird.png',
    octopus:    'Icon/Octopus.png',
    ship:       'Icon/Ship.png',
};

/**
 * 加载单张图片（Promise 封装）
 * 失败时 resolve(null)，不 reject，保证 Promise.all 不中断
 */
function loadImage(key, src) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            imageCache[key] = img;
            resolve(img);
        };
        img.onerror = () => {
            console.warn(`[AssetLoader] 图片加载失败: ${src}，游戏将使用占位图形`);
            imageCache[key] = null;
            resolve(null);
        };
        img.src = src;
    });
}

/**
 * 预加载全部图片资源
 * 在游戏启动前调用，确保所有资源就绪
 */
export async function loadAllAssets() {
    const tasks = Object.entries(IMAGE_DEFS).map(([key, src]) => loadImage(key, src));
    await Promise.all(tasks);
    console.log('[AssetLoader] 全部资源加载完毕');
}

/**
 * 获取已加载的图片
 * @param {string} key - 资源标识符
 * @returns {HTMLImageElement | null}
 */
export function getImage(key) {
    return imageCache[key] ?? null;
}
