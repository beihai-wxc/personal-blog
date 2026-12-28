// Decap CMS 的 GitHub 登录中转（Cloudflare Worker）
// 作用：后台页面不能直接拿 GitHub OAuth 的 client secret，所以用一个中转把 code 换成 token，
//       再把 token 传回后台页面。整个流程不需要自定义域名，用 *.workers.dev 即可。
//
// 部署步骤见 README「后台登录」。

const SCOPE = "repo";

function html(body) {
  return new Response(body, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1) 后台点「登录」后跳到这里，再转去 GitHub 授权页
    if (url.pathname === "/auth") {
      const state = crypto.randomUUID();
      const params = new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID,
        redirect_uri: `${url.origin}/callback`,
        scope: SCOPE,
        state,
      });
      return new Response(null, {
        status: 302,
        headers: {
          location: `https://github.com/login/oauth/authorize?${params}`,
          "set-cookie": `oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
        },
      });
    }

    // 2) GitHub 授权后回到这里：用 code 换 token，再把 token 交回后台页面
    if (url.pathname === "/callback") {
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const cookie = request.headers.get("cookie") || "";
      const saved = (cookie.match(/(?:^|;\s*)oauth_state=([^;]+)/) || [])[1];

      if (!code) return new Response("Missing code", { status: 400 });
      if (!state || state !== saved) return new Response("Invalid state", { status: 400 });

      const res = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: `${url.origin}/callback`,
        }),
      });
      const data = await res.json();
      if (!data.access_token) {
        return new Response(`OAuth failed: ${JSON.stringify(data)}`, { status: 400 });
      }

      const payload = JSON.stringify({ token: data.access_token, provider: "github" });
      return html(`<!doctype html><meta charset="utf-8"><title>登录中</title><script>
        (function () {
          function receive(e) {
            if (!e.data || typeof e.data !== "string") return;
            if (e.data === "authorizing:github") {
              window.opener.postMessage("authorization:github:success:" + ${JSON.stringify(payload)}, e.origin);
              window.removeEventListener("message", receive, false);
              window.close();
            }
          }
          window.addEventListener("message", receive, false);
          if (window.opener) window.opener.postMessage("authorizing:github", "*");
        })();
      </script>`);
    }

    return new Response("Not found", { status: 404 });
  },
};
