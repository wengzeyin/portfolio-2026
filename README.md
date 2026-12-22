# 1yin Studio V6 交接

当前版本只更换门贴、工牌和钥匙串。延续 V5 的聚光灯、工牌刷卡、灯链冷光、盲抽、六张原封面、专辑翻面、目录和项目阅读器。除非用户明确要求，保持其他内容和原交互。

## 本地运行

解压后在包含 package.json 的目录打开终端，使用 Node.js 22 和 npm。

```sh
npm ci
npm run dev
```

访问终端给出的网址，在末尾添加 /#works。点击「重播开场」返回玻璃门。若已拖过门贴，选中对应贴纸按 Home 复位。请勿依赖旧的 127.0.0.1 端口。

## 修改位置

- src/components/Decals.tsx 控制六张可拖动门贴。树懒和 NEW 用用户原图。不要添加 WIP、滑板贴纸、花瓣或镭射。
- src/components/Badge.ts 用 SVG 裁切门口和上墙两种工牌。src/components/StudioDoorIntro.tsx 负责入口与聚光灯，RecordsWall.tsx 负责回架与选片。
- src/components/Charm.tsx 用 SVG 分层、旋转及弹簧模拟挂件。黑色标识保留透明圆牌，不加描边。src/art 存放原图及预览图的 WebP 版。entry.webp 是工牌素材来源，只有裁切区域显示，勿把参考图整体设为网页背景。
- src/props.css 为新增物件样式。原玻璃和光效样式仍在 midnight.css、room.css 和 components/glass.css。

## 构建和验证

运行 npm run build 输出 dist。运行 npm run preview 本地检查。可选离线交付，构建后在项目根目录执行 python pack2.py，使用 Python 3.10 以上版本，脚本针对当前依赖及构建格式，依赖变更后需复核。离线版使用较小的图片和 clips 视频，正式展示优先使用 dist。

桌面和窄屏检查玻璃鼠标探索、门贴拖动和旋转、刷卡进门、下拉盲抽、归还唱片、灯链、项目目录和返回。项目含个人简历和联系方式，仅按本人授权分享或发布。
