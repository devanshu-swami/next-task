"use client";

import React, { useEffect, useState } from "react";

export const DashboardOverview: React.FC = () => {
  const [stats, setStats] = useState({
    podcastCount: 0,
    eventCount: 0,
    lastSync: "",
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [podcastRes, eventRes] = await Promise.all([
          fetch("/api/podcast-episodes"),
          fetch("/api/events"),
        ]);

        const podcastData = await podcastRes.json();
        const eventData = await eventRes.json();

        setStats({
          podcastCount: podcastData?.totalDocs || 0,
          eventCount: eventData?.length || 0,
          lastSync: podcastData?.docs?.[0]?.pubDate || "No syncs found yet",
        });
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      }
    };

    fetchStats();
  }, []);

  return (
    <div style={{ display: "grid", gap: "20px", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
      <div style={{ border: "1px solid #ddd", borderRadius: "10px", padding: "20px" }}>
        <h3 style={{ color: "#666", fontSize: "14px", marginBottom: "5px" }}>Total Podcast Episodes</h3>
        <p style={{ fontSize: "28px", fontWeight: "600" }}>{stats.podcastCount}</p>
      </div>

      <div style={{ border: "1px solid #ddd", borderRadius: "10px", padding: "20px" }}>
        <h3 style={{ color: "#666", fontSize: "14px", marginBottom: "5px" }}>Upcoming Events</h3>
        <p style={{ fontSize: "28px", fontWeight: "600" }}>{stats.eventCount}</p>
      </div>

      <div style={{ border: "1px solid #ddd", borderRadius: "10px", padding: "20px" }}>
        <h3 style={{ color: "#666", fontSize: "14px", marginBottom: "5px" }}>Last Podcast Sync</h3>
        <p style={{ fontSize: "18px", fontWeight: "500" }}>
          {stats.lastSync ? new Date(stats.lastSync).toLocaleDateString() : "—"}
        </p>
      </div>
    </div>
  );
};
