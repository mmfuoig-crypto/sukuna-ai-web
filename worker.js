export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      if (!env.CORE) return Response.json({ error: "CORE Service Binding is not configured" }, { status: 503 });
      return env.CORE.fetch(request);
    }
    return env.ASSETS.fetch(request);
  }
};
