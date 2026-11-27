/**
 * Neon Dashboard Starter — Cloudflare Dashboard Module Worker
 * Phase 1: stable dashboard/API shell. No imports, no sockets, no assets binding.
 * Add VLESS transport only after /health and /api/profile work on the deployed URL.
 */
const VERSION = '3.0.0-starter';

function reply(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff'
    }
  });
}

const HTML = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Neon · راه‌اندازی امن</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;padding:24px;background:radial-gradient(circle at 15% 10%,#243c70,transparent 35%),linear-gradient(145deg,#080d1b,#17152d);color:#eef2ff;font:15px Tahoma, sans-serif}.wrap{max-width:720px;margin:7vh auto}.card{padding:24px;border:1px solid #52638a66;border-radius:20px;background:#111b31df;box-shadow:0 20px 60px #0006}h1{margin-top:0}p{color:#b8c5e5;line-height:2}.status{padding:12px;border-radius:12px;background:#0a1428;margin:16px 0;direction:ltr;text-align:left;font:13px Consolas,monospace;overflow-wrap:anywhere}.ok{color:#6ee7b7}label{display:block;margin:12px 0 7px}input{width:100%;padding:12px;border-radius:10px;border:1px solid #52638a;background:#091226;color:white}button{margin-top:12px;padding:12px 18px;border:0;border-radius:10px;background:linear-gradient(120deg,#477eea,#8458df);color:white;font-weight:bold;cursor:pointer}small{color:#aab8d8}
</style></head><body><main class="wrap"><section class="card">
<h1>NEON · Cloudflare Worker</h1>
<p>قالب پایه استاندارد برای استقرار از داشبورد Cloudflare. این نسخه عمداً بدون ماژول خارجی، Socket، فایل جانبی یا Binding اضافی است تا ابتدا اجرای Worker تأیید شود.</p>
<div class="status"><span class="ok">● Worker page loaded</span><br>Version: ${VERSION}</div>
<label for="key">کلید مدیریت</label><input id="key" type="password" autocomplete="off" placeholder="NEON_ADMIN_KEY">
<button id="check">بررسی کلید مدیریت</button>
<div id="result" class="status">آماده بررسی</div>
<p><small>آزمون سلامت عمومی: <code>/health</code> · آزمون پنل: <code>/</code> · API مدیریت: <code>/api/profile</code></small></p>
</section></main><script>
const btn=document.getElementById('check');btn.addEventListener('click',async()=>{const out=document.getElementById('result');out.textContent='در حال بررسی…';try{const r=await fetch('/api/profile',{headers:{'X-Neon-Key':document.getElementById('key').value},cache:'no-store'});const t=await r.text();out.textContent='HTTP '+r.status+'\\n'+t;}catch(e){out.textContent='Fetch error: '+e.message;}});
</script></body></html>`;

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (url.pathname === '/health') {
        return reply({ ok: true, service: 'Neon', version: VERSION, runtime: 'Cloudflare Workers', configured: Boolean(env.NEON_ADMIN_KEY) });
      }
      if (url.pathname === '/api/profile') {
        if (request.method !== 'GET') return reply({ ok: false, error: 'Method not allowed' }, 405);
        const expected = String(env.NEON_ADMIN_KEY || '');
        const supplied = String(request.headers.get('X-Neon-Key') || '');
        if (!expected) return reply({ ok: false, error: 'NEON_ADMIN_KEY secret is not configured' }, 503);
        if (supplied !== expected) return reply({ ok: false, error: 'کلید مدیریت اشتباه است.' }, 401);
        return reply({ ok: true, service: 'Neon', version: VERSION, host: url.hostname, message: 'Admin authentication successful' });
      }
      if (url.pathname === '/' || url.pathname === '/index.html') {
        return new Response(HTML, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
      }
      return reply({ ok: false, error: 'Not found', path: url.pathname }, 404);
    } catch (error) {
      console.error('NEON_EXCEPTION', error && error.stack ? error.stack : String(error));
      return reply({ ok: false, error: 'Worker exception', detail: String(error && error.message || error) }, 500);
    }
  }
};
