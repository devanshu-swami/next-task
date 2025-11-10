import { getPayload } from "payload";
import config from "@/payload.config";

export async function GET() {
  try {
    const payload = await getPayload({ config });

    const now = new Date().toISOString();

    // Fetch all seminars
    const seminars = await payload.find({
      collection: "seminars",
      depth: 0,
    });

    // Fetch all webinars
    const webinars = await payload.find({
      collection: "webinars",
      depth: 0,
    });

    // Helper to flatten and filter upcoming events
    const extractEvents = (items: any[], relationTo: string) => {
      return items.flatMap((item) =>
        (item.dates || [])
          .filter((date: any) => new Date(date.startDate) > new Date(now))
          .map((date: any) => ({
            title: item.title,
            startDate: date.startDate,
            endDate: date.endDate,
            doc: {
              relationTo,
              value: item.id,
            },
          }))
      );
    };

    // Combine and sort all events
    const allEvents = [
      ...extractEvents(seminars.docs, "seminars"),
      ...extractEvents(webinars.docs, "webinars"),
    ].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    return new Response(JSON.stringify(allEvents), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error fetching events:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to fetch events",
        details: error.message,
      }),
      { status: 500 }
    );
  }
}
