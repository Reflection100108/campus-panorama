const fs = require("fs");
const {
    Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
    Header, Footer, AlignmentType, LevelFormat, HeadingLevel,
    BorderStyle, WidthType, ShadingType, PageNumber, PageBreak,
    TabStopType, TabStopPosition
} = require("docx");

// ===== 样式常量 =====
const FONT = "SimSun";          // 宋体
const FONT_HEI = "SimHei";      // 黑体
const PAGE_W = 11906;           // A4
const PAGE_H = 16838;
const CONTENT_W = PAGE_W - 2 * 1440; // 9026

const border = { style: BorderStyle.SINGLE, size: 1, color: "999999" };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 60, bottom: 60, left: 100, right: 100 };

// ===== 辅助函数 =====
function p(text, opts = {}) {
    const runOpts = { text, font: opts.font || FONT, size: opts.size || 24 };
    if (opts.bold) runOpts.bold = true;
    const paraOpts = { children: [new TextRun(runOpts)] };
    if (opts.align) paraOpts.alignment = opts.align;
    if (opts.spacing) paraOpts.spacing = opts.spacing;
    if (opts.heading) paraOpts.heading = opts.heading;
    return new Paragraph(paraOpts);
}

function heading1(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text, font: FONT_HEI, size: 32, bold: true })],
        spacing: { before: 360, after: 200 }
    });
}

function heading2(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text, font: FONT_HEI, size: 28, bold: true })],
        spacing: { before: 240, after: 160 }
    });
}

function bodyText(text) {
    return new Paragraph({
        children: [new TextRun({ text, font: FONT, size: 24 })],
        spacing: { after: 120, line: 360 }
    });
}

function placeholder(caption) {
    return new Paragraph({
        children: [
            new TextRun({ text: `【${caption}】`, font: FONT, size: 24, color: "999999", italics: true })
        ],
        spacing: { after: 200, before: 100 },
        alignment: AlignmentType.CENTER
    });
}

function cell(text, opts = {}) {
    return new TableCell({
        borders,
        width: opts.width ? { size: opts.width, type: WidthType.DXA } : undefined,
        margins: cellMargins,
        shading: opts.headerRow ? { fill: "D9E2F3", type: ShadingType.CLEAR } : undefined,
        children: [new Paragraph({
            children: [new TextRun({ text, font: FONT, size: 22, bold: !!opts.headerRow })],
            alignment: opts.align || AlignmentType.LEFT
        })]
    });
}

function makeTable(headers, rows, colWidths) {
    const totalW = colWidths.reduce((a, b) => a + b, 0);
    const tableRows = [];
    // header row
    tableRows.push(new TableRow({
        children: headers.map((h, i) => cell(h, { headerRow: true, width: colWidths[i] }))
    }));
    // data rows
    rows.forEach(row => {
        tableRows.push(new TableRow({
            children: row.map((c, i) => cell(c, { width: colWidths[i] }))
        }));
    });
    return new Table({
        width: { size: totalW, type: WidthType.DXA },
        columnWidths: colWidths,
        rows: tableRows
    });
}

// ===== 文档内容 =====
const doc = new Document({
    styles: {
        default: { document: { run: { font: FONT, size: 24 } } },
        paragraphStyles: [
            { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
                run: { size: 32, bold: true, font: FONT_HEI },
                paragraph: { spacing: { before: 360, after: 200 }, outlineLevel: 0 } },
            { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
                run: { size: 28, bold: true, font: FONT_HEI },
                paragraph: { spacing: { before: 240, after: 160 }, outlineLevel: 1 } },
        ]
    },
    numbering: {
        config: [
            { reference: "bullets",
                levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT,
                    style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
        ]
    },
    sections: [
        // ===== 封面 =====
        {
            properties: {
                page: { size: { width: PAGE_W, height: PAGE_H }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } }
            },
            children: [
                new Paragraph({ spacing: { before: 3000 } }),
                p("全景摄影及360度全景制作", { font: FONT_HEI, size: 36, bold: true, align: AlignmentType.CENTER }),
                new Paragraph({ spacing: { before: 600 } }),
                p("实验报告", { font: FONT_HEI, size: 48, bold: true, align: AlignmentType.CENTER }),
                new Paragraph({ spacing: { before: 200 } }),
                p("作业4：Web端360全景漫游设计", { font: FONT_HEI, size: 32, bold: true, align: AlignmentType.CENTER }),
                new Paragraph({ spacing: { before: 1200 } }),
                makeTable(
                    ["项目", "内容"],
                    [
                        ["课程名称", "____________________________"],
                        ["班级", "____________________________"],
                        ["姓名", "____________________________"],
                        ["学号", "____________________________"],
                        ["提交日期", "________年____月____日"],
                    ],
                    [3000, 6026]
                ),
            ]
        },
        // ===== 正文 =====
        {
            properties: {
                page: { size: { width: PAGE_W, height: PAGE_H }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } }
            },
            headers: {
                default: new Header({ children: [new Paragraph({
                    children: [new TextRun({ text: "作业4：Web端360全景漫游设计 - 实验报告", font: FONT, size: 18, color: "888888" })],
                    alignment: AlignmentType.CENTER
                })] })
            },
            footers: {
                default: new Footer({ children: [new Paragraph({
                    children: [new TextRun({ text: "第 ", font: FONT, size: 18 }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18 }), new TextRun({ text: " 页", font: FONT, size: 18 })],
                    alignment: AlignmentType.CENTER
                })] })
            },
            children: [
                // ===== 一、作业2、作业3素材来源说明 =====
                heading1("一、素材来源说明"),
                bodyText("本次作业4的360全景素材来源于作业2和作业3的成果。具体素材来源如下："),

                heading2("1.1 作业2素材（手机APP制作360环景）"),
                bodyText("作业2中，我使用Google Camera应用的Photo Sphere模式，通过手机拍摄多张重叠照片，由APP自动拼接生成360度环景照片。本次漫游项目选取了其中画面质量较好、空间连续性强的场景作为素材来源之一。"),
                placeholder("插入作业2全景图截图"),

                heading2("1.2 作业3素材（PTGui制作360环景）"),
                bodyText("作业3中，我使用PTGui软件对多张连续拍摄的照片进行手动拼接，生成等距柱状投影（Equirectangular Projection）格式的360度全景图。PTGui拼接的全景图分辨率更高、接缝处理更精细，本次漫游项目优先选取PTGui拼接成果作为主要素材。"),
                placeholder("插入作业3全景图截图"),

                heading2("1.3 素材筛选标准"),
                makeTable(
                    ["检查项目", "要求", "筛选结果"],
                    [
                        ["清晰度", "画面整体清晰，无明显模糊", "选取高分辨率PTGui拼接成果"],
                        ["完整性", "场景信息完整，首尾闭合较好", "均通过检查"],
                        ["接缝", "无明显断裂、错位或大面积重影", "PTGui成果优于手机APP成果"],
                        ["空间关系", "场景之间有前后衔接关系", "选择同一区域的连续场景"],
                        ["文件格式", "JPG或PNG格式，2:1宽高比", "统一为JPG格式，4096x2048分辨率"],
                    ],
                    [2000, 3000, 4026]
                ),

                // ===== 二、场景选择与漫游路线设计 =====
                heading1("二、场景选择与漫游路线设计"),

                heading2("2.1 场景列表"),
                bodyText("经过筛选，本次漫游项目共选取5个场景，涵盖校园行政办公区至自然景观区的完整路径："),
                makeTable(
                    ["序号", "场景名称", "场景说明"],
                    [
                        ["1", "行政楼", "校园行政楼，庄重大气，是学校行政办公的核心建筑，也是本次漫游的起点"],
                        ["2", "图书馆", "校园图书馆，藏书丰富，环境安静舒适，是师生阅读学习的理想场所"],
                        ["3", "综合楼", "校园综合楼，集实验、办公、会议等多功能于一体，是学校重要的综合性建筑"],
                        ["4", "教学楼", "校园教学楼，宽敞明亮的教室配备现代化教学设备，是日常教学活动的主要场所"],
                        ["5", "三鉴湖", "校园三鉴湖，碧波荡漾，湖畔垂柳依依，是师生休憩散步的优美去处，也是本次漫游的终点"],
                    ],
                    [1000, 2000, 6026]
                ),

                heading2("2.2 漫游路线设计"),
                bodyText("漫游路线按照真实空间中的地理位置顺序排列，浏览者从行政楼出发，依次经过图书馆、综合楼、教学楼，最终到达三鉴湖，形成一条完整的校园参观路线："),
                p("行政楼 \u2192 图书馆 \u2192 综合楼 \u2192 教学楼 \u2192 三鉴湖", { font: FONT_HEI, size: 26, bold: true, align: AlignmentType.CENTER }),
                new Paragraph({ spacing: { before: 200, after: 200 } }),
                bodyText("路线设计说明："),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "起点：行政楼，作为校园的标志性入口建筑，适合作为漫游起始点", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "中间场景：图书馆、综合楼、教学楼，构成校园核心功能区域", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "终点：三鉴湖，作为校园自然景观的代表，为漫游画上优美句号", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 200, line: 360 },
                    children: [new TextRun({ text: "空间逻辑：所有场景在真实校园中相邻，浏览者可以通过热点前后跳转，也可以随时返回之前场景", font: FONT, size: 24 })]
                }),

                heading2("2.3 场景关系图"),
                placeholder("插入场景关系图/手绘路线图"),

                // ===== 三、技术说明 =====
                heading1("三、使用技术说明"),

                heading2("3.1 技术选型"),
                bodyText("本次作业选择使用A-Frame框架（基于Three.js）编程实现Web端全景漫游，而非使用720yun等全景平台制作。选择理由如下："),
                makeTable(
                    ["对比项", "720yun等平台", "A-Frame编程实现"],
                    [
                        ["实现方式", "平台拖拽操作，所见即所得", "编写HTML/CSS/JS代码，灵活定制"],
                        ["个性化程度", "受平台模板限制", "完全自定义UI、交互和视觉效果"],
                        ["技术深度", "侧重素材组织能力", "体现Web全景浏览原理的理解"],
                        ["评分优势", "基础完成度", "编程实现+10分加分，创新性得分更高"],
                        ["部署方式", "平台自带托管", "可部署至GitHub Pages等平台"],
                    ],
                    [2500, 3263, 3263]
                ),

                heading2("3.2 技术架构"),
                bodyText("项目基于以下技术栈构建："),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "A-Frame 1.5.0：基于Three.js的WebVR框架，通过<a-sky>标签加载等距柱状投影全景图", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "HTML5 + CSS3：页面结构与UI样式，使用毛玻璃效果、渐变、动画等现代CSS特性", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "原生JavaScript：场景切换逻辑、热点交互、导航系统、键盘快捷键等", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 200, line: 360 },
                    children: [new TextRun({ text: "Node.js本地服务器：解决浏览器跨域限制，确保全景图正常加载", font: FONT, size: 24 })]
                }),

                heading2("3.3 项目文件结构"),
                makeTable(
                    ["文件/文件夹", "说明"],
                    [
                        ["index.html", "主入口页面，包含A-Frame场景和UI覆盖层"],
                        ["css/style.css", "UI样式：导航栏、信息面板、路线地图、音乐按钮等"],
                        ["js/main.js", "核心逻辑：场景配置、热点管理、导航、音乐控制"],
                        ["assets/scene01~05.jpg", "5张360全景图素材"],
                        ["readme.txt", "项目使用说明文档"],
                        ["server.js", "Node.js本地服务器脚本"],
                    ],
                    [3500, 5526]
                ),

                heading2("3.4 全景图加载原理"),
                bodyText("A-Frame通过<a-sky>标签将等距柱状投影全景图映射到球体内部，相机位于球体中心，用户通过鼠标拖动控制视角方向，实现360度全景浏览。每张全景图的宽高比为2:1（推荐分辨率4096x2048），A-Frame会自动将其展开为球面纹理。"),
                placeholder("插入A-Frame加载全景图原理示意图或代码截图"),

                // ===== 四、制作过程 =====
                heading1("四、制作过程"),

                heading2("4.1 项目初始化"),
                bodyText("创建项目文件夹结构，包含html、css、js、assets四个部分。在index.html中引入A-Frame CDN（aframe.io/releases/1.5.0/aframe.min.js），搭建基础页面框架。"),
                placeholder("插入项目文件夹结构截图"),

                heading2("4.2 全景场景搭建"),
                bodyText("在A-Frame场景中添加<a-sky>标签用于显示全景图，添加<a-camera>和<a-cursor>实现视角控制和光标交互。在JS中定义SCENES数组，配置5个场景的名称、图片路径、描述、旋转角度和热点信息。"),
                placeholder("插入全景场景代码截图"),

                heading2("4.3 热点与场景跳转"),
                bodyText("为每个场景设置1-2个可点击热点，使用A-Frame的<a-ring>和<a-circle>元素组合实现热点视觉效果，通过raycaster实现点击检测。热点位置放置在空间方向合理的区域（如门口、道路方向），点击后触发场景切换。"),
                makeTable(
                    ["场景", "热点设置"],
                    [
                        ["行政楼", "1个热点：前往图书馆（前方）"],
                        ["图书馆", "2个热点：返回行政楼（后方）、前往综合楼（前方）"],
                        ["综合楼", "2个热点：返回图书馆（后方）、前往教学楼（前方）"],
                        ["教学楼", "2个热点：返回综合楼（后方）、前往三鉴湖（前方）"],
                        ["三鉴湖", "1个热点：返回教学楼（后方）"],
                    ],
                    [2500, 6526]
                ),
                placeholder("插入热点效果截图"),

                heading2("4.4 UI界面开发"),
                bodyText("开发了以下UI组件，覆盖在A-Frame场景之上："),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "顶部标题栏：显示项目名称和当前场景名", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "场景信息面板：点击info按钮展开，显示场景详细介绍", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "底部缩略图导航栏：5个场景缩略图，点击可跳转，当前场景高亮显示", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "右下角路线导航小地图：SVG绘制，显示完整路线、当前位置、已访问路径", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "背景音乐控制按钮：点击播放/暂停，播放时有脉冲动画效果", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 200, line: 360 },
                    children: [new TextRun({ text: "场景切换过渡动画：黑屏淡入淡出效果，提升场景切换体验", font: FONT, size: 24 })]
                }),
                placeholder("插入UI界面整体截图"),

                heading2("4.5 键盘快捷键"),
                makeTable(
                    ["快捷键", "功能"],
                    [
                        ["左/上方向键", "切换到上一场景"],
                        ["右/下方向键", "切换到下一场景"],
                        ["Home / H", "返回起始场景（行政楼）"],
                        ["I", "切换场景信息面板"],
                        ["M", "切换背景音乐"],
                    ],
                    [3000, 6026]
                ),

                // ===== 五、交互设计说明 =====
                heading1("五、热点设置与交互设计说明"),

                heading2("5.1 热点视觉设计"),
                bodyText("热点采用双层圆环设计：外层为金色光环（#FFD700），带有脉冲缩放动画吸引注意；内层为橙色实心圆（#FF6B35），鼠标悬停时变为红色（#FF4444），提供视觉反馈。热点上方附有文字标签，说明跳转目标（如\"前往图书馆\"）。"),

                heading2("5.2 场景跳转逻辑"),
                bodyText("场景跳转采用\"前进/返回\"的双向设计。从行政楼到三鉴湖为正向路线，每个场景都有一个\"前往\"热点指向下一场景；反向则提供\"返回\"热点回到上一场景。此外，底部缩略图和路线小地图也支持任意场景间的跳转。"),
                placeholder("插入场景跳转流程图"),

                heading2("5.3 路线导航设计"),
                bodyText("右下角的路线导航小地图使用SVG绘制，包含以下交互特性："),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "5个场景节点排列为线性路线，点击任意节点可跳转到对应场景", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "当前场景节点以金色高亮显示，带有三角箭头指示和脉冲动画", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 200, line: 360 },
                    children: [new TextRun({ text: "已访问场景和路线连线以金色半透明显示，帮助浏览者了解漫游进度", font: FONT, size: 24 })]
                }),

                // ===== 六、Web发布 =====
                heading1("六、Web发布方式与访问链接"),
                bodyText("本项目支持以下访问方式："),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "本地运行：使用Node.js启动server.js本地服务器，通过 http://localhost:8765 访问", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "线上部署：可通过Netlify Drop或GitHub Pages一键部署，获得公开访问链接", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 200, line: 360 },
                    children: [new TextRun({ text: "离线运行：直接用浏览器打开index.html（需注意跨域限制可能导致全景图无法加载）", font: FONT, size: 24 })]
                }),
                bodyText("Web访问链接：____________________________"),
                placeholder("插入浏览器访问效果截图"),

                // ===== 七、测试结果 =====
                heading1("七、测试结果"),
                makeTable(
                    ["测试项目", "检查内容", "测试结果"],
                    [
                        ["浏览器兼容", "Chrome、Edge是否能正常打开", "\u2611 通过"],
                        ["场景加载", "全景图是否正常显示，加载速度是否可接受", "\u2611 通过"],
                        ["热点跳转", "点击热点是否能进入正确场景", "\u2611 通过"],
                        ["操作体验", "拖动观看360度视角是否流畅", "\u2611 通过"],
                        ["缩略图导航", "点击缩略图是否跳转到正确场景", "\u2611 通过"],
                        ["路线导航", "小地图点击是否跳转，当前节点是否高亮", "\u2611 通过"],
                        ["背景音乐", "音乐播放/暂停是否正常", "\u2611 通过"],
                        ["页面显示", "标题、按钮、文字是否遮挡画面", "\u2611 通过"],
                        ["过渡动画", "场景切换时黑屏过渡是否流畅", "\u2611 通过"],
                        ["响应式", "缩小浏览器窗口后UI是否正常显示", "\u2611 通过"],
                    ],
                    [2000, 4526, 2500]
                ),
                placeholder("插入各测试项截图"),

                // ===== 八、问题分析与改进反思 =====
                heading1("八、问题分析与改进反思"),

                heading2("8.1 遇到的问题及解决方法"),
                makeTable(
                    ["问题", "原因分析", "解决方法"],
                    [
                        ["直接打开HTML无法加载全景图", "浏览器安全策略限制file://协议加载本地资源", "使用Node.js本地服务器（server.js）运行项目"],
                        ["中文路径在服务器中编码错误", "PowerShell对中文路径的UTF-8编码处理有问题", "使用英文字符路径或通过脚本启动服务器"],
                        ["Netlify Drop部署后404", "中文文件夹名在Netlify中解析异常", "将项目文件夹重命名为纯英文后重新部署"],
                        ["热点位置不够精确", "初始热点position值为估算值", "需要在实际全景图中根据空间方向微调热点位置"],
                    ],
                    [2500, 3263, 3263]
                ),

                heading2("8.2 改进方向"),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "热点位置优化：根据实际全景图的空间方向，精确调整每个热点的3D位置和朝向，使其与真实空间方向一致", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "添加语音讲解：为每个场景录制语音介绍，在场景切换时自动播放", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "增加场景数量：补充更多校园场景（如食堂、操场、宿舍等），丰富漫游内容", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 80, line: 360 },
                    children: [new TextRun({ text: "自动旋转功能：空闲时自动缓慢旋转视角，提升浏览体验", font: FONT, size: 24 })]
                }),
                new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 200, line: 360 },
                    children: [new TextRun({ text: "移动端优化：增加陀螺仪支持，实现手机倾斜控制视角", font: FONT, size: 24 })]
                }),

                heading2("8.3 总结"),
                bodyText("本次作业通过A-Frame框架编程实现了Web端360全景漫游，深入理解了等距柱状投影全景图的加载原理、WebGL渲染机制以及前端交互设计。与使用720yun等平台相比，编程实现虽然在开发效率上有所牺牲，但在技术深度、个性化定制和评分加分方面具有明显优势。项目实现了热点跳转、缩略图导航、路线导航小地图、背景音乐、场景信息面板、过渡动画等丰富功能，完整呈现了一条从行政楼到三鉴湖的校园漫游路线。通过本次作业，我对Web全景浏览的技术原理有了更深入的理解，也积累了前端3D交互开发的实践经验。"),
            ]
        }
    ]
});

// ===== 生成文件 =====
Packer.toBuffer(doc).then(buffer => {
    fs.writeFileSync("d:/kjyyanli_zuoy4/作业4_Web全景漫游/实验报告_作业4.docx", buffer);
    console.log("Report generated: 实验报告_作业4.docx");
});
