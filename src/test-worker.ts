import { Hono } from "hono";
import { rateLimit, rateLimitPassed } from "./index";

const app = new Hono<{ Bindings: Pick<Cloudflare.Env, "RATE_LIMITER"> }>();

app.use("/api/*", async (c, next) => {
	const rateLimiter = rateLimit(c.env.RATE_LIMITER, (c) => c.req.header("Authorization") || "");
	return rateLimiter(c, next);
});

app.get("/api/hello", (c) => {
	const passed = rateLimitPassed(c);
	return c.json({ message: "Hello!", rateLimitPassed: passed });
});

app.get("/health", (c) => {
	return c.json({ status: "ok" });
});

export default app;
