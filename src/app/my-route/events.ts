import { AccessArgs, Payload } from 'payload';
import type { Request, Response } from 'express';

export const eventsRoute = (payload: Payload) => {
  return {
    path: '/api/events',
    method: 'get',
    handler: async (req: Request, res: Response) => {
      try {
        // ✅ Require authentication (optional)
        if (!req.user) {
          return res.status(401).json({ message: 'Unauthorized' });
        }
        
        // Fetch all upcoming webinars
        const webinars = await payload.find({
          collection: 'webinars',
          where: {
            startDate: { greater_than: new Date().toISOString() },
          },
          sort: 'startDate',
        });

        // Fetch all upcoming seminars
        const seminars = await payload.find({
          collection: 'seminars',
          where: {
            startDate: { greater_than: new Date().toISOString() },
          },
          sort: 'startDate',
        });

        // Combine and format
        const events = [
          ...seminars.docs.map((s: any) => ({
            title: s.title,
            startDate: s.startDate,
            endDate: s.endDate,
            doc: {
              relationTo: 'seminars',
              value: s.id,
            },
          })),
          ...webinars.docs.map((w: any) => ({
            title: w.title,
            startDate: w.startDate,
            endDate: w.endDate,
            doc: {
              relationTo: 'webinars',
              value: w.id,
            },
          })),
        ].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

        return res.json(events);
      } catch (error) {
        console.error('Error fetching events:', error);
        return res.status(500).json({ message: 'Internal Server Error' });
      }
    },
  };
};
