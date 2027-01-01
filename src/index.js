export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/status") {
      return Response.json({
        app: "MAX OTC PRO V2",
        status: "online",
        poweredBy: "TradingWithMKT",
        apiKeyConfigured: Boolean(env.OTCHARTS_API_KEY)
      });
    }

    return new Response(
      "MAX OTC PRO V2 - Powered by TradingWithMKT",
      {
        headers: {
          "Content-Type": "text/plain; charset=utf-8"
        }
      }
    );
  }
};
// MAX OTC PRO V2 build test
