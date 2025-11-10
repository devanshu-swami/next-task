import type { PayloadRequest } from 'payload';
import type { Response } from 'express';

export const eventsEndpoint = {
  path: '/api/events',
  method: 'get',
  handler: async (req: PayloadRequest, res: Response) => {
    try {
      const now = new Date();

      // Fetch seminars and webinars that have future start dates
      const seminars = await req.payload.find({
        collection: 'seminars',
        where: {
          startDate: { greater_than: now.toISOString() },
        },
      });

      const webinars = await req.payload.find({
        collection: 'webinars',
        where: {
          startDate: { greater_than: now.toISOString() },
        },
      });

      // Combine and format
      const allEvents = [
        ...seminars.docs.map((s: any) => ({
          title: s.title,
          startDate: s.startDate,
          endDate: s.endDate,
          doc: { relationTo: 'seminars', value: s.id },
        })),
        ...webinars.docs.map((w: any) => ({
          title: w.title,
          startDate: w.startDate,
          endDate: w.endDate,
          doc: { relationTo: 'webinars', value: w.id },
        })),
      ];

      allEvents.sort(
        (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      );

      return res.json(allEvents);
    } catch (error: any) {
      console.error('Error fetching events:', error);
      return res.status(500).json({ error: 'Failed to fetch events' });
    }
  },
};
