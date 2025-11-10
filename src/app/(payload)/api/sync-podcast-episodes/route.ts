import { getPayload } from "payload";
import config from "@/payload.config";
import Parser from "rss-parser";

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config });
    const body = await req.json();
    const { feedUrl } = body;

    if (!feedUrl) {
      return new Response(
        JSON.stringify({ error: "feedUrl is required" }),
        { status: 400 }
      );
    }

    const parser = new Parser();
    const feed = await parser.parseURL(feedUrl);

    // Get all existing episodes
    const existing = await payload.find({
      collection: "podcast-episodes",
      limit: 1000,
    });

    const existingTitles = existing.docs.map((doc: any) => doc.title);
    const newEpisodes = feed.items.filter(
      (item) => !existingTitles.includes(item.title)
    );

    for (const episode of newEpisodes) {
  await payload.create({
  collection: "podcast-episodes",
  data: {
    title: episode.title,
    description: episode.contentSnippet || episode.content || "",
    pubDate: episode.pubDate,
    link: episode.link,
    podigeeGuid: episode.guid || episode.id || "", // ✅ added line
  },
});

    }

    return new Response(
      JSON.stringify({
        message: `Sync complete. Added ${newEpisodes.length} new episodes.`,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("Error syncing podcast episodes:", err);
    return new Response(
      JSON.stringify({
        error: "Failed to sync podcast episodes",
        details: err.message,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
