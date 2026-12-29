# 暗码 · ANMA

[进入游戏](https://hudsonrivercrossing.github.io/anma/) · [独立教学](https://hudsonrivercrossing.github.io/anma/?guide=1) · [品牌文档](BRAND.md) · [验收记录](P2-CHECKS.md) · [后续清单](ROADMAP.md)

## 本地开发

使用 Node.js 24。在仓库根目录运行以下命令。

```sh
npm ci
npm run check
python3 -m http.server 8000
```

npm run check 依次运行 lint 和单元测试，PR 上的检查跑的是同一条命令。打开 http://localhost:8000/ 进入练习。默认联机地址在 online.js 中，指向线上服务。测试时使用独立房间。改动后端前，请使用本地 Wrangler 环境并在本地副本中调整 WebSocket 地址。

## 模块边界

- engine/core.js 和 engine/results.js 是共享规则。build.mjs 将引擎和 server/actions.js 组合为临时模块，同时生成 qr.js。不要直接改生成文件。
- server/worker.js 管理房间、会话、时钟与持久化。server/actions.js 的 view 只发送当前席位有权限查看的字段。真人行动后如果轮到电脑，对局进入 bots 阶段，房间在 1.2 秒后调用 resume 让电脑行动。
- game.js 和 online.js 分别控制本地与联机流程。共用的查验界面在 game.js。确认抽牌前可以取消，抽牌后只能收起决策，不重新抽牌，不重置倒计时。
- board.js 负责推理表及本席位情报反馈。单人练习里，game.js 的 finishPaced 让玩家自己的结果先单独停留一拍。onboarding.js 仅存提示编号与开关。guide.js 和 guide.css 管理独立教学，教学进度与正式牌局分开。
- verdict.js、results-ui.js、replay.js、dossier.js 和 stories.js 分别处理揭晓、结算、复盘、卡片和故事。中英文及主题分别从 locale.js 和 style.css 维护。
- 结局标题、战绩高光和故事选片都只读取本席位的私人日志，联机和练习共用 results-ui.js 中的 deeds。座右铭表和品牌符号在 dossier.js。
- 动效时长统一使用 finish.css 顶部的变量，按下 120、切换 180、准备 200、格子 240、面板 260、确认 380、翻面 390、密谈揭晓 500、终局 750 毫秒。新增动效先选变量，并写在减少动态效果的条件之内。
- 品牌依据见 BRAND.md。颜色只在 brand/build-colour.mjs 中修改，运行后生成 brand/tokens.css 和 brand/palette.js，不要手改生成文件。颜色预览 brand/colour.html 也由同一脚本生成。徽记在 emblems.js，brand/emblems.html 用同一份数据预览，brand/options.html 保留候选方案和未采用的方向。图标和链接预览图由 brand/build-assets.mjs 生成。
- 主题只有深色和浅色。分享卡、图标和链接预览图使用固定色值，不随主题变化。
- tests/ui-fixture.mjs 供界面测试共用，按 index.html 中的真实顺序加载脚本。

## 发布与回归

前端改动同步更新 index.html 的资源版本。确认 Pages 已发布当前提交，再手动运行 rooms.yml。该工作流连接线上页面，测试单人、独立浏览器联机和模拟移动设备分享。视觉截图保存在 mobile-boards 构建产物。

改动 engine/ 或 server/ 后需要发布 Worker：先运行 npx wrangler login，再运行 npm run deploy。仅前端改动无需发布。check-cards.yml 在运行器内启动本地 Worker 做同样的联机检查，适合在发布 Worker 前验证。

内部预览页用于测试和设计核对，不面向玩家：?demo=b 推理表示例，?replay=cards 结果卡示例，?verdict=1 揭晓示例，?studio=meter、motion、card 为第二阶段的方案对比。

真实手机、系统分享面板和首次玩家体验单独验收，见 [P2-CHECKS.md](P2-CHECKS.md)。
