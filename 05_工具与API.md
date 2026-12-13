# 05_工具与API

> 更新：2026-12-08（MYT）｜来源：personal-profile `Full_A_Plus.md` + Antigravity 总结

## 工具

| 用途 | 工具 |
|---|---|
| 人物图、场景图 | Gemini、即梦 / Dreamina |
| 视频片段 | 即梦 / Dreamina（主力，免费一次最多 8 秒）；Flow / Veo 3.1 Lite、fal.ai Seedance 2.5（付费，Mini 版不支持马来语）；豆包免费生成已被封 |
| 语音转文字、剧本、分镜、prompt、剪辑指导 | Grok Bot 的 Social Media 部门 |
| 声音 | Fish Audio（免费版） |
| 封面、排版 | Canva |
| 发布 | Muse（Meta 发布、FB 群组分发）、Postiz、TikTok、YouTube Studio |

- 免费额度常被封或用完，工具路线换过好几次（豆包 → Flow → Seedance → 即梦），不依赖单一工具。
- 视频生成平台仍未锁死最终固定平台，还在找性价比更高的长期方案。

## API 状态（截至 2026-12-08）

- **YouTube API**：已安装。
- **TikTok API**：Sandbox 已通（Sandbox App "Full A Plus Sandbox"，已拉到官方 @fullaplusresources 数据），Production 已提交待审核，公开自动发布还没 ready。
- **Meta API**：Token 已于 **2026-12-08 过期**，账号等确认中，老板自己在自己手机上做确认，Muse 不在云端登录 Facebook。

## API 状态补充（截至 2026-12-13）

- **YouTube API**：已稳定接通（`$YT_CLIENT_ID` + `$YT_CLIENT_SECRET` + `$YT_REFRESH_TOKEN`），可直读 Data + Analytics 完播率并定时发布 Shorts（已开 AI 标签）。
- **Meta API**：`$META_FULLAPLUS_PAGE_TOKEN` 实测可用，可直读 FB Page `Full A+ Resources` 数据与排期发 Reel。
- **TikTok Sandbox API**：2026-12-13 已将 1 年期 Refresh Token 存入项目级环境变量 **`$TIKTOK_SANDBOX_REFRESH_TOKEN`**（有效期至 **2027-12-13**，刷新不轮换），本 project 所有新开对话均可直接用 `$TIKTOK_SANDBOX_KEY` + `$TIKTOK_SANDBOX_SECRET`（读取时 `.strip()`）+ `$TIKTOK_SANDBOX_REFRESH_TOKEN` 自动换取 Access Token 并拉取账号与视频明细；Live App 仍待过审。

## Dreamina

- 当前主力，Full A+ 账号月付，2026-12-04 换到 Full A+ 账号新订一个月。
- 余额约 **5,357 credits**（2026-12-08，《Bukan Hari Kuli Menantu》之后），约够 3 集，1 月续费和 credit pack 还没定。
- 2026-12-04：放弃 Promote 券让其过期。
