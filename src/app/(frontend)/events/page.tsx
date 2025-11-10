"use client";

import { useEffect, useState } from "react";

interface EventItem {
  title: string;
  startDate: string;
  endDate: string;
  doc: {
    relationTo: string;
    value: string;
  };
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch("/api/events");
        if (!res.ok) throw new Error("Failed to fetch events");
        const data = await res.json();
        setEvents(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  if (loading) return <div className="p-6 text-gray-500">Loading events...</div>;
  if (error) return <div className="p-6 text-red-500">Error: {error}</div>;

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-semibold mb-6">Upcoming Events</h1>

      {events.length === 0 && <p>No upcoming events found.</p>}

      <ul className="space-y-4">
        {events.map((event, i) => (
          <li
            key={i}
            className="border rounded-xl p-4 shadow-sm hover:shadow-md transition"
          >
            <h2 className="text-xl font-medium mb-2">{event.title}</h2>
            <p className="text-sm text-gray-600">
              {new Date(event.startDate).toLocaleString()} →{" "}
              {new Date(event.endDate).toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-blue-600">
              Type: {event.doc.relationTo}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
