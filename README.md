# ⚡ DOHProxy
A minimal Cloudflare Workers DoH proxy for bypassing endpoint blocking with your own private domain.

---

## 🚀 What is it?

A tiny Cloudflare Worker that proxies your DNS-over-HTTPS requests with **zero bloat**. No servers. No config.

---

## 🎯 Why it exists

Sometimes `https://cloudflare-dns.com/dns-query` isn't reachable directly — ISP-level blocking, network filtering, regional restrictions, or any other reason a DoH endpoint might be inaccessible where you are. This Worker sits in front of it, so your DoH client talks to *your* endpoint (which is much harder to block) instead of the official one.

It also solves a second, related problem: `*.workers.dev` domains are sometimes blocked too, since they're a well-known, easily-filterable pattern. If that happens, you're not stuck — attach your own domain (or a subdomain of it) to the Worker in the Cloudflare dashboard. Your proxy then runs on a hostname only you control, sidestepping the `workers.dev` block entirely.

---

## ✨ Why it's useful

- ⚡ **Fast** — runs natively on V8, directly at Cloudflare's edge, no cold-start server to spin up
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

## 🚀 Deploy in Seconds

### One-Click
[<img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare Workers" style="height: 40px;">](https://deploy.workers.cloudflare.com/?url=https://github.com/Sabourifar/DOHProxy)

### Dashboard
1. Go to Cloudflare Workers → Create a Worker
2. Paste the source → Save & Deploy ✅

### Wrangler CLI
Create a Worker with Wrangler, paste the source, and deploy. Done.

### Bypass a blocked workers.dev
If `*.workers.dev` is inaccessible on your network, attach your own domain instead:
1. Cloudflare dashboard → your Worker → **Settings > Domains & Routes > Add > Custom Domain**
2. Enter a subdomain of a domain already on your Cloudflare account (e.g. `doh.yourdomain.com`)
3. Cloudflare provisions the DNS record and TLS certificate automatically — no extra config needed

Your proxy is now reachable at your own hostname instead of `workers.dev`.

---

## 📡 Usage

Point any DoH client to:

```
https://your-worker.your-subdomain.workers.dev/dns-query
```

Works with **Chrome Secure DNS**, **Firefox**, **AdGuard**, **Intra**, **Nebulo**, **RethinkDNS**, `curl --doh-url`, and more.

> Note: this is a bare proxy with no CORS handling. That's intentional for personal/private use via native OS or browser DNS settings, which don't go through CORS. If you plan to call this worker from client-side JavaScript in a browser, you'll need to add CORS headers and handle `OPTIONS` preflight requests separately.

---

## 📄 License
MIT — see [LICENSE](LICENSE)
