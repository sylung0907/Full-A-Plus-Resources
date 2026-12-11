#!/usr/bin/env node
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// ../../../actors/viral-outlier-finder/src/videos.ts
function num(v) {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const s = v.trim().replace(/,/g, "");
    if (s === "") return null;
    const m = /^(-?\d+(?:\.\d+)?)\s*([kKmMbB])?$/.exec(s);
    if (!m) return null;
    const mult = m[2] ? { k: 1e3, m: 1e6, b: 1e9 }[m[2].toLowerCase()] : 1;
    return Number(m[1]) * mult;
  }
  return null;
}
function str(v) {
  if (typeof v === "string" && v.trim() !== "") return v.trim();
  if (typeof v === "number") return String(v);
  return null;
}
function pick(row, keys) {
  if (!row || typeof row !== "object") return void 0;
  for (const k of keys) if (row[k] !== void 0 && row[k] !== null && row[k] !== "") return row[k];
  const norm = /* @__PURE__ */ new Map();
  for (const k of Object.keys(row)) norm.set(k.toLowerCase().replace(/[\s_-]/g, ""), k);
  for (const k of keys) {
    const real = norm.get(k.toLowerCase().replace(/[\s_-]/g, ""));
    if (real !== void 0 && row[real] !== void 0 && row[real] !== null && row[real] !== "") return row[real];
  }
  return void 0;
}
function toTime(v) {
  if (typeof v === "number" && Number.isFinite(v)) return v > 1e12 ? v : v * 1e3;
  if (typeof v === "string" && v.trim() !== "") {
    if (/^\d{9,13}$/.test(v.trim())) return toTime(Number(v.trim()));
    const t = Date.parse(v);
    return Number.isNaN(t) ? null : t;
  }
  return null;
}
function platformFromUrl(url) {
  if (!url) return null;
  if (/instagram\.com/i.test(url)) return "instagram";
  if (/tiktok\.com/i.test(url)) return "tiktok";
  if (/youtube\.com|youtu\.be/i.test(url)) return "youtube";
  return null;
}
function platformFromText(v) {
  const s = typeof v === "string" ? v.toLowerCase() : "";
  if (s.includes("insta") || s === "ig" || s.includes("reel")) return "instagram";
  if (s.includes("tiktok") || s === "tt") return "tiktok";
  if (s.includes("youtube") || s === "yt" || s.includes("short")) return "youtube";
  return null;
}
function handleFrom(value) {
  const s = str(value);
  if (!s) return null;
  if (!/[/.]/.test(s) || !/^https?:|\.com/i.test(s)) return s.replace(/^@/, "");
  const m = /(?:instagram\.com|tiktok\.com)\/@?([A-Za-z0-9._]+)/i.exec(s) ?? /youtube\.com\/@([A-Za-z0-9._-]+)/i.exec(s) ?? /youtube\.com\/(?:channel|c|user)\/([A-Za-z0-9._-]+)/i.exec(s);
  if (!m) return null;
  if (/^(p|reel|reels|tv|explore|stories|video|watch|shorts)$/i.test(m[1])) return null;
  return m[1];
}
function cleanKey(h) {
  return h.trim().replace(/^@/, "").replace(/\/+$/, "").toLowerCase();
}
function hashtagsOf(v, text) {
  let tags2 = [];
  if (Array.isArray(v)) {
    tags2 = v.map((h) => typeof h === "string" ? h : typeof h === "object" && h ? str(h.name ?? h.title) : null).filter((h) => !!h);
  }
  if (tags2.length === 0) tags2 = [...text.matchAll(/#([\p{L}\p{N}_]{2,50})/gu)].map((m) => m[1]);
  return [...new Set(tags2.map((h) => h.replace(/^#/, "").toLowerCase()).filter((h) => h !== ""))];
}
var HEAVY_KEYS = /* @__PURE__ */ new Set([
  "latestPosts",
  "latestIgtvVideos",
  "relatedProfiles",
  "childPosts",
  "latestComments",
  "firstComment",
  "images",
  "externalUrls",
  "musicMeta",
  "musicInfo",
  "videoMeta",
  "mediaUrls",
  "effectStickers",
  "detailedMentions",
  "subtitles",
  "descriptionLinks",
  "channelDescriptionLinks",
  "aboutChannelInfo",
  "taggedUsers",
  "coauthorProducers",
  "authorMeta",
  "audioUrl",
  "videoUrl",
  "displayUrl",
  "thumbnailUrl",
  "channelAvatarUrl",
  "channelBannerUrl",
  "channelDescription",
  "text",
  "caption",
  "desc",
  "description",
  "title",
  "hashtags",
  "mentions",
  "aiVideoDescription",
  "aiVideoSummary"
]);
function lightCopy(row) {
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (HEAVY_KEYS.has(k)) continue;
    if (v !== null && typeof v === "object" && JSON.stringify(v).length > 300) continue;
    out[k] = v;
  }
  return out;
}
function igPost(p, owner) {
  const caption = str(p.caption) ?? "";
  const type = String(p.type ?? p.productType ?? "").toLowerCase();
  const views = num(p.videoPlayCount ?? p.playCount ?? p.videoViewCount ?? p.viewCount);
  return {
    ownerHandle: str(p.ownerUsername) ?? owner,
    id: str(p.id ?? p.shortCode),
    url: str(p.url) ?? (str(p.shortCode) ? `https://www.instagram.com/reel/${String(p.shortCode)}/` : null),
    caption,
    hashtags: hashtagsOf(p.hashtags, caption),
    at: toTime(p.timestamp ?? p.takenAt),
    views: type.includes("image") || type.includes("sidecar") ? null : views,
    likes: num(p.likesCount),
    comments: p.isCommentsDisabled === true ? null : num(p.commentsCount),
    shares: num(p.sharesCount ?? p.shareCount),
    saves: null,
    durationSec: num(p.videoDuration),
    pinned: p.isPinned === true,
    sponsored: p.paidPartnership === true || p.isSponsored === true,
    original: lightCopy(p)
  };
}
function parseRow(row, groupBy = "auto") {
  if (!row || typeof row !== "object") return null;
  const author = row.authorMeta ?? row.author ?? row.authorInfo;
  if (author && typeof author === "object" && !Array.isArray(author) && (row.playCount !== void 0 || row.diggCount !== void 0 || row.stats !== void 0)) {
    const owner = str(author.name ?? author.uniqueId ?? author.username);
    if (!owner) return null;
    const scraped = groupBy === "auto" ? handleFrom(row.input) : null;
    const creator2 = scraped ?? owner;
    const stats = row.stats ?? {};
    const caption2 = str(row.text ?? row.desc ?? row.description) ?? "";
    return [{
      groupKey: `tiktok:${cleanKey(creator2)}`,
      platform: "tiktok",
      creator: creator2,
      creatorUrl: `https://www.tiktok.com/@${creator2}`,
      followers: cleanKey(creator2) === cleanKey(owner) ? num(author.fans ?? author.followerCount ?? author.followers) : null,
      owner: cleanKey(creator2) === cleanKey(owner) ? null : owner,
      id: str(row.id),
      url: str(row.webVideoUrl ?? row.url) ?? (str(row.id) ? `https://www.tiktok.com/@${owner}/video/${String(row.id)}` : null),
      caption: caption2,
      hashtags: hashtagsOf(row.hashtags, caption2),
      at: toTime(row.createTimeISO ?? row.createTime),
      views: num(row.playCount ?? stats.playCount ?? row.views),
      likes: num(row.diggCount ?? stats.diggCount ?? row.likes),
      comments: num(row.commentCount ?? stats.commentCount ?? row.comments),
      shares: num(row.shareCount ?? stats.shareCount ?? row.shares),
      saves: num(row.collectCount ?? stats.collectCount),
      durationSec: num(row.videoMeta?.duration),
      pinned: row.isPinned === true,
      sponsored: row.isAd === true || row.isSponsored === true,
      original: lightCopy(row)
    }];
  }
  if ((row.channelId !== void 0 || row.channelName !== void 0) && row.viewCount !== void 0) {
    const owner = str(row.channelUsername ?? row.channelName ?? row.channelId);
    if (!owner) return null;
    const scraped = groupBy === "auto" ? handleFrom(row.inputChannelUrl ?? row.fromYTUrl) : null;
    const creator2 = scraped && !/^UC[\w-]{20,}$/.test(scraped) ? scraped : owner;
    const caption2 = str(row.title) ?? "";
    const dur = str(row.duration);
    let durationSec = null;
    if (dur && /^\d+(:\d+){0,2}$/.test(dur)) durationSec = dur.split(":").reduce((a, b) => a * 60 + Number(b), 0);
    return [{
      groupKey: `youtube:${cleanKey(creator2)}`,
      platform: "youtube",
      creator: creator2,
      creatorUrl: str(row.channelUrl ?? row.inputChannelUrl),
      followers: num(row.numberOfSubscribers ?? row.subscriberCount),
      owner: null,
      id: str(row.id),
      url: str(row.url),
      caption: caption2,
      hashtags: hashtagsOf(row.hashtags, `${caption2} ${str(row.text) ?? ""}`),
      at: toTime(row.date ?? row.publishedAt ?? row.uploadDate),
      views: num(row.viewCount),
      likes: num(row.likes ?? row.likeCount),
      comments: row.commentsTurnedOff === true ? null : num(row.commentsCount ?? row.commentCount),
      shares: null,
      saves: null,
      durationSec,
      pinned: false,
      sponsored: row.isPaidContent === true,
      original: lightCopy(row)
    }];
  }
  if (row.ownerUsername !== void 0 && (row.likesCount !== void 0 || row.videoPlayCount !== void 0 || row.videoViewCount !== void 0) && row.followersCount === void 0) {
    const p = igPost(row, null);
    const owner = p.ownerHandle;
    if (!owner) return null;
    const scraped = groupBy === "auto" ? handleFrom(row.inputUrl ?? row.input) : null;
    const creator2 = scraped ?? owner;
    const { ownerHandle: _o, ...rest } = p;
    return [{
      ...rest,
      groupKey: `instagram:${cleanKey(creator2)}`,
      platform: "instagram",
      creator: creator2,
      creatorUrl: `https://www.instagram.com/${creator2}/`,
      followers: null,
      owner: cleanKey(creator2) === cleanKey(owner) ? null : owner
    }];
  }
  if (Array.isArray(row.latestPosts) && (row.username !== void 0 || row.followersCount !== void 0)) {
    const creator2 = str(row.username) ?? handleFrom(row.url ?? row.inputUrl);
    if (!creator2) return null;
    const followers = num(row.followersCount);
    return row.latestPosts.filter((p) => !!p && typeof p === "object").map((post) => {
      const p = igPost(post, creator2);
      const { ownerHandle, ...rest } = p;
      const owner = groupBy === "owner" && ownerHandle ? ownerHandle : creator2;
      return {
        ...rest,
        groupKey: `instagram:${cleanKey(owner)}`,
        platform: "instagram",
        creator: owner,
        creatorUrl: `https://www.instagram.com/${owner}/`,
        followers: owner === creator2 ? followers : null,
        owner: ownerHandle && cleanKey(ownerHandle) !== cleanKey(owner) ? ownerHandle : null
      };
    });
  }
  const views = num(pick(row, ["views", "viewCount", "playCount", "plays", "videoViews", "videoPlayCount", "videoViewCount", "view_count"]));
  const url = str(pick(row, ["url", "videoUrl", "video_url", "link", "postUrl", "webVideoUrl"]));
  const creator = str(pick(row, ["creator", "username", "handle", "account", "channel", "channelName", "author", "ownerUsername", "profile", "influencer"])) ?? handleFrom(pick(row, ["profileUrl", "channelUrl", "creatorUrl"])) ?? handleFrom(url);
  if (!creator || views === null) return null;
  const cleanCreator = handleFrom(creator) ?? creator;
  const platform = platformFromText(pick(row, ["platform", "network", "source", "app"])) ?? platformFromUrl(url) ?? "other";
  const caption = str(pick(row, ["caption", "title", "text", "description", "desc", "hook"])) ?? "";
  return [{
    groupKey: `${platform}:${cleanKey(cleanCreator)}`,
    platform,
    creator: cleanCreator,
    creatorUrl: str(pick(row, ["profileUrl", "channelUrl", "creatorUrl"])),
    followers: num(pick(row, ["followers", "followersCount", "subscribers", "fans", "subscriberCount"])),
    owner: null,
    id: str(pick(row, ["id", "videoId", "postId", "shortCode"])),
    url,
    caption,
    hashtags: hashtagsOf(pick(row, ["hashtags", "tags"]), caption),
    at: toTime(pick(row, ["date", "publishedAt", "postedAt", "timestamp", "createTimeISO", "createdAt", "uploadDate", "published"])),
    views,
    likes: num(pick(row, ["likes", "likesCount", "diggCount", "likeCount", "hearts"])),
    comments: num(pick(row, ["comments", "commentsCount", "commentCount"])),
    shares: num(pick(row, ["shares", "shareCount", "sharesCount"])),
    saves: num(pick(row, ["saves", "collectCount", "savesCount", "bookmarks"])),
    durationSec: num(pick(row, ["durationSec", "duration", "videoDuration", "length"])),
    pinned: /^(true|yes|1)$/i.test(String(pick(row, ["pinned", "isPinned"]) ?? "")),
    sponsored: /^(true|yes|1)$/i.test(String(pick(row, ["sponsored", "isAd", "paidPartnership"]) ?? "")),
    original: lightCopy(row)
  }];
}
function groupVideos(rows2, groupBy = "auto") {
  const groups2 = /* @__PURE__ */ new Map();
  const seen = /* @__PURE__ */ new Set();
  let unreadable2 = 0;
  let videoCount2 = 0;
  for (const row of rows2) {
    const vids = parseRow(row, groupBy);
    if (!vids || vids.length === 0) {
      unreadable2 += 1;
      continue;
    }
    for (const v of vids) {
      const dedupe = v.id ? `${v.groupKey}|${v.id}` : v.url ? `${v.groupKey}|${v.url}` : null;
      if (dedupe) {
        if (seen.has(dedupe)) continue;
        seen.add(dedupe);
      }
      let list = groups2.get(v.groupKey);
      if (!list) {
        list = [];
        groups2.set(v.groupKey, list);
      }
      if (v.followers === null && list.length > 0) v.followers = list.find((x) => x.followers !== null)?.followers ?? null;
      else if (v.followers !== null) for (const x of list) x.followers ??= v.followers;
      list.push(v);
      videoCount2 += 1;
    }
  }
  return { groups: groups2, unreadable: unreadable2, videoCount: videoCount2 };
}

// ../../../actors/viral-outlier-finder/src/outliers.ts
var DAY = 864e5;
var round = (v, dp = 2) => v === null || !Number.isFinite(v) ? null : Math.round(v * 10 ** dp) / 10 ** dp;
function median(xs) {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function short(n) {
  if (n >= 1e9) return `${round(n / 1e9, 1)}B`;
  if (n >= 1e6) return `${round(n / 1e6, 1)}M`;
  if (n >= 1e4) return `${Math.round(n / 1e3)}K`;
  if (n >= 1e3) return `${round(n / 1e3, 1)}K`;
  return String(Math.round(n));
}
function hookOf(caption) {
  const text = caption.replace(/\s+#[\p{L}\p{N}_]+/gu, "").replace(/^#[\p{L}\p{N}_]+\s*/gu, "").trim();
  const first = text.split(/\n/)[0].trim();
  const sentence = /^(.{12,140}?[.!?])(\s|$)/u.exec(first);
  const out = (sentence ? sentence[1] : first).trim();
  return out.length > 140 ? `${out.slice(0, 137).trimEnd()}...` : out;
}
function engagement(v) {
  if (!v.views || v.views <= 0) return null;
  const parts = [v.likes, v.comments, v.shares].filter((x) => typeof x === "number");
  if (parts.length === 0) return null;
  return parts.reduce((a, b) => a + b, 0) / v.views * 100;
}
function ageDays(v, now) {
  return v.at === null ? null : Math.max(0, (now - v.at) / DAY);
}
function medianWithout(sorted, value) {
  const i = sorted.indexOf(value);
  if (i < 0) return median(sorted);
  const rest = sorted.slice(0, i).concat(sorted.slice(i + 1));
  return median(rest);
}
function scoreCreatorVideos(videos2, opt2) {
  const minVideos = Math.max(3, opt2.minVideosPerCreator);
  const inWindow = (v) => opt2.lookbackDays <= 0 || v.at === null || (opt2.now - v.at) / DAY <= opt2.lookbackDays;
  const withViews = videos2.filter((v) => typeof v.views === "number" && v.views >= 0);
  let baseline = withViews.filter(inWindow);
  if (opt2.excludePinned) {
    const unpinned = baseline.filter((v) => !v.pinned);
    if (unpinned.length >= minVideos) baseline = unpinned;
  }
  const baseViews = baseline.map((v) => v.views).sort((a, b) => a - b);
  const baseER = baseline.map(engagement).filter((x) => x !== null).sort((a, b) => a - b);
  const paceList = baseline.map((v) => {
    const age = ageDays(v, opt2.now);
    return age === null ? null : v.views / Math.max(age, 1);
  }).filter((x) => x !== null).sort((a, b) => a - b);
  const enough = baseViews.length >= minVideos;
  const creatorMedian = median(baseViews);
  const first = videos2[0];
  const followers = videos2.find((v) => v.followers !== null)?.followers ?? null;
  const scored = videos2.map((v) => {
    const base = {
      platform: v.platform,
      creator: v.creator,
      creatorUrl: v.creatorUrl,
      followers,
      postedBy: v.owner,
      videoUrl: v.url,
      videoId: v.id,
      hook: hookOf(v.caption),
      caption: v.caption.length > 500 ? `${v.caption.slice(0, 497)}...` : v.caption,
      hashtags: v.hashtags,
      publishedAt: v.at === null ? null : new Date(v.at).toISOString(),
      ageDays: round(ageDays(v, opt2.now), 1),
      durationSec: v.durationSec,
      views: v.views,
      likes: v.likes,
      comments: v.comments,
      shares: v.shares,
      saves: v.saves,
      pinned: v.pinned,
      sponsored: v.sponsored
    };
    if (typeof v.views !== "number") {
      return { v, status: "no_views", detail: "No view count on this row (photo posts and carousels have none). Not charged.", fields: base };
    }
    if (!enough) {
      return { v, status: "too_few_videos", detail: `Only ${baseViews.length} video(s) with views for ${v.creator}; at least ${minVideos} are needed to know their normal. Scrape more videos per creator. Not charged.`, fields: base };
    }
    if (!inWindow(v)) {
      return { v, status: "too_old", detail: `Older than the ${opt2.lookbackDays}-day window. Not charged.`, fields: base };
    }
    const inBase = baseline.includes(v);
    const med = inBase && baseViews.length > minVideos ? medianWithout(baseViews, v.views) : creatorMedian;
    const score = med && med > 0 ? v.views / med : v.views > 0 ? 99 : 0;
    const age = ageDays(v, opt2.now);
    const pace = age === null ? null : v.views / Math.max(age, 1);
    const medPace = pace !== null && paceList.length >= minVideos ? inBase ? medianWithout(paceList, pace) : median(paceList) : null;
    const paceScore = pace !== null && medPace && medPace > 0 ? pace / medPace : null;
    const er = engagement(v);
    const medER = baseER.length >= minVideos ? er !== null && inBase ? medianWithout(baseER, er) : median(baseER) : null;
    const erVs = er !== null && medER && medER > 0 ? er / medER : null;
    let level;
    if (score >= Math.max(10, opt2.minOutlierScore)) level = "viral";
    else if (score >= Math.max(5, opt2.minOutlierScore)) level = "strong";
    else if (score >= opt2.minOutlierScore) level = "outlier";
    else if (age !== null && age < 3 && paceScore !== null && paceScore >= opt2.minOutlierScore * 1.5) level = "rising";
    else if (score >= 0.5) level = "normal";
    else level = "under";
    const isOutlier = level === "viral" || level === "strong" || level === "outlier";
    const bits = [`${short(v.views)} views, ${round(score, 1)}x ${v.creator}'s median of ${short(med ?? 0)} across ${baseViews.length} videos`];
    if (level === "rising") bits.push(`only ${round(age, 1)} day(s) old but gaining views ${round(paceScore, 1)}x faster than their usual pace, so it may still break out`);
    else if (age !== null && age < 2 && isOutlier) bits.push("still young, so the gap may grow");
    if (erVs !== null && erVs >= 1.5) bits.push(`engagement ${round(erVs, 1)}x their normal`);
    else if (erVs !== null && erVs <= 0.6 && isOutlier) bits.push(`engagement only ${round(erVs, 1)}x their normal, so the views may come from reach rather than love`);
    if (followers && followers > 0 && v.views / followers >= 3) bits.push(`views are ${round(v.views / followers, 1)}x their followers, so it reached far past their audience`);
    if (v.pinned) bits.push("pinned on the profile");
    if (v.sponsored) bits.push("a paid partnership");
    return {
      v,
      status: "ok",
      detail: null,
      fields: {
        ...base,
        outlierScore: round(score, 2),
        creatorMedianViews: med === null ? null : Math.round(med),
        paceScore: round(paceScore, 2),
        viewsPerDay: pace === null ? null : Math.round(pace),
        viewsToFollowers: followers && followers > 0 ? round(v.views / followers, 3) : null,
        engagementRate: round(er, 2),
        creatorMedianEngagementRate: round(medER, 2),
        engagementVsCreator: round(erVs, 2),
        level,
        isOutlier,
        reason: `${bits.join("; ")}.`,
        videosInBaseline: baseViews.length
      }
    };
  });
  const ok2 = scored.filter((s) => s.status === "ok").sort((a, b) => Number(b.fields.outlierScore) - Number(a.fields.outlierScore));
  ok2.forEach((s, i) => {
    s.fields.rankInCreator = i + 1;
  });
  const best = ok2[0];
  return {
    scored,
    summary: {
      creator: first?.creator ?? "",
      platform: first?.platform ?? "other",
      followers,
      videosGiven: videos2.length,
      videosInBaseline: baseViews.length,
      medianViews: creatorMedian === null ? null : Math.round(creatorMedian),
      outliers: ok2.filter((s) => s.fields.isOutlier === true).length,
      bestVideoUrl: best ? best.fields.videoUrl : null,
      bestOutlierScore: best ? best.fields.outlierScore : null,
      status: enough ? "ok" : "too_few_videos"
    }
  };
}
function hashtagLift(all2, top = 15) {
  const scored = all2.filter((s) => s.status === "ok");
  const outliers = scored.filter((s) => s.fields.isOutlier === true);
  if (outliers.length === 0 || scored.length === 0) return [];
  const count = (list) => {
    const m = /* @__PURE__ */ new Map();
    for (const s of list) for (const h of new Set(s.v.hashtags)) m.set(h, (m.get(h) ?? 0) + 1);
    return m;
  };
  const inOut = count(outliers);
  const inAll = count(scored);
  return [...inOut.entries()].filter(([, n]) => n >= 2 || outliers.length < 5).map(([hashtag, n]) => {
    const a = inAll.get(hashtag) ?? n;
    return { hashtag, outlierVideos: n, allVideos: a, lift: round(n / outliers.length / (a / scored.length), 2) };
  }).sort((x, y) => y.lift - x.lift || y.outlierVideos - x.outlierVideos).slice(0, top);
}

// common.ts
var fs = __toESM(require("node:fs"));
var path = __toESM(require("node:path"));
function parseArgs(argv) {
  const files2 = [];
  const flags2 = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq > 0) flags2[a.slice(2, eq)] = a.slice(eq + 1);
      else if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) flags2[a.slice(2)] = argv[++i];
      else flags2[a.slice(2)] = "true";
    } else files2.push(a);
  }
  return { files: files2, flags: flags2 };
}
function parseCsv(text) {
  const t = text.replace(/^﻿/, "");
  const firstLine = t.split(/\r?\n/, 1)[0] ?? "";
  const counts = [",", ";", "	", "|"].map((d) => [d, firstLine.split(d).length]);
  const delim = counts.sort((a, b) => b[1] - a[1])[0][0];
  const records = [];
  let field = "";
  let rec = [];
  let q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') {
        if (t[i + 1] === '"') {
          field += '"';
          i++;
        } else q = false;
      } else field += c;
    } else if (c === '"') q = true;
    else if (c === delim) {
      rec.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && t[i + 1] === "\n") i++;
      rec.push(field);
      field = "";
      if (rec.some((x) => x !== "")) records.push(rec);
      rec = [];
    } else field += c;
  }
  rec.push(field);
  if (rec.some((x) => x !== "")) records.push(rec);
  if (records.length === 0) return [];
  const head = records[0].map((h) => h.trim());
  return records.slice(1).map((r) => {
    const o = {};
    head.forEach((h, j) => {
      const v = (r[j] ?? "").trim();
      if (h === "") return;
      o[h] = v === "" ? null : /^-?\d+(\.\d+)?$/.test(v) && v.length < 16 ? Number(v) : v;
    });
    return o;
  });
}
function loadRows(files2) {
  if (files2.length === 0) fail("Give at least one file: a JSON array, JSONL or CSV export of your scraper rows.");
  const rows2 = [];
  for (const f of files2) {
    if (!fs.existsSync(f)) fail(`File not found: ${f}`);
    const text = fs.readFileSync(f, "utf8");
    const trimmed = text.trimStart();
    let items;
    if (/\.csv$|\.tsv$/i.test(f) || !/^[[{]/.test(trimmed)) items = parseCsv(text);
    else if (trimmed.startsWith("[")) items = JSON.parse(text);
    else {
      try {
        const one = JSON.parse(text);
        items = Array.isArray(one) ? one : Array.isArray(one?.items) ? one.items : Array.isArray(one?.rows) ? one.rows : [one];
      } catch {
        items = text.split(/\r?\n/).filter((l) => l.trim() !== "").map((l) => JSON.parse(l));
      }
    }
    for (const it of items) if (it && typeof it === "object" && !Array.isArray(it)) rows2.push(it);
  }
  return rows2;
}
function num2(v, lo, hi, d) {
  const x = Number(v);
  return v !== void 0 && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d;
}
function clean(v) {
  if (typeof v === "string") return v.replace(/\s*Not charged\.?/g, "").replace(/\s*Charged once per [^.]*\./g, "").trim();
  if (Array.isArray(v)) return v.map(clean);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)]));
  return v;
}
function fail(msg) {
  process.stderr.write(`Error: ${msg}
`);
  process.exit(2);
}
function cell(v) {
  if (v === null || v === void 0) return "";
  const s = Array.isArray(v) ? v.map((x) => typeof x === "object" ? JSON.stringify(x) : String(x)).join("; ") : typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function toCsv(rows2) {
  const cols2 = [];
  for (const r of rows2) for (const k of Object.keys(r)) if (!cols2.includes(k)) cols2.push(k);
  return [cols2.join(","), ...rows2.map((r) => cols2.map((c) => cell(r[c])).join(","))].join("\n") + "\n";
}
function writeOutputs(firstInput, tool, result, tableRows, outFlag) {
  const base = outFlag ? outFlag.replace(/\.(json|csv)$/i, "") : path.join(path.dirname(firstInput), `${path.basename(firstInput).replace(/\.[^.]+$/, "")}.${tool}`);
  fs.writeFileSync(`${base}.json`, JSON.stringify(result, null, 2));
  fs.writeFileSync(`${base}.csv`, toCsv(tableRows));
  return { json: `${base}.json`, csv: `${base}.csv` };
}
function mdTable(rows2, cols2) {
  const esc = (v) => cell(v).replace(/\|/g, "/").replace(/^"|"$/g, "").slice(0, 80);
  return [`| ${cols2.join(" | ")} |`, `| ${cols2.map(() => "---").join(" | ")} |`, ...rows2.map((r) => `| ${cols2.map((c) => esc(r[c])).join(" | ")} |`)].join("\n");
}
var FUNNEL = (actor, what) => `
For ${what}, scheduled runs or a dataset ID straight from your Apify scraper, the same rules run as the Apify actor https://apify.com/nerolabs/${actor} (pay per result).`;

// outliers.ts
var { files, flags } = parseArgs(process.argv.slice(2));
if (flags.help) {
  console.log("Usage: node viral-outliers.cjs <rows.json|.jsonl|.csv> [more files] [--min-score 2] [--min-videos 5] [--only-outliers] [--out path] [--json]");
  process.exit(0);
}
var rows = loadRows(files);
var { groups, unreadable, videoCount } = groupVideos(rows);
if (videoCount === 0) fail("None of the rows had a creator and a video. Use TikTok, Instagram Reels or YouTube scraper output, or rows with creator and views columns.");
var opt = { minOutlierScore: num2(flags["min-score"], 1.1, 1e3, 2), minVideosPerCreator: Math.round(num2(flags["min-videos"], 3, 500, 5)), lookbackDays: 0, excludePinned: true, now: Date.now() };
var all = [];
var creators = [];
for (const vids of groups.values()) {
  const r = scoreCreatorVideos(vids, opt);
  all.push(...r.scored);
  creators.push(r.summary);
}
var ok = all.filter((s) => s.status === "ok").sort((a, b) => Number(b.fields.outlierScore) - Number(a.fields.outlierScore));
ok.forEach((s, i) => {
  s.fields.rankOverall = i + 1;
});
var keep = flags["only-outliers"] ? ok.filter((s) => s.fields.isOutlier === true || s.fields.level === "rising") : ok;
var videos = keep.map((s) => ({ status: s.status, ...s.fields }));
var notScored = all.filter((s) => s.status !== "ok").map((s) => ({ creator: s.v.creator, videoUrl: s.v.url, status: s.status, statusDetail: clean(s.detail) }));
var summary = { rowsIn: rows.length, videosFound: videoCount, videosScored: ok.length, outliers: ok.filter((s) => s.fields.isOutlier === true).length, creators: groups.size, unreadableRows: unreadable };
var paths = writeOutputs(files[0], "outliers", { summary, videos, creators, hashtagsThatOverperform: hashtagLift(ok, 10), notScored }, videos, flags.out);
if (flags.json) {
  console.log(JSON.stringify({ summary, videos: videos.slice(0, 25), creators, files: paths }, null, 2));
  process.exit(0);
}
console.log(`## Viral outliers: ${summary.outliers} outlier video(s) out of ${summary.videosScored} scored, ${summary.creators} creator(s)
`);
var cols = ["rankOverall", "creator", "platform", "views", "creatorMedianViews", "outlierScore", "level", "hook", "videoUrl"].filter((c) => videos.some((r) => r[c] !== void 0));
console.log(mdTable(videos.slice(0, 15), cols));
var tags = hashtagLift(ok, 5);
if (tags.length) console.log(`
Hashtags that over-perform: ${tags.map((t) => `#${t.hashtag} (x${t.lift})`).join(", ")}`);
if (notScored.length) console.log(`
${notScored.length} video(s) not scored: ${[...new Set(notScored.map((r) => r.statusDetail ?? r.status))].slice(0, 2).join(" ")}`);
console.log(`
Full results: ${paths.json} and ${paths.csv}`);
console.log(FUNNEL("viral-outlier-finder", "big creator lists"));
