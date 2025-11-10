// pages/api/events.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getPayload } from 'payload';
import config from '@payload-config';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method !== 'GET') return res.status(405).json({ message: 'Method not allowed' });

    const payload = await getPayload({ config });

    const now = new Date().toISOString();

    // find upcoming seminars
    const seminarsRes = await payload.find({
      collection: 'seminars',
      where: {
        // this assumes your seminars collection has field(s) like `dates` or `startDate`
        // If seminars have multiple date objects in an array field called `dates.startDate`, you'll need to fetch all and flatten below.
      },
      pagination: false,
      req: req as any,
    });

    const webinarsRes = await payload.find({
      collection: 'webinars',
      pagination: false,
      req: req as any,
    });

    // helper to flatten seminar/webinar doc dates into event items
    const flattenEventsFromDocs = (docs: any[], relationTo: 'seminars' | 'webinars') => {
      const out: any[] = [];
      for (const doc of docs) {
        // Example schemas — adapt to your actual fields:
        // Case A: single startDate/endDate fields:
        if (doc.startDate && doc.startDate > now) {
          out.push({
            title: doc.title || doc.name || '',
            startDate: doc.startDate,
            endDate: doc.endDate || null,
            doc: { relationTo, value: doc.id || doc._id || doc.id },
          });
        }

        // Case B: multiple dates array (common): doc.dates = [{ startDate, endDate }, ...]
        if (Array.isArray(doc.dates)) {
          for (const d of doc.dates) {
            if (!d?.startDate) continue;
            if (d.startDate > now) {
              out.push({
                title: doc.title || doc.name || '',
                startDate: d.startDate,
                endDate: d.endDate || null,
                doc: { relationTo, value: doc.id || doc._id || doc.id },
              });
            }
          }
        }
      }
      return out;
    };

    const seminarsDocs = (seminarsRes && (seminarsRes as any).docs) || [];
    const webinarsDocs = (webinarsRes && (webinarsRes as any).docs) || [];

    let events = [
      ...flattenEventsFromDocs(seminarsDocs, 'seminars'),
      ...flattenEventsFromDocs(webinarsDocs, 'webinars'),
    ];

    // filter future dates strictly (startDate > now) and sort ascending
    events = events
      .filter(e => e.startDate && new Date(e.startDate).toISOString() > now)
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    return res.status(200).json(events);
  } catch (err) {
    console.error('events error', err);
    return res.status(500).json({ message: 'Server error', error: String(err) });
  }
}
