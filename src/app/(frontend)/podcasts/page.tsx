// src/app/(frontend)/podcasts/page.tsx
import React from "react";
import { getPayload } from "payload";
import config from "../../../payload.config"; // path from this file to src/payload.config.ts

// Server Component — runs on the server
export default async function PodcastPage() {
  try {
    const payload = await getPayload({ config });

    // fetch up to 50 episodes, newest first (adjust limit as needed)
    const res = await payload.find({
      collection: "podcast-episodes",
      limit: 50,
      sort: "pubDate",
      order: "desc",
      depth: 0,
    });

    const episodes = (res && (res as any).docs) || [];

    return (
      <div style={{ padding: 20 }}>
        <h1 style={{ fontSize: 28, marginBottom: 12 }}>Podcast Episodes</h1>

        {episodes.length === 0 ? (
          <p>No episodes found.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {episodes.map((ep: any) => (
              <li
                key={ep.id || ep._id}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 12,
                }}
              >
                <a
                  href={ep.link || "#"}
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <h2 style={{ margin: "0 0 6px 0" }}>{ep.title || "Untitled"}</h2>
                </a>

                {ep.pubDate && (
                  <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
                    Published: {new Date(ep.pubDate).toLocaleString()}
                  </div>
                )}

                {ep.description && (
                  <p style={{ margin: "0 0 8px 0" }}>
                    {typeof ep.description === "string"
                      ? ep.description.slice(0, 300) + (ep.description.length > 300 ? "…" : "")
                      : ""}
                  </p>
                )}

                {/* If audio url exists, show audio player */}
                {ep.audioUrl || ep.enclosure?.url ? (
                  <audio controls style={{ width: "100%" }}>
                    <source src={ep.audioUrl || ep.enclosure?.url} />
                    Your browser does not support the audio element.
                  </audio>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  } catch (err: any) {
    console.error("Podcast page error:", err);
    return (
      <div style={{ padding: 20 }}>
        <h1>Podcast Episodes</h1>
        <p style={{ color: "red" }}>Failed to load episodes: {String(err.message || err)}</p>
      </div>
    );
  }
}
