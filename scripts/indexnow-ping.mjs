// IndexNow ping: submit sitemap URLs to Bing/Yandex IndexNow endpoint.
// Usage AFTER the key file is live in production:
//   node scripts/indexnow-ping.mjs            # dry-run: list URLs only
//   node scripts/indexnow-ping.mjs --submit   # actually POST to api.indexnow.org
// Key file: public/3b001a4b2d27410ab6822f00e47daa31.txt -> https://freellm.top/3b001a4b2d27410ab6822f00e47daa31.txt
const KEY = '3b001a4b2d27410ab6822f00e47daa31';
const HOST = 'freellm.top';
const sitemap = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`sitemap urls: ${urlList.length}`);
if (!process.argv.includes('--submit')) { console.log('dry-run only; add --submit after key file is live'); process.exit(0); }
const keyCheck = await (await fetch(`https://${HOST}/${KEY}.txt`)).text();
if (keyCheck.trim() !== KEY) { console.error('key file not live yet, abort'); process.exit(1); }
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log('IndexNow status:', res.status);
