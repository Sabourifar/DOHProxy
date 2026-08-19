# ⚡ DOHProxy
> A minimal DNS-over-HTTPS proxy on the edge — powered by Cloudflare Workers.

---

## 🚀 What is it?

A tiny Cloudflare Worker that proxies your DNS-over-HTTPS requests with **zero bloat**. No servers. No config. Just a one-liner.

```js
export default{fetch:r=>fetch("https://cloudflare-dns.com/dns-query"+new URL(r.url).search,r)}
```

---

## ✨ Why it's useful

- ⚡ **Fast** — runs natively on V8, directly at Cloudflare's edge, no cold-start server to spin up
- 🎯 **Correct DoH** — preserves method, headers, and body exactly as required by RFC 8484 (both GET and POST clients work)
- 🌍 **Global edge network** — your DNS resolves from the closest Cloudflare PoP on the planet
- 🔌 **Any DoH client works** — Chrome, Firefox, AdGuard, curl, you name it
- 🔧 **One line to change provider** — swap the URL and redeploy, done

---

## ⚠️ Why `cloudflare-dns.com`, not `1.1.1.1`

An earlier version of this proxy pointed directly at `https://1.1.1.1/dns-query`. **That doesn't work inside a Cloudflare Worker.** `1.1.1.1` is an IP address that belongs to Cloudflare's own network, and Workers' `fetch()` blocks outbound requests aimed at Cloudflare's own IP space — you get back either a `502 Bad Gateway` (`TLS peer's certificate is not trusted; reason = Hostname mismatch`) or `Error 1003: Direct IP access not allowed`. It's not a rare edge case; it fails every time.

`cloudflare-dns.com` is the exact same resolver, same servers, same answers — just reachable by hostname, so TLS/SNI validation succeeds and Workers lets the request through. This isn't a style preference, it's required for the proxy to function at all.

---

## 🌐 DoH Provider Endpoints

If you want to point this proxy at a different upstream resolver, use a hostname (not a raw IP — see above):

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

---

## 📡 Usage

Point any DoH client to:

```
https://your-worker.your-subdomain.workers.dev/dns-query
```

Works with **Chrome Secure DNS**, **Firefox**, **AdGuard**, **Intra**, **Nebulo**, **RethinkDNS**, `curl --doh-url`, and more.

> Note: this is a bare proxy with no CORS handling. That's intentional for personal/private use via native OS or browser DNS settings, which don't go through CORS. If you plan to call this worker from client-side JavaScript in a browser (e.g. a web-based DoH tester), you'll need to add CORS headers and handle `OPTIONS` preflight requests separately.

---

## 📄 License
MIT — see [LICENSE](LICENSE)
