// Share se sirf URL milta hai. Ye real title/description nikalta hai
// taaki AI tagging ko kuch meaningful mile.

const PRIVATE_HOST = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.0\.0\.0)/i;

function timeoutSignal(ms) {
  const ctrl = new AbortController();
  setTimeout(() => ctrl.abort(), ms);
  return ctrl.signal;
}

function pick(html, regex) {
  const m = html.match(regex);
  return m ? m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim() : "";
}

async function fetchMetadata(url) {
  try {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol) || PRIVATE_HOST.test(u.hostname)) return {};

    // YouTube: oEmbed
    if (/youtube\.com|youtu\.be/.test(u.hostname)) {
      const res = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
        { signal: timeoutSignal(4000) }
      );
      if (res.ok) {
        const data = await res.json();
        return { title: data.title, description: data.author_name };
      }
      return {};
    }

    // Reddit: .json endpoint
    if (/reddit\.com/.test(u.hostname)) {
      const res = await fetch(`${u.origin}${u.pathname.replace(/\/$/, "")}.json`, {
        headers: { "User-Agent": "VaultlyApp/1.0" },
        signal: timeoutSignal(4000),
      });
      if (res.ok) {
        const data = await res.json();
        const post = data?.[0]?.data?.children?.[0]?.data;
        if (post) {
          return {
            title: post.title,
            description: `r/${post.subreddit} ${(post.selftext || "").slice(0, 200)}`,
          };
        }
      }
      return {};
    }

    // Baaki sab: Open Graph tags
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; VaultlyBot/1.0)" },
      signal: timeoutSignal(4000),
    });
    if (!res.ok) return {};
    const html = (await res.text()).slice(0, 200000);

    return {
      title:
        pick(html, /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i) ||
        pick(html, /<title[^>]*>([^<]+)<\/title>/i),
      description:
        pick(html, /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)/i) ||
        pick(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)/i),
    };
  } catch {
    return {};
  }
}

module.exports = { fetchMetadata };
