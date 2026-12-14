# 松溪山居 · Pinebrook

双击项目目录旁的 `松溪山居.html` 即可浏览。页面内置 Three.js、几何生成器、材质、图标和环境声，打开时无需联网或本地服务器。请使用支持 WebGL 2 的浏览器并开启硬件加速。

## 操作

| 操作 | 鼠标或触屏 | 快捷键 |
| --- | --- | --- |
| 旋转 | 左键拖动或单指拖动 | 方向键 |
| 缩放 | 滚轮或双指捏合 | 加号、减号 |
| 平移 | 右键拖动、Shift 拖动或双指同向移动 | |
| 重回当前构图 | 双击或双点触屏 | |
| 全景、小屋、木亭、溪桥、菜园 | 点击底部图标 | 1 至 5 |
| 重置至全景 | 右下角回转箭头 | 0 |
| 自动环绕 | 右下角环绕图标，拖动镜头也会停止 | R |
| 房屋灯光、桌上油灯 | 左下角两个独立开关 | L、O |
| 清晨、午后、黄昏、月夜 | 点击右上角时段菜单 | |
| 环境声、全屏 | 右上角扬声器与全屏图标 | M、F |
| 隐藏或恢复界面 | 右下角眼睛图标 | H，Esc 恢复 |

默认显示午后，两组灯光打开，声音关闭。时段切换只改变环境色、雾气和环境声的鸟鸣或虫鸣，两组灯的开关状态会保留。场景供室外环绕观赏。透过正面大窗能看到吊灯、盆栽和书架，镜头会避开实体房屋。

## 开发与验证

从 Pinebrook 目录运行以下命令。构建会更新上一级的同名 HTML。只浏览成品时不需要 Node.js。

```sh
npm ci
npm run check
npm run build
npm test
npm run bench
```

浏览器检查默认调用本机已安装的 Google Chrome。可通过环境变量 BROWSER 指定 Playwright 可用的其他 Chromium 浏览器通道。性能脚本支持 W、H、DPR 环境变量。

- `src/site.ts` 计算地形、溪流、路径和占地范围。场景中 1 个单位对应 1 米。
- `src/geometry.ts` 和 `src/details.ts` 提供批量几何构造与屋瓦、栏杆等可复用构件。
- `src/cottage.ts` 和 `src/arbor.ts` 分别生成小屋和木亭。房屋的照明锚点采用局部坐标，移动、旋转、等比缩放房屋时调用 `World.placeHouse(position, scale, rotation)`。它同步变换光源与照明半径，并刷新阴影和倒影。大幅改动房屋外形时还需调整 `camera.ts` 的镜头避让区域与 `site.ts` 的占地范围。
- `src/land.ts`、`src/yard.ts` 和 `src/forest.ts` 构建溪岸、院落和林带。各类景物使用独立的固定随机种子。
- `src/world.ts`、`src/shaders.ts` 处理日照、灯光、反射、雾、后期和动态分辨率。`src/camera.ts`、`src/audio.ts` 和 `src/main.ts` 处理镜头、声音及界面。
- `qa/structure.mjs` 直接读取构件尺寸和端点。`qa/orbit.mjs` 从全景环绕抽测视线。`qa/check.mjs` 使用浏览器验证控件和模拟触屏操作，将截图及记录写入 `qa/review/`。`qa/bench.mjs` 记录三段帧时间与绘制统计。

本项目通过 `build.mjs` 将源码打包为单个 HTML，保留了 Three.js 的 MIT 许可声明。
