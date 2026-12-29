# 暗码 · 英文品牌及移动端验收

## 英文版

展示名为 ANMA · The Sixth Name。中文沿用暗码，副标题为第六个名字。英文电脑昵称使用 Eve、Max、Iris、Leo、Cole。昵称仅影响本地显示，房间中的真人昵称照常显示。保留六张动物身份的首字母与图形映射。

2026-12-28 公开检索记录

- [Apple App Store](https://apps.apple.com/us/app/id6748574790) 有同名 Anma 应用。[Google Play](https://play.google.com/store/apps/details?id=com.fedir.anma) 有名为 ANMA 的辅助功能工具。
- [After Class: The Sixth Name](https://wrxksa.itch.io/after-class-the-sixth-name) 已在使用同一副标题。[Sixth Veil](https://www.sixthveil.com/terms) 也已有使用者。
- 通过公开检索未见两家商店中相同组合的明确匹配。商标网页初筛找到 [ANMA 记录 90905387](https://www.legalhoop.com/trademark/detail/90905387/ANMA)。本轮没有完成 [USPTO](https://tmsearch.uspto.gov/) 全库相似标记和国际市场检索，不能据此确认可注册性。[正式发行前核查范围](https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks)。

## 分享

自动测试使用 Playwright 的 Pixel 7 / Chromium 和 iPhone 13 / WebKit 配置，拦截系统分享请求，检查实际生成的 PNG 及尺寸、无分享能力时的保存回退、减少动态效果下的破案顺序。不会发送给外部用户。

真机验收仍需接入设备。用 Safari 和 Chrome 分别打开 [卡片预览](https://hudsonrivercrossing.github.io/anma/?studio=card)，把故事和档案卡分别切至 4:5 与 9:16，点击分享，检查系统面板预览，取消一次，再保存到本机并扫码确认链接不包含房间号。记录系统版本、浏览器和结果。

## 第 47 版全局复验

| 项目 | 已实现内容 |
| --- | --- |
| P0 01–03 | 开局前退出释放席位。断线 30 秒后显示离线，60 秒后房主可移除。服务端复核离线时间及对局状态。 |
| P0 04–06 | 准备后仍能回看上局。重连恢复记录和房主状态。再来一局显示准备人数。 |
| P1 01–02 | 等待室标记房主、自己和准备进度，允许取消准备。排名和复盘移入本局详情。 |
| P1 03–06 | 故事背面使用本局事件，可切换片段。身份卡突出身份和短句。从背面分享先预览正面，保护记录。 |
| P1 07–09 | 密谈锁定后同时揭晓。六个身份沿用同一组图形。推理进度显示变化，信息减少时用琥珀色提示。 |
| P1 10–11 | 统一合作、分享和退出用词，建房开关附说明。 |
| P2 01–03 | 首页优先续局，标明人数和时长，牌扇支持点按。 |
| P2 04–07 | 加入与准备提供动效，支持撤销准备、查看自己的面具变化及减少动态效果。 |
| P2 08 | 中英双语，320、390、430 像素分别检查三套主题。 |

[第二轮集成测试](https://github.com/hudsonrivercrossing/anma/actions/runs/52420621082)通过。复查修正了短屏详情被遮挡、重连后记录缺失及离开时其他席位的离线计时丢失。随后微调中文胜者标题间距。浏览器模拟文件分享，真机系统分享面板与接收端显示仍需实机确认。
