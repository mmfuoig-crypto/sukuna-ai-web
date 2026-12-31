export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      if (!env.CORE) {
        return Response.json({ error: "Service Binding CORE غير مضبوط." }, { status: 503 });
      }
      return env.CORE.fetch(request);
    }
    return env.ASSETS.fetch(request);
  }
};
