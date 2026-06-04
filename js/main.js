/**
 * 校园360全景漫游 - 主逻辑
 * 基于 A-Frame (Three.js) 实现
 */

// =============================================
// ★★★ 场景配置 - 在此修改你的场景数据 ★★★
// =============================================
const SCENES = [
    {
        id: "scene01",
        name: "行政楼",
        image: "assets/scene01.jpg",
        description: "校园行政楼，庄重大气，是学校行政办公的核心建筑，也是本次漫游的起点。",
        rotation: "0 0 0",
        hotspots: [
            { label: "前往图书馆", targetScene: 1, position: "0 0 -5", rotation: "0 0 0" }
        ]
    },
    {
        id: "scene02",
        name: "图书馆",
        image: "assets/scene02.jpg",
        description: "校园图书馆，藏书丰富，环境安静舒适，是师生阅读学习的理想场所。",
        rotation: "0 0 0",
        hotspots: [
            { label: "返回行政楼", targetScene: 0, position: "0 0 5", rotation: "0 180 0" },
            { label: "前往综合楼", targetScene: 2, position: "0 0 -5", rotation: "0 0 0" }
        ]
    },
    {
        id: "scene03",
        name: "综合楼",
        image: "assets/scene03.jpg",
        description: "校园综合楼，集实验、办公、会议等多功能于一体，是学校重要的综合性建筑。",
        rotation: "0 0 0",
        hotspots: [
            { label: "返回图书馆", targetScene: 1, position: "0 0 5", rotation: "0 180 0" },
            { label: "前往教学楼", targetScene: 3, position: "0 0 -5", rotation: "0 0 0" }
        ]
    },
    {
        id: "scene04",
        name: "教学楼",
        image: "assets/scene04.jpg",
        description: "校园教学楼，宽敞明亮的教室配备现代化教学设备，是日常教学活动的主要场所。",
        rotation: "0 0 0",
        hotspots: [
            { label: "返回综合楼", targetScene: 2, position: "0 0 5", rotation: "0 180 0" },
            { label: "前往三鉴湖", targetScene: 4, position: "0 0 -5", rotation: "0 0 0" }
        ]
    },
    {
        id: "scene05",
        name: "三鉴湖",
        image: "assets/scene05.jpg",
        description: "校园三鉴湖，碧波荡漾，湖畔垂柳依依，是师生休憩散步的优美去处，也是本次漫游的终点。",
        rotation: "0 0 0",
        hotspots: [
            { label: "返回教学楼", targetScene: 3, position: "0 0 5", rotation: "0 180 0" }
        ]
    }
];

// =============================================
// 全局变量
// =============================================
let currentSceneIndex = 0;
let isTransitioning = false;
let musicPlaying = false;
let visitedScenes = new Set([0]); // 记录已访问的场景
let currentHotspots = []; // 当前场景热点数据

// DOM 引用
const panoSky = document.getElementById("panoSky");
const hotspotContainer = document.getElementById("hotspotContainer");
const hotspotLabelsContainer = document.getElementById("hotspotLabelsContainer");
const sceneLabel = document.getElementById("sceneLabel");
const thumbnailStrip = document.getElementById("thumbnailStrip");
const transitionOverlay = document.getElementById("transitionOverlay");
const controlHint = document.getElementById("controlHint");
const infoTitle = document.getElementById("infoTitle");
const infoBody = document.getElementById("infoBody");
const bgMusic = document.getElementById("bgMusic");
const musicBtn = document.getElementById("musicBtn");

// 路线导航中各节点的X坐标（与SVG对应）
const NODE_X_POSITIONS = [30, 75, 120, 165, 200];

// =============================================
// 初始化
// =============================================
document.querySelector("a-scene").addEventListener("loaded", function () {
    initThumbnails();
    goToScene(0, false);

    // 启动标签位置追踪
    requestAnimationFrame(tickLabels);

    // 5秒后隐藏操作提示
    setTimeout(() => {
        controlHint.style.opacity = "0";
    }, 5000);
});

// =============================================
// 场景切换
// =============================================
function goToScene(index, animate = true) {
    if (isTransitioning || index < 0 || index >= SCENES.length) return;
    if (index === currentSceneIndex && animate) return;

    isTransitioning = true;
    const scene = SCENES[index];

    if (animate) {
        // 过渡动画：淡出 → 切换 → 淡入
        transitionOverlay.classList.add("active");
        setTimeout(() => {
            switchSceneContent(index);
            setTimeout(() => {
                transitionOverlay.classList.remove("active");
                isTransitioning = false;
            }, 100);
        }, 400);
    } else {
        switchSceneContent(index);
        isTransitioning = false;
    }
}

function switchSceneContent(index) {
    const scene = SCENES[index];
    currentSceneIndex = index;

    // 记录已访问
    visitedScenes.add(index);

    // 1. 切换全景图
    panoSky.setAttribute("src", scene.image);
    panoSky.setAttribute("rotation", scene.rotation);

    // 2. 清除旧热点，生成新热点
    clearHotspots();
    createHotspots(scene.hotspots);

    // 3. 更新UI
    sceneLabel.textContent = scene.name;
    infoTitle.textContent = scene.name;
    infoBody.textContent = scene.description;

    // 4. 更新缩略图高亮
    updateThumbnailActive(index);

    // 5. 更新路线导航
    updateRouteMap(index);
}

// =============================================
// 热点管理
// =============================================
function clearHotspots() {
    while (hotspotContainer.firstChild) {
        hotspotContainer.removeChild(hotspotContainer.firstChild);
    }
    hotspotLabelsContainer.innerHTML = "";
    currentHotspots = [];
}

function createHotspots(hotspots) {
    if (!hotspots) return;

    // 保存热点数据
    currentHotspots = hotspots;

    hotspots.forEach((hs, i) => {
        // 热点外圈（光环效果）
        const ring = document.createElement("a-ring");
        ring.setAttribute("class", "hotspot");
        ring.setAttribute("color", "#ffd700");
        ring.setAttribute("inner-radius", 0.35);
        ring.setAttribute("outer-radius", 0.5);
        ring.setAttribute("position", hs.position);
        ring.setAttribute("rotation", hs.rotation);
        ring.setAttribute("look-at", "[camera]");
        ring.setAttribute("data-target", hs.targetScene);
        ring.setAttribute("animation", "property: scale; from: 1 1 1; to: 1.2 1.2 1.2; dur: 1200; dir: alternate; loop: true; easing: easeInOutSine");

        // 热点内圈（实心圆）
        const circle = document.createElement("a-circle");
        circle.setAttribute("class", "hotspot");
        circle.setAttribute("color", "#ff6b35");
        circle.setAttribute("opacity", "0.9");
        circle.setAttribute("radius", 0.3);
        circle.setAttribute("position", hs.position);
        circle.setAttribute("rotation", hs.rotation);
        circle.setAttribute("look-at", "[camera]");
        circle.setAttribute("data-target", hs.targetScene);

        // 点击事件
        [ring, circle].forEach(el => {
            el.addEventListener("click", function () {
                const target = parseInt(this.getAttribute("data-target"));
                goToScene(target);
            });
            // 鼠标悬停变色
            el.addEventListener("mouseenter", function () {
                this.setAttribute("color", "#ff4444");
            });
            el.addEventListener("mouseleave", function () {
                const isRing = this.tagName === "A-RING";
                this.setAttribute("color", isRing ? "#ffd700" : "#ff6b35");
            });
        });

        hotspotContainer.appendChild(ring);
        hotspotContainer.appendChild(circle);
    });

    // 创建HTML覆盖层标签
    createHTMLLabels(hotspots);
}

// =============================================
// HTML覆盖层标签（3D→2D投影，最可靠的方案）
// =============================================
function createHTMLLabels(hotspots) {
    hotspotLabelsContainer.innerHTML = "";
    hotspots.forEach((hs, i) => {
        const label = document.createElement("div");
        label.className = "hotspot-html-label";
        label.textContent = hs.label;
        label.dataset.index = i;
        hotspotLabelsContainer.appendChild(label);
    });
}

// 每帧更新标签位置
function tickLabels() {
    updateHTMLLabels();
    requestAnimationFrame(tickLabels);
}

function updateHTMLLabels() {
    if (!currentHotspots.length) return;

    var aScene = document.querySelector("a-scene");
    if (!aScene) return;

    // 通过A-Frame场景获取Three.js相机（这是唯一正确的方式）
    var threeCamera = aScene.camera;
    if (!threeCamera) return;

    var canvas = aScene.canvas;
    if (!canvas) return;

    var w = canvas.clientWidth;
    var h = canvas.clientHeight;

    var labels = hotspotLabelsContainer.querySelectorAll(".hotspot-html-label");

    for (var i = 0; i < currentHotspots.length; i++) {
        if (i >= labels.length) break;
        var label = labels[i];
        var hs = currentHotspots[i];

        // 解析热点3D位置
        var parts = hs.position.split(" ");
        var x = parseFloat(parts[0]);
        var y = parseFloat(parts[1]) + 0.8; // 标签在热点上方
        var z = parseFloat(parts[2]);

        // 用Three.js投影到2D
        var vec = new THREE.Vector3(x, y, z);
        vec.project(threeCamera);

        // 在相机后面则隐藏
        if (vec.z > 1) {
            label.style.display = "none";
            continue;
        }

        // NDC坐标转屏幕坐标
        var screenX = (vec.x * 0.5 + 0.5) * w;
        var screenY = (-vec.y * 0.5 + 0.5) * h;

        label.style.display = "block";
        label.style.left = screenX + "px";
        label.style.top = screenY + "px";
    }
}

// =============================================
// 缩略图导航
// =============================================
function initThumbnails() {
    thumbnailStrip.innerHTML = "";
    SCENES.forEach((scene, i) => {
        const item = document.createElement("div");
        item.className = "thumb-item" + (i === 0 ? " active" : "");
        item.setAttribute("data-index", i);
        item.onclick = () => goToScene(i);

        // 缩略图（使用场景图片）
        const img = document.createElement("img");
        img.src = scene.image;
        img.alt = scene.name;
        img.loading = "lazy";

        // 场景名称
        const label = document.createElement("div");
        label.className = "thumb-label";
        label.textContent = scene.name;

        item.appendChild(img);
        item.appendChild(label);
        thumbnailStrip.appendChild(item);
    });
}

function updateThumbnailActive(index) {
    const items = thumbnailStrip.querySelectorAll(".thumb-item");
    items.forEach((item, i) => {
        item.classList.toggle("active", i === index);
    });
    // 滚动到当前缩略图
    const activeItem = thumbnailStrip.querySelector(".thumb-item.active");
    if (activeItem) {
        activeItem.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
}

// =============================================
// 场景信息面板
// =============================================
function toggleSceneInfo() {
    const panel = document.getElementById("sceneInfoPanel");
    panel.classList.toggle("hidden");
}

// =============================================
// 键盘快捷键
// =============================================
document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        goToScene((currentSceneIndex - 1 + SCENES.length) % SCENES.length);
    } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        goToScene((currentSceneIndex + 1) % SCENES.length);
    } else if (e.key === "Home" || e.key === "h") {
        goToScene(0);
    } else if (e.key === "i") {
        toggleSceneInfo();
    } else if (e.key === "m") {
        toggleMusic();
    }
});

// =============================================
// 路线导航
// =============================================
function updateRouteMap(index) {
    const nodes = document.querySelectorAll(".route-node");
    const lines = document.querySelectorAll(".route-line-active");
    const indicator = document.getElementById("currentIndicator");

    // 更新节点状态
    nodes.forEach((node, i) => {
        node.classList.remove("current", "visited");
        if (i === index) {
            node.classList.add("current");
        } else if (visitedScenes.has(i)) {
            node.classList.add("visited");
        }
    });

    // 更新路线连线高亮
    lines.forEach((line, i) => {
        if (visitedScenes.has(i) && visitedScenes.has(i + 1)) {
            line.classList.add("visited");
        } else {
            line.classList.remove("visited");
        }
    });

    // 移动当前位置指示箭头
    const targetX = NODE_X_POSITIONS[index] || 30;
    indicator.setAttribute("points", `${targetX},25 ${targetX - 5},18 ${targetX + 5},18`);
    indicator.classList.add("pulse");
}

// =============================================
// 背景音乐
// =============================================
function toggleMusic() {
    if (!bgMusic) return;

    if (musicPlaying) {
        bgMusic.pause();
        musicBtn.textContent = "🔇";
        musicBtn.classList.remove("playing");
        musicPlaying = false;
    } else {
        bgMusic.volume = 0.3;
        bgMusic.play().then(() => {
            musicBtn.textContent = "🔊";
            musicBtn.classList.add("playing");
            musicPlaying = true;
        }).catch(() => {
            // 浏览器阻止自动播放，提示用户交互
            musicBtn.textContent = "🔇";
        });
    }
}
