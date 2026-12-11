# 08_Skills总览

> 更新：2026-12-11（MYT）
> 说明：本目录（`skills/`）收录 Full A Plus Resources 当前使用的全部 29 个 Skill，供新开对话直接查找与调用。所有自定义流水线 Skill 已清理为纯 Full A Plus 版。

## 一、8 个自定义短视频流水线 Skill（核心）

| 序号 | Skill 名称 | 路径 | 职责 |
|---|---|---|---|
| 1 | `video-01-topic-plot` | `skills/video-01-topic-plot/SKILL.md` | 选题剧本 Agent：找爆款 / 仿拍改编，出单集大纲 `01_plot.md` |
| 2 | `video-02-script` | `skills/video-02-script/SKILL.md` | 脚本 Agent：按 KL 马来口语与红线出逐句脚本 `02_script.md` |
| 3 | `video-03-storyboard` | `skills/video-03-storyboard/SKILL.md` | 分镜 Agent：核定每镜秒数、站位视线、声音与片尾卡，出 `03_storyboard.md` |
| 4 | `video-04-asset-matcher` | `skills/video-04-asset-matcher/SKILL.md` | 人物场景图 Agent：匹配 Google Drive `Assets` 或出补图方案 `04_assets_plan.md` |
| 5 | `video-05-video-prompt` | `skills/video-05-video-prompt/SKILL.md` | 提示词 Agent：逐段出视频 Prompt，上传 `prompt.md` 与 `Muse.ai READ ME.md` |
| 6 | `video-06-video-gen` | `skills/video-06-video-gen/SKILL.md` | 视频生成与验片 Agent：检查 `视频片段/` 完整性、帧率、一致性、动线与口音 |
| 7 | `video-07-editor` | `skills/video-07-editor/SKILL.md` | 剪辑师 Agent：本地 FFmpeg 合成 `final.mp4` + 描边字幕 + 动态身份条 + Caption |
| 8 | `video-08-pa-orchestrator` | `skills/video-08-pa-orchestrator/SKILL.md` | 老板的助理 Agent：总调度、Telegram 推送、官方 API 发布与每日数据分析 |

## 二、21 个已安装配套 Skill

| 分类 | Skill 名称 | 用途 |
|---|---|---|
| 选题与爆款 | `virality`、`viral-tiktok-content`、`viral-short-form-ideas`、`viral-outlier-finder`、`comment-buyer-intent` | 爆款拆解、异常值筛选、评论痛点与买意分析 |
| 钩子与脚本 | `viral-hooks`、`viral-short-form` | 前 1–3 秒三层钩子、高完播结构 |
| 分镜 | `ai-video-storyboard`、`film-storyboard-skill`、`storyboard-review-skill` | 多镜分镜规划与连贯性自检 |
| 生图 | `banana`、`gemini-image-generation`、`nano-banana-pro-prompts-recommend-skill` | Nano Banana / Gemini 角色一致生图与提示词 |
| 视频提示词 | `seedance-prompts`、`realistic-video-prompting`、`video-prompting`、`shortfilm-prompt` | Seedance 2.0/2.5 提示词、真实感去 AI 味、运镜与负面词 |
| 剪辑与文案 | `edit`、`ffmpeg-skill`、`hyperframes`、`viral-captions-and-ctas` | FFmpeg 紧剪/字幕/响度处理、HTML 渲染动画、防限流 Caption 与 CTA |

## 三、新开对话如何使用
1. 开工前先读 `README.md`、`01_账号与定位.md`、`02_内容与班底.md`、`06_现在做到哪.md`。
2. 涉及视频制作、生图、写 Prompt、剪辑或数据复盘时，查本页确认对应 Skill 名称，直接通过 `lookup_skill` 或读取 `skills/<skill-name>/SKILL.md` 执行。
