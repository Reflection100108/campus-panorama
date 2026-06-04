# 校园360°全景漫游项目

## 项目说明

本项目基于 A-Frame（底层 Three.js）实现 Web 端 360° 全景漫游，是全景摄影课程作业4的成果。

## 技术栈

- **A-Frame 1.5.0** — 基于 Three.js 的 WebVR 框架
- **HTML / CSS / JavaScript** — 前端基础技术
- 无需后端服务器，纯静态页面即可运行

## 项目结构

```
作业4_Web全景漫游/
├─ index.html                  # 主入口页面
├─ css/
│  └─ style.css                # UI样式（导航栏、信息面板等）
├─ js/
│  └─ main.js                  # 核心逻辑（场景切换、热点交互）
├─ assets/
│  ├─ scene01.jpg              # 场景1全景图
│  ├─ scene02.jpg              # 场景2全景图
│  ├─ scene03.jpg              # 场景3全景图
│  ├─ scene04.jpg              # 场景4全景图
│  ├─ scene05.jpg              # 场景5全景图
│  └─ scene06.jpg              # 场景6全景图
├─ generate_test_images.html   # 测试占位图生成工具
└─ readme.txt                  # 本文件
```

## 使用方法

### 1. 准备全景素材

将作业2（手机Photo Sphere）和作业3（PTGui拼接）中制作的360°等距柱状投影全景图（Equirectangular，2:1比例，推荐4096×2048或更高分辨率）放入 `assets/` 文件夹。

文件命名格式：`scene01.jpg`, `scene02.jpg`, ... , `scene06.jpg`

> 如需测试，可打开 `generate_test_images.html` 生成占位图。

### 2. 配置场景

编辑 `js/main.js` 顶部的 `SCENES` 数组，修改：
- `name` — 场景名称
- `image` — 全景图文件路径
- `description` — 场景描述
- `rotation` — 全景图初始旋转角度（格式: "x y z"）
- `hotspots` — 场景跳转热点列表
  - `label` — 热点显示文字
  - `targetScene` — 目标场景索引（从0开始）
  - `position` — 热点3D位置（格式: "x y z"）
  - `rotation` — 热点朝向

### 3. 运行项目

**方式一：直接打开**
- 双击 `index.html` 在浏览器中打开即可

**方式二：本地服务器（推荐，避免跨域问题）**
```bash
# 使用 Node.js
npx serve .
# 或使用 Python
python -m http.server 8000
```

### 4. 操作说明

| 操作 | 方式 |
|------|------|
| 旋转视角 | 鼠标拖动 |
| 切换场景 | 点击热点圆圈 |
| 快捷跳转 | 底部缩略图导航 |
| 上一/下一场景 | 键盘左右方向键 |
| 返回起始场景 | 🏠 按钮或 Home 键 |
| 查看场景介绍 | ℹ️ 按钮或 I 键 |

## 部署方式

### GitHub Pages
1. 将项目推送到 GitHub 仓库
2. Settings → Pages → Source: main分支
3. 访问生成的链接

### Netlify
1. 拖拽项目文件夹到 [netlify.com/drop](https://app.netlify.com/drop)
2. 即刻获得访问链接

## 注意事项

- 全景图必须是等距柱状投影（Equirectangular Projection），宽高比 2:1
- 推荐分辨率 4096×2048 或更高，以保证清晰度
- JPG 格式文件较小适合网络传输，PNG 格式质量更高但文件更大
- 如遇图片加载问题，请使用本地服务器而非直接打开HTML文件
