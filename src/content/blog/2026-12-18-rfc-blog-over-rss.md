---
title: "RFC 9999: A Standard for Seating Group Chat Members over RSS"
description: "Group members who fail to open this document within 24 hours SHALL be considered to have left the table (下桌)."
pubDate: 2026-12-18
authors: [nova]
tags:
- blog
lang: zh
---

> Network Working Group  
> Request for Comments: 9999  
> Category: Experimental  
> December 18, 2026

## 1. Abstract

Personal blog posts are rarely opened by humans on their own. This document defines a protocol for pushing blog posts into a group chat through an RSS bot. The chat is modeled as a table (桌), and each pushed post is an invitation to take a seat (上桌).

## 2. Terminology

The key words MUST, SHOULD, SHALL, and MAY in this document are to be interpreted as described in RFC 2119, subject to the host's mood.

- Origin: a personal blog serving `rss.xml` on an irregular schedule.
- Bot: a polling client that fetches `rss.xml` and posts updates to the chat. It is the only reliable participant in the system.
- Peer: a group chat member. A peer MAY open the link and SHOULD reply with at least a sticker. Silence is treated as abandonment.

## 3. Protocol flow

The Origin publishes a post and adds an `<item>` entry to `rss.xml`. On the next polling cycle, the Bot extracts the title, description, and link, then broadcasts an invitation to the chat. The Origin MUST rewrite site-relative links to full URLs before publishing the feed, or peers who click will hit a dead path.

If a peer replies with "我真的有点不太理解你，我没有兴趣" ("I really don't quite get you. Not interested."), a conformant host MUST first respond with "好的明白" ("Got it."), and SHOULD then broadcast `<peer>下桌` to the group (for example, "米哈游下桌"). If nobody responds at all, the host MAY send "顶峰见" ("See you at the summit.") and close the session.

A typical exchange looks like this:

```http
GET /blog/rss.xml HTTP/1.1
Host: nova.gal
User-Agent: TableRSSBot/1.0

HTTP/1.1 200 OK
Content-Type: application/xml; charset=utf-8
X-Table-Size: 365

INVITE group://table-01 TABLE/1.0
Title: RFC 9999: A Standard for Seating Group Chat Members over RSS
X-Deadline: 24h

TABLE/1.0 200 上桌 (Seated)
X-Ack: 好的明白

CLOSE group://table-01 TABLE/1.0
X-Table-Remaining: 3
X-Bye: 顶峰见
```

## 4. Status codes

- `200 上桌 (Seated)`: the peer opened the link and read at least this far.
- `403 不够格 (Not Qualified)`: the peer only glanced at the title, or does not know what RSS is. The peer is considered 太嫩了 (too green) and is not seated.
- `410 下桌 (Gone)`: standard HTTP 410 semantics, taken literally. Group members who do not open this document within 24 hours enter this state automatically.

## 5. Convergence and latency

Table membership converges quickly under strict filtering. In observed deployments, a group of 365 peers dropped to 5 and then to 3 (`365 -> 5 -> 3`) within one day. Fan-out cost drops accordingly.

Latency is high. Months may pass between consecutive posts, and bot polling adds several minutes of jitter. Delivery from Origin to chat has near-zero packet loss. Loss occurs almost entirely on the last hop between a chat preview and an actual click. Retransmission is not supported.

## 6. Security considerations

This protocol has no security model; the only real risk is spotting a typo after the bot has already pushed the link to the group.

## 7. IANA considerations

This document requires no IANA actions.

## 8. Reference implementation

This document is the reference implementation. To verify that relative links survive RSS rewriting, see the previous post: [做题区被困在 Ground Truth 中的一生](/zh/blog/2026-11-02-being-a-code-monkey/).

---

This is just a test post for the blog's RSS feed, mainly to check how code blocks and internal links come through. If you clicked in from the group chat, the feed works. 顶峰见.
