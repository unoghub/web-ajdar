import { client } from "@/lib/orpc.server";
import { NewsArchive } from "./NewsArchive";

export async function NewsListSection() {
  const [entries, controls] = await Promise.all([
    client.newsRouter.listPublished(),
    client.newsRouter.getPublishedFilters(),
  ]);
  return <NewsArchive initialEntries={entries} controls={controls} />;
}
