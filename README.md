# 日本旅行手账

日本旅行地点清单和出发准备手账。包含地点筛选、收藏和详情、47 都道府县微 3D「简约浮雕／十三机兵」双风格交互地图与浅色／深色主题。

## 本地运行

使用 Node.js 24，在仓库根目录执行：

```sh
node scripts/build.mjs
node scripts/preview.mjs
```

在浏览器打开 http://127.0.0.1:4173/ 。预览使用项目自带的示例数据，修改保存在内存里，重启后重置。

构建会生成 `dist/server/index.js`，它是站点的 Worker 入口。线上运行需要名为 `DB` 的 D1 绑定，数据库结构在 `drizzle/0000_travel.sql`。
