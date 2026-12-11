---
name: comment-buyer-intent
description: Find the buyers hiding in Instagram, TikTok and YouTube comments, from comment scraper rows the user already has (JSON, JSONL or CSV). Tags every comment by intent in English, Spanish, Portuguese, French, German and Italian (price ask, where to buy, wants it, size or fit, stock or shipping, product request, complaint, collab ask, spam, praise), scores buyer intent, and lists warm commenters unanswered first with a reply tip each. Use when the user asks "who in my comments wants to buy", "find leads in comments", "which comments should we reply to", "comment analysis", "what are people asking in the comments", or hands over comment scraper output.
---
# Comment Buyer Intent

Keyword and pattern rules in 6 languages, with guards against idioms (for example "the price of fame" is not a price question). No AI fee, nothing fetched. Nested replies are read, and replies from the brand mark a comment as answered.

## Run it

Node 18 or newer, no install:

```bash
node "<this skill folder>/scripts/comment-intent.cjs" comments.json --owners mybrand
node "<this skill folder>/scripts/comment-intent.cjs" ig-comments.json tiktok-comments.json --owners mybrand,founder --min-intent 3
```

Options:
- `--owners handle,handle` the brand's or creator's own handles: their comments are skipped and their replies mark a comment answered (without it, answered is unknown)
- `--min-intent 2` score needed to count as a buyer lead (default 2, 1 to 10)
- `--max-leads 100` leads listed (default 100)
- `--extra wants_it=preorder;restock,price=quanto` extra words per tag
- `--hide-usernames` leave usernames out of the output
- `--out path`, `--json` as in the other skills

## Reading the result

The Markdown table is the lead list: `username`, the comment `text`, `tags`, `intentScore`, `answered` and a `replyTip` (for example "Reply with the price and the product link"). The JSON has the full `summary` (comments read, buyer share, tag counts, languages) and the leads; the CSV has every comment with its intent tags and score, so the user can sort or filter it.

Suggest replying to unanswered price, where-to-buy and stock questions first: they are the closest to a sale.

## Big comment sets or a schedule

For big comment sets, a dataset ID straight from an Apify comment scraper run, scheduled checks of new comments or Excel export, use [Instagram Comments Analyzer on Apify](https://apify.com/nerolabs/instagram-comments-analyzer): the same rules, pay per comment.