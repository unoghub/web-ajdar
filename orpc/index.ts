import { os } from "@orpc/server";
import { newsRouter } from "./news";
import { settingsRouter } from "./settings";

export const router = {
  newsRouter,
  settingsRouter,
  healthCheck: os.handler(async () => {
    return "Healthy";
  }),
};
