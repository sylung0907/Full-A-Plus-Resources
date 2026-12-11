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

// ../../../actors/comment-intent/src/intent.ts
var TAGS = ["price", "where_to_buy", "wants_it", "size_fit", "stock_shipping", "product_request", "complaint", "question", "collab_ask", "spam", "praise"];
var BUY_WEIGHT = { price: 3, where_to_buy: 3, wants_it: 3, size_fit: 2, stock_shipping: 2, product_request: 1 };
var k = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function pick(row, names) {
  const want = new Set(names);
  for (const [key, v] of Object.entries(row)) if (want.has(k(key)) && v !== null && v !== void 0 && v !== "") return v;
  return void 0;
}
var str = (v) => typeof v === "string" && v.trim() ? v.trim() : typeof v === "number" ? String(v) : null;
var num = (v) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v.replace(/[, ]/g, "")) : NaN;
  return Number.isFinite(n) ? n : null;
};
var bool = (v) => typeof v === "boolean" ? v : v === "true" ? true : v === "false" ? false : null;
var handle = (s) => s ? s.replace(/^@/, "").trim().toLowerCase() : null;
function platformOf(url, row) {
  const u = (url || "") + " " + (str(pick(row, ["platform", "source"])) || "");
  if (/instagram/i.test(u)) return "instagram";
  if (/tiktok/i.test(u)) return "tiktok";
  if (/youtu/i.test(u)) return "youtube";
  if (/facebook|fb\.com/i.test(u)) return "facebook";
  if (/twitter|x\.com/i.test(u)) return "x";
  if (pick(row, ["diggcount", "uniqueid"])) return "tiktok";
  if (pick(row, ["votecount", "authorischannelowner"])) return "youtube";
  return "other";
}
function readComments(rows2, ownerUsernames = []) {
  const owners = new Set(ownerUsernames.map((o) => handle(o)).filter(Boolean));
  const out = [];
  const add = (row, parent) => {
    const text = str(pick(row, ["text", "comment", "commenttext", "body", "content", "message", "textoriginal", "textdisplay"]));
    if (!text) return;
    const owner = row.owner && typeof row.owner === "object" ? row.owner : null;
    const user = row.user && typeof row.user === "object" ? row.user : null;
    const username = str(pick(row, ["ownerusername", "uniqueid", "username", "author", "authorname", "authordisplayname", "user", "name", "profilename", "commenter"])) ?? (owner ? str(pick(owner, ["username"])) : null) ?? (user ? str(pick(user, ["uniqueid", "username", "name"])) : null);
    const postUrl = str(pick(row, ["posturl", "videoweburl", "videourl", "pageurl", "inputurl", "url", "mediaurl", "permalink"])) ?? parent?.postUrl ?? null;
    const isOwnerFlag = bool(pick(row, ["authorischannelowner", "isowner", "isauthor", "bycreator"]));
    const signals = ["likedbyauthor", "pinnedbyauthor", "hascreatorheart", "likedbycreator", "ispinned"].map((n) => bool(pick(row, [n]))).filter((b) => b !== null);
    const c = {
      id: str(pick(row, ["id", "cid", "commentid"])),
      parentId: parent?.id ?? str(pick(row, ["replytocid", "repliestoid", "parentid", "parentcommentid", "inreplyto"])),
      text,
      username,
      likes: num(pick(row, ["likescount", "diggcount", "votecount", "likes", "likecount", "upvotes", "reactions"])) ?? 0,
      replyCount: num(pick(row, ["repliescount", "replycommenttotal", "replycount", "replies_count"])),
      postUrl,
      commentUrl: str(pick(row, ["commenturl", "commentlink"])),
      time: str(pick(row, ["timestamp", "createtimeiso", "date", "createdat", "publishedat", "publishedtimetext", "time"])),
      platform: platformOf(postUrl, row),
      byOwner: isOwnerFlag === true || !!username && owners.has(handle(username)),
      ownerSignal: signals.length ? signals.some(Boolean) : null,
      row
    };
    out.push(c);
    const nested = row.replies;
    if (Array.isArray(nested)) {
      for (const r of nested) if (r && typeof r === "object" && !Array.isArray(r)) add(r, c);
    }
  };
  for (const r of rows2) add(r, null);
  return out;
}
var B = "(?:^|[^\\p{L}\\p{N}])";
var E = "(?=$|[^\\p{L}\\p{N}])";
var w = (s) => B + "(?:" + s + ")" + E;
var RULES = {
  price: [
    w("how much|price list|pricing"),
    "what(?:'s| is) the (?:price|cost)",
    w("price pl[sz]e?|price please|price\\?"),
    w("cu[a\xE1]nto (?:cuesta|vale|sale|cobran|es)|cu[a\xE1]nto|precio|precios|costo|valor"),
    w("quanto (?:custa|\xE9|e|fica|costa)|pre[c\xE7]o|pre[c\xE7]os"),
    w("combien|prix|tarif"),
    w("wie ?viel|preis|kostet"),
    w("prezzo|quanto costa|costo")
  ],
  where_to_buy: [
    "where (?:can|do|could|should) (?:i|we|u|you) (?:buy|get|order|find|purchase|grab|shop)",
    w("where to (?:buy|get|order)"),
    w("link pl[sz]e?|link please|drop the link|send (?:me )?the link|link in bio\\?|shop link|where(?:'s| is) (?:the|that|this) [\\p{L} ]{2,40}(?:\\?| at)|where (?:my|the|that|this) [\\p{L} ]{2,40} at"),
    w("is (?:it|this) on amazon|do you sell|can i order|how (?:do|can) i (?:order|buy|get)|where is it sold|available where|sold where"),
    w("d[o\xF3]nde (?:lo |la |los |las )?(?:compro|consigo|venden|compra|se compra|lo puedo comprar|puedo comprar)|d[o\xF3]nde (?:se )?consigue|link porfa|pasame el link|p[a\xE1]sen el link"),
    w("onde (?:compr[ao]|encontr[ao]|vende|acho)|onde eu compro|cad[e\xEA] o link"),
    w("o[u\xF9] (?:acheter|le trouver|commander)"),
    w("wo (?:kann ich|kaufen|gibt es)"),
    w("dove (?:si compra|lo compro|comprarlo|posso comprare)")
  ],
  wants_it: [
    w("i (?:need|want|neeed+|neeeed) (?:this|these|that|it|one|them|those|the)|need (?:this|these|it) (?:so bad|asap|now)|i need it|i want it|want one"),
    w("i(?:'ll| will| wanna|'m gonna| am gonna| gotta) (?:buy|get|order|cop|grab)|i will buy|ordering|ordered|just (?:bought|ordered|copped)|copped|adding to (?:my )?cart|added to (?:my )?cart|in my cart"),
    w("take my money|my (?:bank|wallet|bank acc(?:ount)?)|shut up and take|instant buy|must have|must buy|need in my life|need it in my life"),
    w("which (?:one|colou?r|size) (?:should|do) i (?:get|buy|choose)|can'?t decide which|interested|info pl[sz]e?|more info|dm (?:me )?(?:the )?(?:price|info|details|link)|dm sent|check (?:your )?dm|sent you a dm|inbox me"),
    w("lo quiero|la quiero|los quiero|las quiero|quiero (?:uno|una|esto|eso|este|esta|unos|unas)|lo necesito|la necesito|necesito (?:esto|eso|uno|una)|me lo compro|me la compro|ya lo compr[e\xE9]|cu[a\xE1]l elegir|no s[e\xE9] cu[a\xE1]l elegir|interesad[oa]|info porfa|m[a\xE1]s info|informaci[o\xF3]n"),
    w("eu quero|quero (?:um|uma|esse|essa|isso)|preciso (?:disso|desse|dessa)|j[a\xE1] comprei|vou comprar|interessad[oa]|mais informa[c\xE7][o\xF5]es"),
    w("je (?:le |la )?veux|j'en veux|je vais (?:l'acheter|acheter)"),
    w("ich will (?:das|es|haben)|brauch(?:e)? das"),
    w("lo voglio|la voglio|ne voglio")
  ],
  size_fit: [
    w("what size|which size|size guide|size chart|sizing|true to size|tts|runs? (?:small|big|large)|fit (?:true|small|big)|how (?:does|do) (?:it|they|these) fit|size (?:up|down)|plus size|petite|what size is (?:she|he) wearing"),
    w("qu[e\xE9] talla|cu[a\xE1]l talla|tallas?|tallaje|horma"),
    w("qual (?:o )?tamanho|tamanhos?|numera[c\xE7][a\xE3]o"),
    w("quelle taille|taille"),
    w("welche gr[o\xF6](?:\xDF|ss)e|gr[o\xF6](?:\xDF|ss)e"),
    w("che taglia|taglie|taglia")
  ],
  stock_shipping: [
    w("restock|re-stock|back in stock|in stock\\??|out of stock|sold out|sells? out|available (?:in|at|for)|availability|when (?:does|will|is) (?:it|this|they) (?:drop|launch|release|come out|available|back)|release date|drop date"),
    w("(?:was|wasn't|isn't|is not|was not|not|un)available|do you ship|ship(?:ping)? to|deliver(?:y)? to|delivery|international shipping|ship internationally|shipping (?:cost|time)"),
    w("agotad[oa]s?|hay stock|tienen stock|env[i\xED]os?|env[i\xED]an a|hacen env[i\xED]os|disponible|disponibles|cu[a\xE1]ndo (?:sale|llega|vuelve)"),
    w("esgotad[oa]s?|tem estoque|frete|entrega(?:m)?|envia(?:m)? para|dispon[i\xED]vel"),
    w("rupture|en stock|livraison|livrez"),
    w("ausverkauft|versand|lieferung|lieferbar"),
    w("esaurit[oa]|spedizione|disponibile")
  ],
  product_request: [
    w("bring (?:it |them |this |these |that |the [\\p{L} ]{1,30} )?back|please (?:make|bring|do|drop|add|release)|make (?:this|it|these|one|them) in|need (?:this|it|these) in|(?:do|drop) (?:a|an|this|it) in|do a [\\p{L} ]{1,30} drop|drop (?:this|it|more|again)|more colou?rs|other colou?rs|in (?:black|white|grey|gray|navy|pink|blue|green|red|brown|beige) (?:please|pls|plz)"),
    w("vuelvan a (?:sacar|traer)|saquen|traigan|que vuelva|hagan (?:uno|una|m[a\xE1]s)|en (?:negro|blanco|rosa|azul) porfa"),
    w("tragam de volta|fa[c\xE7]am|voltem com|relancem"),
    w("ramenez|refaites"),
    w("bringt (?:es|das) zur[u\xFC]ck"),
    w("riportate")
  ],
  complaint: [
    w("website (?:is )?down|site (?:is )?down|app (?:is )?down|can'?t (?:check ?out|order|log ?in|pay)|checkout (?:is )?(?:broken|not working)|never (?:arrived|received|came|got)|still (?:waiting|haven'?t)|where is my (?:order|package|refund)|my order|refund|return policy|scam|scammed|(?:is )?(?:it|this|that)(?:'s| is) fake|fake (?:product|item|one)|rip ?off|ripped|fell apart|broke after|(?:doesn't|does not|didn't|did not|won't) last|keeps? (?:breaking|ripping)|stopped working|poor quality|bad quality|cheap quality|customer service|no (?:reply|response|one answers)|wrong (?:size|item|order|colou?r)|disappointed|disappointing|worst|terrible|awful|garbage|trash|dog ?shit|overpriced|too expensive|so expensive|so limited|too limited|why (?:so|is it so) limited|sold out (?:in|so fast|again)|false advertising|misleading|unsubscribe"),
    w("estafa|nunca (?:lleg[o\xF3]|me lleg[o\xF3])|reembolso|devoluci[o\xF3]n|mala calidad|p[e\xE9]sima|p[e\xE9]simo|enga[\xF1n]o|muy caro|car[i\xED]simo|no responden|mi pedido"),
    w("golpe|nunca chegou|reembolso|p[e\xE9]ssim[oa]|qualidade ruim|muito caro|meu pedido"),
    w("arnaque|jamais re[c\xE7]u|remboursement|nul|trop cher"),
    w("betrug|nie angekommen|r[u\xFC]ckerstattung|zu teuer|schlechte qualit[a\xE4]t"),
    w("truffa|mai arrivato|rimborso|troppo caro")
  ],
  question: [],
  collab_ask: [
    w("collab|collaborat(?:e|ion)|ambassador|brand ambassador|sponsor|sponsorship|partner(?:ship)? with|work with (?:you|u)|i(?:'m| am) an? (?:[\\p{L}]+ )?(?:creator|influencer|athlete|model|ugc creator)|ugc|pr package|send me (?:some|free|a)|free (?:pieces|stuff|products?|samples?|merch)|can i (?:get|have) (?:some )?free|patrocin(?:a|io|ar|en|ame)|colaboraci[o\xF3]n|colabora[c\xE7][a\xE3]o|parceria|me patrocinan")
  ],
  spam: [
    w("check (?:out )?my (?:page|profile|story|bio|channel|account|reel)|look at my (?:story|page|profile)|follow (?:me|back|my)|f4f|l4l|sub4sub|visit my|dm (?:me )?for (?:promo|promotion|collab|shoutout)|promo(?:te)? (?:it|your)|shout ?out for shout ?out|crypto|bitcoin|forex|investment|earn \\$|make money|whatsapp|telegram|onlyfans|giveaway winner|you (?:have )?won"),
    "https?://",
    "\\+\\d[\\d ]{8,}"
  ],
  praise: [
    w("love (?:this|it|these|that|them|you|u)|loveee*|obsessed|amazing|beautiful|gorgeous|stunning|so (?:cute|good|nice|pretty|comfy|soft)|perfect|fire|goated|best (?:brand|ever|quality)|slay|iconic|so comfy|looks? (?:so )?(?:good|great|amazing|comfy)|nice|great|cute|wow"),
    w("me encanta|hermos[oa]|precios[oa]|bell[i\xED]sim[oa]|incre[i\xED]ble|lo mejor|qu[e\xE9] lindo|lind[oa]|bonit[oa]|amo (?:esto|esse|essa)|perfeit[oa]|maravilhos[oa]|lindo demais|magnifique|j'adore|sch[o\xF6]n|wundersch[o\xF6]n|bellissim[oa]|stupend[oa]")
  ]
};
var QUESTION_START = new RegExp("^\\s*(?:how|what|when|where|which|why|who|is|are|can|could|do|does|did|will|would|should|any|anyone|c[o\xF3]mo|qu[e\xE9]|cu[a\xE1]ndo|d[o\xF3]nde|cu[a\xE1]l|por ?qu[e\xE9]|hay|tienen|como|quando|onde|qual|tem|comment|quand|o[u\xF9]|est-ce|wie|was|wann|wo|gibt|come|dove|perch[e\xE9])" + E, "iu");
function compile(extra) {
  const out = {};
  for (const t of TAGS) {
    const list2 = RULES[t].map((p) => new RegExp(p, "iu"));
    for (const word of extra?.[t] ?? []) {
      const clean2 = String(word).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").slice(0, 80);
      if (clean2) list2.push(new RegExp(w(clean2), "iu"));
    }
    out[t] = list2;
  }
  return out;
}
var LANG_WORDS = {
  en: ["the", "this", "is", "and", "you", "i", "it", "please", "love", "what", "how", "my", "need", "want"],
  es: ["el", "la", "que", "es", "de", "y", "lo", "por", "para", "quiero", "donde", "cuanto", "porfa", "muy", "esta", "los"],
  pt: ["o", "que", "\xE9", "de", "e", "n\xE3o", "muito", "quero", "onde", "quanto", "voc\xEA", "isso", "essa", "pra"],
  fr: ["le", "la", "est", "et", "je", "vous", "pas", "tr\xE8s", "les", "une", "o\xF9", "combien", "c'est"],
  de: ["der", "die", "das", "ist", "und", "ich", "nicht", "sehr", "wo", "wie", "ein", "eine"],
  it: ["il", "che", "\xE8", "di", "e", "non", "molto", "voglio", "dove", "quanto", "questo", "bellissimo"]
};
function language(text) {
  const words = text.toLowerCase().split(/[^\p{L}']+/u).filter(Boolean);
  if (words.length === 0) return null;
  let best = null, bestN = 0;
  for (const [lang, list2] of Object.entries(LANG_WORDS)) {
    const set = new Set(list2);
    const n = words.filter((x) => set.has(x)).length;
    if (n > bestN) {
      best = lang;
      bestN = n;
    }
  }
  return best;
}
function tagText(text, rules) {
  const t = text.toLowerCase().replace(/[\u2018\u2019\u02bc`´]/g, "'");
  const tags = [];
  for (const tag of TAGS) {
    if (tag === "question") continue;
    if (rules[tag].some((r) => r.test(t))) tags.push(tag);
  }
  if (!tags.includes("price") && (t.split(/\s+/).length <= 5 || /\?/.test(t)) && new RegExp(w("price|prices|cost|costs|pp|pc"), "iu").test(t) && !/price of|cost (?:me|us|him|her|them)/.test(t)) tags.splice(0, 0, "price");
  if (!tags.includes("where_to_buy") && !tags.includes("complaint") && t.split(/\s+/).length <= 6 && new RegExp(w("link|links|website|site|url"), "iu").test(t) && !/discord|channel|video|tutorial|song|music/.test(t)) tags.push("where_to_buy");
  if (/\?|¿/.test(t) || QUESTION_START.test(t)) tags.push("question");
  if (tags.includes("spam") && tags.some((x) => BUY_WEIGHT[x] && x !== "product_request") && !/follow|crypto|bitcoin|whatsapp|telegram|onlyfans|check (?:out )?my|look at my/.test(t)) {
    tags.splice(tags.indexOf("spam"), 1);
  }
  return tags;
}
var REPLY_TIP = {
  price: "Reply with the price and the product link.",
  where_to_buy: "Reply with the product link or where it is sold.",
  wants_it: "Reply with the product link and a nudge (stock, sizes, offer).",
  size_fit: "Reply with the size guide and your fit advice.",
  stock_shipping: "Reply with stock, restock or shipping details.",
  product_request: "Log the request; reply that you have passed it on.",
  complaint: "Reply fast and move it to DMs or support.",
  collab_ask: "Send to whoever handles creator partnerships."
};
function tagComments(rows2, opts = {}) {
  const rules = compile(opts.extraKeywords);
  const comments = readComments(rows2, opts.ownerUsernames ?? []);
  const minIntent = Math.max(1, opts.minIntent ?? 2);
  const maxLeads = Math.max(1, Math.min(500, opts.maxLeads ?? 100));
  const hide = opts.hideUsernames === true;
  const answeredIds = /* @__PURE__ */ new Set();
  for (const c of comments) if (c.byOwner && c.parentId) answeredIds.add(c.parentId);
  const ownerKnown = comments.some((c) => c.byOwner) || comments.some((c) => c.ownerSignal !== null);
  const tagged = [];
  const counts = Object.fromEntries(TAGS.map((t) => [t, 0]));
  const emojiOnly = { n: 0 };
  const langCount = {};
  let read = 0, ownerComments = 0;
  for (const c of comments) {
    if (c.byOwner) {
      ownerComments++;
      continue;
    }
    read++;
    if (!/[\p{L}\p{N}]/u.test(c.text)) emojiOnly.n++;
    const tags = tagText(c.text, rules);
    for (const t of tags) counts[t]++;
    let score = 0;
    for (const t of tags) score += BUY_WEIGHT[t] ?? 0;
    if (tags.includes("question") && score > 0) score += 0.5;
    if (tags.includes("spam") || tags.includes("collab_ask")) score = Math.min(score, 1);
    if (score > 0) score += Math.min(2, Math.log10(1 + c.likes) * 0.8);
    const lang = language(c.text);
    if (lang) langCount[lang] = (langCount[lang] ?? 0) + 1;
    const answered = c.id && answeredIds.has(c.id) ? true : c.ownerSignal === true ? true : ownerKnown ? false : null;
    const top = ["price", "where_to_buy", "wants_it", "size_fit", "stock_shipping", "complaint", "product_request", "collab_ask"].find((t) => tags.includes(t));
    tagged.push({
      username: hide ? null : c.username,
      platform: c.platform,
      text: c.text.slice(0, 500),
      tags,
      intentScore: Math.round(score * 10) / 10,
      language: lang,
      likes: c.likes,
      answered,
      postUrl: c.postUrl,
      commentUrl: c.commentUrl,
      time: c.time,
      replyTip: top ? REPLY_TIP[top] : null,
      _c: c
    });
  }
  const strip = ({ _c, ...rest2 }) => rest2;
  const leadsAll = tagged.filter((t) => t.intentScore >= minIntent).sort((a, b) => Number(a.answered === true) - Number(b.answered === true) || b.intentScore - a.intentScore || b.likes - a.likes);
  const leads2 = leadsAll.slice(0, maxLeads).map((t, i) => ({ rank: i + 1, ...strip(t) }));
  const complaints = tagged.filter((t) => t.tags.includes("complaint") && !t.tags.includes("spam")).sort((a, b) => b.likes - a.likes).slice(0, 20).map(strip);
  const reqCount = /* @__PURE__ */ new Map();
  const reqRe = new RegExp(B + "(?:restock|re-stock|bring back|bring (?:it|them|this|these|that) back|make (?:this|it|these|one|them)(?: [\\p{L}]+)? in|need (?:this|it|these) in|do a|drop)\\s+(?:the |your |my |a |an |some |more )?([\\p{L}\\d' -]{3,40}?)\\s*(?=[!?.,]|\\p{Extended_Pictographic}|$| please| pls| plz| again| for| and| drop)", "iu");
  for (const t of tagged) {
    if (!t.tags.includes("product_request") && !(t.tags.includes("stock_shipping") && /restock|bring/i.test(t.text))) continue;
    const m = t.text.toLowerCase().match(reqRe);
    const what = (m?.[1] || "").replace(/\s+/g, " ").trim();
    if (!what || what.length < 3 || /^(?:this|that|it|one|this one|that one|them|these|those|more|again)$/.test(what)) continue;
    const cur = reqCount.get(what) ?? { n: 0, likes: 0, example: t.text.slice(0, 200) };
    cur.n++;
    cur.likes += t.likes;
    reqCount.set(what, cur);
  }
  const requests = [...reqCount.entries()].sort((a, b) => b[1].n - a[1].n || b[1].likes - a[1].likes).slice(0, 25).map(([what, v]) => ({ request: what, comments: v.n, likes: v.likes, example: v.example }));
  const posts = /* @__PURE__ */ new Map();
  for (const t of tagged) {
    const key = t.postUrl ?? "(no post url)";
    if (!posts.has(key)) posts.set(key, []);
    posts.get(key).push(t);
  }
  const perPost = [...posts.entries()].map(([postUrl, list2]) => {
    const buyers2 = list2.filter((t) => t.intentScore >= minIntent);
    return {
      postUrl,
      platform: list2[0]?.platform ?? "other",
      comments: list2.length,
      buyerComments: buyers2.length,
      buyerShare: list2.length ? Math.round(buyers2.length / list2.length * 1e3) / 10 : 0,
      unansweredBuyers: buyers2.filter((t) => t.answered === false).length,
      questions: list2.filter((t) => t.tags.includes("question")).length,
      complaints: list2.filter((t) => t.tags.includes("complaint")).length,
      topQuestions: list2.filter((t) => t.tags.includes("question") && !t.tags.includes("spam")).sort((a, b) => b.likes - a.likes).slice(0, 3).map((t) => t.text.slice(0, 200))
    };
  }).sort((a, b) => b.buyerComments - a.buyerComments || b.comments - a.comments).slice(0, 200);
  const buyers = tagged.filter((t) => t.intentScore >= minIntent);
  const pct = (n) => read ? Math.round(n / read * 1e3) / 10 : 0;
  const summary = {
    commentsRead: read,
    ownerCommentsSkipped: ownerComments,
    posts: posts.size,
    platforms: [...new Set(tagged.map((t) => t.platform))],
    buyerComments: buyers.length,
    buyerShare: pct(buyers.length),
    unansweredBuyers: buyers.filter((t) => t.answered === false).length,
    answeredKnown: ownerKnown,
    tagCounts: counts,
    tagShare: Object.fromEntries(TAGS.map((t) => [t, pct(counts[t])])),
    emojiOnly: emojiOnly.n,
    languages: Object.fromEntries(Object.entries(langCount).sort((a, b) => b[1] - a[1])),
    note: ownerKnown ? "answered = the account owner replied under it, or liked, pinned or hearted it (as far as the rows show)." : "answered is null: the rows do not show owner replies. Pass ownerUsernames and include replies in the scrape to see unanswered buyers."
  };
  const out = { summary, leads: leads2, complaints, requests, perPost };
  if (opts.includeRows) {
    out.rows = tagged.map((t) => ({ ...t._c.row, replies: void 0, intent_tags: t.tags.join(", "), intent_score: t.intentScore, intent_answered: t.answered, intent_reply_tip: t.replyTip }));
  }
  return out;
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
function list(v) {
  return v ? v.split(",").map((s) => s.trim()).filter(Boolean) : [];
}
function clean(v) {
  if (typeof v === "string") return v.replace(/\s*Not charged\.?/g, "").replace(/\s*Charged once per [^.]*\./g, "").trim();
  if (Array.isArray(v)) return v.map(clean);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k2, x]) => [k2, clean(x)]));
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
  for (const r of rows2) for (const k2 of Object.keys(r)) if (!cols2.includes(k2)) cols2.push(k2);
  return [cols2.join(","), ...rows2.map((r) => cols2.map((c) => cell(r[c])).join(","))].join("\n") + "\n";
}
function writeOutputs(firstInput, tool, result, tableRows2, outFlag) {
  const base = outFlag ? outFlag.replace(/\.(json|csv)$/i, "") : path.join(path.dirname(firstInput), `${path.basename(firstInput).replace(/\.[^.]+$/, "")}.${tool}`);
  fs.writeFileSync(`${base}.json`, JSON.stringify(result, null, 2));
  fs.writeFileSync(`${base}.csv`, toCsv(tableRows2));
  return { json: `${base}.json`, csv: `${base}.csv` };
}
function mdTable(rows2, cols2) {
  const esc = (v) => cell(v).replace(/\|/g, "/").replace(/^"|"$/g, "").slice(0, 80);
  return [`| ${cols2.join(" | ")} |`, `| ${cols2.map(() => "---").join(" | ")} |`, ...rows2.map((r) => `| ${cols2.map((c) => esc(r[c])).join(" | ")} |`)].join("\n");
}
var FUNNEL = (actor, what) => `
For ${what}, scheduled runs or a dataset ID straight from your Apify scraper, the same rules run as the Apify actor https://apify.com/nerolabs/${actor} (pay per result).`;

// intent.ts
var { files, flags } = parseArgs(process.argv.slice(2));
if (flags.help) {
  console.log(`Usage: node comment-intent.cjs <comments.json|.jsonl|.csv> [more files] [--owners mybrand,me] [--min-intent 2] [--max-leads 100] [--hide-usernames] [--extra wants_it=preorder;restock,price=quanto] [--out path] [--json]
Tags: ${TAGS.join(", ")}`);
  process.exit(0);
}
var rows = loadRows(files);
if (readComments(rows).length === 0) fail("None of the rows had comment text (a text or comment column). Use Instagram, TikTok or YouTube comment scraper output.");
var extraKeywords;
if (flags.extra) {
  extraKeywords = {};
  for (const part of flags.extra.split(",")) {
    const [tag, words] = part.split("=");
    if (tag && words && TAGS.includes(tag.trim())) extraKeywords[tag.trim()] = words.split(";").map((w2) => w2.trim()).filter(Boolean);
  }
}
var res = clean(tagComments(rows, {
  ownerUsernames: list(flags.owners),
  extraKeywords,
  minIntent: flags["min-intent"] ? num2(flags["min-intent"], 1, 10, 2) : void 0,
  maxLeads: flags["max-leads"] ? num2(flags["max-leads"], 1, 1e5, 100) : void 0,
  hideUsernames: flags["hide-usernames"] === "true",
  includeRows: true
}));
var leads = res.leads ?? [];
var tableRows = res.rows ?? leads;
var { rows: _r, ...rest } = res;
var paths = writeOutputs(files[0], "comment-intent", rest, tableRows, flags.out);
if (flags.json) {
  console.log(JSON.stringify({ ...rest, leads: leads.slice(0, 25), files: paths }, null, 2));
  process.exit(0);
}
console.log(`## Comment buyer intent: ${leads.length} buyer lead(s)
`);
var sm = res.summary ?? {};
console.log(`Read ${sm.commentsRead ?? "?"} comments on ${sm.posts ?? "?"} post(s) (${(sm.platforms ?? []).join(", ")}): ${sm.buyerComments ?? 0} from buyers (${sm.buyerShare ?? 0}%), ${sm.answeredKnown ? `${sm.unansweredBuyers ?? 0} still unanswered.` : "Add --owners <your handle> to see which are still unanswered."}`);
if (sm.tagCounts) console.log(`Tags: ${Object.entries(sm.tagCounts).filter(([, v]) => Number(v) > 0).map(([k2, v]) => `${k2} ${v}`).join(", ")}.
`);
var cols = ["username", "text", "tags", "intentScore", "answered", "replyTip", "postUrl"].filter((c) => leads.some((r) => r[c] !== void 0));
if (leads.length) console.log(mdTable(leads.slice(0, 15), cols));
console.log(`
Full results: ${paths.json} (summary and leads) and ${paths.csv} (every comment with intent tags and score)`);
console.log(FUNNEL("instagram-comments-analyzer", "big comment sets"));
