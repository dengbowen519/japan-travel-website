# 日本旅行手账

日本旅行地点清单和出发准备手账。包含地点筛选、收藏和详情、47 都道府县微 3D「简约浮雕／十三机兵」双风格交互地图与浅色／深色主题。

本项目运行在 **Cloudflare Workers + D1** 上，零外部运行时依赖，支持通过 GitHub 自动构建部署（Workers Builds）。

## 本地运行与预览

需要 Node.js 20+（推荐 Node.js 24），在仓库根目录执行：

```sh
node scripts/build.mjs
node scripts/preview.mjs
```

也可以使用 npm scripts：

```sh
npm run build
npm run preview
```

启动后访问 `http://127.0.0.1:4173/`（默认端口 `4173`，可通过环境变量 `PORT` 调整）。本地预览使用项目内置示例数据，修改保存在内存中，重启后重置。

构建产物为 `dist/server/index.js`（Worker 入口），线上需要名为 `DB` 的 D1 数据库绑定，表结构定义在 `drizzle/0000_travel.sql`。

## 上线部署与数据迁移清单

请严格按以下顺序操作，确保**在导入真实数据前已锁定 Cloudflare Access 权限**：

### 1. 备份旧站数据

访问旧 ChatGPT Sites 站点的接口：

```text
GET https://<old-site>/api/records
```

将返回的完整 JSON（包含 `items` 和 `plan`）保存到项目根目录，命名为 `records-backup.json`。

> 注意：`records-backup*.json`、`data-backup*.json` 与 `migration-*.sql` 均已加入 `.gitignore`，切勿将个人备份数据提交到 Git 仓库。

### 2. 提交并推送代码到 GitHub

建议新建一个 **私有（Private）** GitHub 仓库。本仓库已初始化 `main` 分支并暂存了项目文件（尚未创建首次提交），请先完成首次提交再推送（如本机尚未配置 Git 身份，请先执行 `git config user.name` 和 `git config user.email`）：

```sh
git commit -m "chore: init cloudflare workers migration"
git remote add origin <你的 GitHub 仓库地址>
git push -u origin main
```

### 3. 创建 D1 数据库并配置 Workers Builds 自动部署

1. 在 Cloudflare Dashboard（或使用 `npx wrangler d1 create japan-travel-notebook-db`）创建 D1 数据库，名称为 `japan-travel-notebook-db`。
2. 复制新数据库的真实 `database_id`（UUID），替换 `wrangler.jsonc` 中的 `REPLACE_WITH_YOUR_D1_DATABASE_ID` 并提交推送。
   > 注意：只要 `wrangler.jsonc` 中保留了 `d1_databases` 配置，Wrangler 在执行 `migrations apply` 与 `wrangler deploy`（Workers Builds）时都会校验其中的 `database_id`，因此必须先替换为真实 UUID；若希望完全在 Cloudflare Dashboard 中管理 D1 绑定，请先从 `wrangler.jsonc` 中移除 `d1_databases` 段。
3. 初始化数据库表结构（执行 `drizzle/0000_travel.sql`）：
   ```sh
   npx wrangler d1 migrations apply japan-travel-notebook-db --remote
   # 或
   npm run db:migrate:remote
   ```
4. 在 Cloudflare Dashboard -> **Workers & Pages** 新建 Worker，选择连接上述 GitHub 仓库（Workers Builds），配置如下：
   - **构建命令（Build command）**：`node scripts/build.mjs`
   - **部署命令（Deploy command）**：`npx wrangler deploy`
   - **D1 绑定（Binding）**：变量名 `DB`，指向 `japan-travel-notebook-db`

### 4. 配置 Cloudflare Access 访问保护（务必在导入真实数据前完成！）

1. 打开 Cloudflare Zero Trust -> **Access** -> **Applications**，为以下**两处入口**都配置 Access 保护策略（仅放行你自己的邮箱）：
   - 你的**正式自定义域名**
   - Worker 默认分配的 **`*.workers.dev` 子域名**（若不需要，也可在 Worker Settings 中直接关闭 `workers.dev` 路由）
2. 确认 `wrangler.jsonc` 中保持 `"preview_urls": false`，防止分支或 PR 生成未受 Access 保护的公开预览地址。

### 5. 转换并导入旧站数据到 D1

确认 Access 拦截生效后，再将备份数据转为幂等 SQL 并导入远程 D1：

```sh
node scripts/export-to-sql.mjs records-backup.json migration-records.sql
npx wrangler d1 execute japan-travel-notebook-db --remote --file=migration-records.sql
```

说明：
- `scripts/export-to-sql.mjs` 会自动保留 `plan`、所有地点记录，以及被你删掉的内置示例项（以 `{"deleted":true}` 标记保存，避免重新出现）。
- 生成的 SQL 使用 `ON CONFLICT(id) DO UPDATE`，可安全重复执行。

### 6. 最终验收清单

- [ ] **Access 登录校验**：用无痕窗口分别访问正式域名与 `*.workers.dev`，确认均被 Cloudflare Access 拦截；使用授权邮箱验证登录后可正常打开页面。
- [ ] **历史数据核对**：确认旧站地点列表、备注、筛选状态、出发准备进度以及已删除的示例地点全部正确恢复。
- [ ] **增删改持久化**：新增一条测试地点、修改其备注与状态后刷新页面确认已保存，再将其删除并刷新确认不会复现。
- [ ] **跨设备同步**：在另一台设备（如手机）上通过 Access 登录后打开同一地址，确认数据实时同步一致。
