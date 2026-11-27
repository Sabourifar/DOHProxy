# ⚡ DOHProxy
A minimal Cloudflare Workers DoH proxy for bypassing endpoint blocking with your own private domain.

---

## 🚀 What is it?

A tiny Cloudflare Worker that proxies your DNS-over-HTTPS requests with **zero bloat**. No servers. One secret string to set.

Requests whose URL contains your secret string are forwarded to the upstream resolver. Every other request gets an empty page, so your domain doesn't act as an open resolver for anyone who finds it.

---

## 🎯 Why it exists

Sometimes `https://cloudflare-dns.com/dns-query` isn't reachable directly — ISP-level blocking, network filtering, regional restrictions, or any other reason a DoH endpoint might be inaccessible where you are. This Worker sits in front of it, so your DoH client talks to *your* endpoint (which is much harder to block) instead of the official one.

It also solves a second, related problem: `*.workers.dev` domains are sometimes blocked too, since they're a well-known, easily-filterable pattern. If that happens, you're not stuck — attach your own domain (or a subdomain of it) to the Worker in the Cloudflare dashboard. Your proxy then runs on a hostname only you control, sidestepping the `workers.dev` block entirely.

---

## ✨ Why it's useful

- ⚡ **Fast** — runs natively on V8, directly at Cloudflare's edge, no cold-start server to spin up
- 🔐 **Secret path** — only URLs containing your string are proxied; probes get an empty page
- 🎯 **Correct DoH** — preserves method, headers, and body exactly as required by RFC 8484 (both GET and POST clients work)
- 🌍 **Global edge network** — your DNS resolves from the closest Cloudflare PoP on the planet
- 🔌 **Any DoH client works** — Chrome, Firefox, AdGuard, curl, you name it
- 🔧 **One line to change provider** — swap the upstream URL and redeploy

---

## 🌐 DoH Provider Endpoints

Point the proxy at any of these upstream resolvers:

| Provider | URL | Notes |
|---|---|---|
| ☁️ **Cloudflare** *(default)* | `https://cloudflare-dns.com/dns-query` | General purpose |
| 🛡️ **Cloudflare Malware** | `https://security.cloudflare-dns.com/dns-query` | Blocks malware & phishing |
| 👨‍👩‍👧 **Cloudflare Family** | `https://family.cloudflare-dns.com/dns-query` | + Adult content filtering |
| 🔵 **Google** | `https://dns.google/dns-query` | Google Public DNS |
| 🔒 **Quad9** | `https://dns.quad9.net/dns-query` | Quad9 Public DNS |

---

## 🔑 Set Your Secret String

The code ships with the placeholder `your string`, which never matches a real URL, so the proxy stays closed until you replace it. Use a random string of 16+ characters.

### Generate one

**Node:**
```bash
node -e "console.log(require('crypto').randomBytes(12).toString('base64url'))"
```

**Bun:**
```bash
bun -e "console.log(require('crypto').randomBytes(12).toString('base64url'))"
```

Either prints something like `k7Qp2xZ9mR4tW8nB`. Paste it in place of `your string` in the code.

> Don't reuse the example strings in this README — they're public.

---

## 🚀 Deploy in Seconds

### One-Click
[<img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare Workers" style="height: 40px;">](https://deploy.workers.cloudflare.com/?url=https://github.com/Sabourifar/DOHProxy)

After deploying, edit the Worker and replace `your string` with your own secret string, then deploy again.

### Dashboard
1. Go to Cloudflare Workers → Create a Worker
2. Paste the source, replace `your string` with your secret string → Save & Deploy ✅

### Wrangler CLI
Replace `your string` in the source, then deploy with Wrangler (`npx wrangler deploy` or `bunx wrangler deploy`). Done.

### Bypass a blocked workers.dev
If `*.workers.dev` is inaccessible on your network, attach your own domain instead:
1. Cloudflare dashboard → your Worker → **Settings > Domains & Routes > Add > Custom Domain**
2. Enter a subdomain of a domain already on your Cloudflare account (e.g. `api.yourdomain.com`)
3. Cloudflare provisions the DNS record and TLS certificate automatically — no extra config needed

Your proxy is now reachable at your own hostname instead of `workers.dev`.

> 💡 Once your custom domain works, turn off the `workers.dev` and preview URLs in the same **Domains & Routes** page, so the proxy isn't reachable a second way.

---

## 🕵️ Best Subdomain + Path Combos

Pick a boring, common-looking subdomain and a path that looks like ordinary traffic, with your secret string inside it. Replace `<string>` with your own secret string.

| Subdomain | Path | Why it fits |
|---|---|---|
| `api.` | `/v1/sync/<string>` | **Best overall.** DoH traffic is many small requests, often binary POSTs, which matches what an app's API traffic looks like. |
| `app.` | `/api/events/<string>` | Looks like analytics or telemetry, which is also small and frequent. |
| `cdn.` | `/assets/chunk-<string>.js` | Very common hostname. A hashed filename looks normal, but POSTs to a `.js` file are slightly unusual. |
| `static.` | `/img/<string>.webp` | Fine for GET-only clients, and a weaker fit for POST. |

For example: `https://api.yourdomain.com/v1/sync/k7Qp2xZ9mR4tW8nB` (don't reuse this string — it's public).

Tips:
- 🚫 **Avoid giveaway words** in the subdomain like `dns`, `doh`, `proxy`, `vpn`, `resolver`, `tunnel`, `bypass` or `free`. Hostname filters look for them.
- 👀 **The subdomain matters more than the path.** A network observer sees the hostname (via SNI), but the path is encrypted inside TLS. The path only matters if someone actively probes your domain, and the secret string already protects against that.
- ⛔ **Don't use `/cdn-cgi/`** in your path. Cloudflare reserves it.
- 🏠 **Put a normal website at the root domain** if you can, even a single static page. A brand-new domain whose only traffic is DoH stands out more.

---

## 📡 Usage

Point any DoH client to a URL on your domain that contains your secret string:

```
https://api.yourdomain.com/your-secret-string
```

The path is free-form — anything containing the string works, e.g. `https://api.yourdomain.com/v1/sync/your-secret-string`. The path is encrypted inside TLS, so a network observer only sees the hostname.

Works with **Chrome Secure DNS**, **Firefox**, **AdGuard**, **Intra**, **Nebulo**, **RethinkDNS**, `curl --doh-url`, and more.

### Test it

```bash
# Should print a JSON answer for example.com
curl -s "https://api.yourdomain.com/your-secret-string?name=example.com&type=A" -H "accept: application/dns-json"

# Should print 200 with an empty body (no secret string → not proxied)
curl -s -o /dev/null -w "%{http_code}\n" "https://api.yourdomain.com/"
```

> Note: this is a bare proxy with no CORS handling. That's intentional for personal/private use via native OS or browser DNS settings, which don't go through CORS. If you plan to call this worker from client-side JavaScript in a browser, you'll need to add CORS headers and handle `OPTIONS` preflight requests separately.

> Note: the Workers free plan allows 100,000 requests per day. That's plenty for one person, but a whole household's DNS can go over it — and if it does, DNS stops working for clients that don't fall back.

---

## 📄 License
MIT — see [LICENSE](LICENSE)
