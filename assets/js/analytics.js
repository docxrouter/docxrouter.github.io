/**
 * DocXRouter — Cloudflare Web Analytics 接入
 *
 * 用法：在下方 TOKEN 里填入 Cloudflare Dashboard → Web Analytics →
 * 添加站点 docxrouter.github.io 后给出的 beacon token，然后提交推送即可。
 * token 本身是公开值（会写进页面 DOM），不是密钥，无需担心写进公开仓库。
 *
 * 设计约束：
 *  - 四语页面共用这一处配置，改一个值全部生效；
 *  - 未填 token / 本地预览 / Pages 预览域名下完全不加载外部脚本；
 *  - 不改变现有页面渲染， beacon 异步加载。
 */
(function () {
  "use strict";

  // ↓↓↓ 把 Cloudflare 给出的 beacon token 粘到引号里 ↓↓↓
  var TOKEN = "";
  // ↑↑↑ 只改这一处 ↑↑↑

  if (!TOKEN || TOKEN.indexOf("YOUR_") === 0) return;

  // 本地与预览环境不上报，避免污染统计数据
  var host = location.hostname;
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    /\.(pages\.dev|netlify\.app|vercel\.app)$/.test(host)
  ) {
    return;
  }

  var beacon = document.createElement("script");
  beacon.defer = true;
  beacon.src = "https://static.cloudflareinsights.com/beacon.min.js";
  beacon.setAttribute("data-cf-beacon", JSON.stringify({ token: TOKEN }));
  document.head.appendChild(beacon);
})();
