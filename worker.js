export default{fetch:r=>r.url.includes("your string")?fetch("https://cloudflare-dns.com/dns-query"+new URL(r.url).search,r):new Response}
