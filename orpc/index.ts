import { os } from "@orpc/server";
import { feedbackRouter } from "./feedback";
import { newsRouter } from "./news";
import { settingsRouter } from "./settings";

export const router = {
  feedbackRouter,
  newsRouter,
  settingsRouter,
  healthCheck: os.handler(async () => {
    return "Healthy";
  }),
};
