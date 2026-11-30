const API_ORIGIN = "https://iaempreendedora-api.onrender.com";

export default async function proxyApi(req, res, endpoint, allowedMethod) {
  if (req.method !== allowedMethod) {
    res.setHeader("Allow", allowedMethod);
    return res.status(405).json({
      status: "erro",
      mensagem: "Método não permitido."
    });
  }

  try {
    const incomingUrl = new URL(req.url, `https://${req.headers.host || "localhost"}`);
    const targetUrl = `${API_ORIGIN}/api/${endpoint}/${incomingUrl.search}`;

    const headers = new Headers();
    for (const name of ["accept", "content-type", "cookie", "x-csrftoken"]) {
      const value = req.headers[name];
      if (value) headers.set(name, Array.isArray(value) ? value.join("; ") : value);
    }

    // A chamada servidor-servidor passa a ser same-origin para o Django.
    // O cookie CSRF continua sendo emitido e devolvido ao navegador pela Vercel.
    headers.set("origin", API_ORIGIN);
    headers.set("referer", `${API_ORIGIN}/`);

    let body;
    if (allowedMethod !== "GET" && allowedMethod !== "HEAD" && req.body !== undefined) {
      body = typeof req.body === "string" || Buffer.isBuffer(req.body)
        ? req.body
        : JSON.stringify(req.body);
    }

    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      redirect: "manual",
      cache: "no-store"
    });

    res.statusCode = upstream.status;
    res.setHeader("Cache-Control", "no-store");

    for (const name of ["content-type", "cache-control"]) {
      const value = upstream.headers.get(name);
      if (value) res.setHeader(name, value);
    }

    const cookies = typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : (upstream.headers.get("set-cookie") ? [upstream.headers.get("set-cookie")] : []);

    if (cookies.length) res.setHeader("Set-Cookie", cookies);

    const responseBody = Buffer.from(await upstream.arrayBuffer());
    return res.end(responseBody);
  } catch (error) {
    console.error("Falha no proxy da API:", error);
    return res.status(502).json({
      status: "erro",
      mensagem: "Não foi possível conectar à API."
    });
  }
}
