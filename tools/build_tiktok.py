# -*- coding: utf-8 -*-
"""data/tiktok-posts.json から「TikTokで紹介したギフト」ページ（tiktok.html）を作る。

TikTok のキャプションのURLは押せないので、プロフィールのリンクからこのページに来てもらい、
投稿ごとの5商品を楽天のアフィリエイトリンクで開けるようにする。
新しい投稿を出したら data/tiktok-posts.json の posts の先頭に足して、このスクリプトを実行する。

使い方: python tools/build_tiktok.py   （リポジトリ直下で実行）"""
import io, json, html, os, re

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
data = json.load(io.open("data/tiktok-posts.json", encoding="utf-8"))
posts = data["posts"]

def esc(s): return html.escape(str(s if s is not None else ""), quote=True)
def md(s):  # 2026-12-10 → 12月10日
    y, m, d = s.split("-"); return f"{int(m)}月{int(d)}日"

def card(n, it):
    return ('<article class="gift-card">'
            f'<div class="ph"><span class="rank">{n}</span><img src="{esc(it["image"])}" alt="{esc(it["name"])}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add(\'noimg\');this.remove()"></div>'
            '<div class="body">'
            f'<h3>{esc(it["name"])}</h3>'
            f'<p class="desc">{esc(it["desc"])}</p>'
            f'<div class="meta"><span class="price"><small>¥</small>{it["price"]:,}</span><span class="tags"><span class="badge badge-soft">{esc(it["shop"])}</span></span></div>'
            f'<div class="shops"><a class="shop shop-rakuten" href="{esc(it["rakuten"])}" target="_blank" rel="sponsored noopener">楽天市場で見る</a></div>'
            '</div></article>')

def section(p):
    checked = max(it["checked"] for it in p["items"])
    return (f'<section class="tk-post" id="{esc(p["key"])}">'
            '<div class="section-head"><div>'
            f'<p class="tk-kicker">{esc(p["kicker"])}</p>'
            f'<h2>{esc(p["title"])}</h2>'
            f'<p>{esc(p["note"])}</p>'
            + (f'<p class="tk-meta"><span>{md(p["posted"])}に投稿</span><a href="{esc(p["tiktok"])}" target="_blank" rel="noopener">TikTokで見る（{esc(p["account"])}）</a></p>'
               if p.get("tiktok") else  # TikTok の公開前に先に載せた投稿（Instagram のストーリーのリンク先など）
               f'<p class="tk-meta"><span>{md(p["posted"])}に{esc(p["account"])}で紹介</span></p>')
            + '</div></div>'
            f'<div class="gift-grid">{"".join(card(i + 1, it) for i, it in enumerate(p["items"]))}</div>'
            f'<p class="data-note">価格は{md(checked)}に楽天市場で確認したものです。最新の価格・在庫は各ストアの表示をご確認ください。</p>'
            '</section>')

jump = "".join(f'<a class="chip" href="#{esc(p["key"])}">{esc(p["title"])}</a>' for p in posts)
body = f'<nav class="tk-jump" aria-label="投稿一覧">{jump}</nav>\n' + "\n".join(section(p) for p in posts)

page = io.open("tiktok.html", encoding="utf-8").read()
page = re.sub(r"<!-- static:tiktok -->.*?<!-- /static:tiktok -->",
              lambda m: "<!-- static:tiktok -->\n" + body + "\n<!-- /static:tiktok -->", page, flags=re.S)
page = re.sub(r'<span id="tk-updated">.*?</span>', f'<span id="tk-updated">{md(data["updated"])}更新</span>', page)
io.open("tiktok.html", "w", encoding="utf-8").write(page)
print(f"tiktok.html: {len(posts)} posts, {sum(len(p['items']) for p in posts)} items")
