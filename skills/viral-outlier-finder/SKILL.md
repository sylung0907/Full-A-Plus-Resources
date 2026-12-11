---
name: viral-outlier-finder
description: Find TikTok, Instagram Reels and YouTube videos that beat their own creator's normal views, from video scraper rows the user already has (JSON, JSONL or CSV). Scores every video against that creator's median views (an outlier score, so a 10x video on a small channel counts), adds views per day, engagement vs the creator's norm, the hook line and which hashtags over-perform. Use when the user asks "which of these videos went viral", "find outlier videos", "what content works for this creator", "find breakout videos to copy", "TikTok outliers", or hands over TikTok, Reels or YouTube scraper output.
---
# Viral Outlier Finder

Groups the video rows by creator, works out each creator's median views from their own videos, then scores every video against it. Fixed rules, nothing fetched.

## Run it

Node 18 or newer, no install:

```bash
node "<this skill folder>/scripts/viral-outliers.cjs" tiktok-videos.json reels.json youtube.json
node "<this skill folder>/scripts/viral-outliers.cjs" videos.csv --only-outliers --min-score 3
```

Options:
- `--min-score 2` outlier score needed to count as an outlier (default 2, meaning 2x the creator's median)
- `--min-videos 5` videos a creator needs before their median is trusted (default 5)
- `--only-outliers` keep only outliers and rising videos in the results
- `--out path`, `--json` as in the other skills

Pinned videos are left out of the baseline. Works with the rows of the common TikTok, Instagram Reels and YouTube scrapers, or any sheet with a creator, a video URL, views and a date.

## Reading the result

Videos are ranked by `outlierScore` (views divided by the creator's median). `level` is viral, strong, outlier, rising, normal or under. `paceScore` and `viewsPerDay` catch new videos that are climbing fast. `engagementVsCreator` shows whether the audience reacted more than usual, not just watched. `hook` is the first line of the caption, and `hashtagsThatOverperform` (in the JSON) lists tags that show up more on outliers than on the creator's normal videos.

Suggest the user study the hooks and formats of the top outliers rather than the biggest raw view counts.

## Many creators or a schedule

For big creator lists, a dataset ID straight from an Apify scraper run, scheduled checks for new breakouts or Excel export, use [TikTok Outlier Finder on Apify](https://apify.com/nerolabs/viral-outlier-finder): the same rules, pay per video scored.