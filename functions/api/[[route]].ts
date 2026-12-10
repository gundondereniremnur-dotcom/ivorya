import { handle } from "hono/cloudflare-pages";
import { app } from "../lib/app.ts";

export const onRequest = handle(app);
