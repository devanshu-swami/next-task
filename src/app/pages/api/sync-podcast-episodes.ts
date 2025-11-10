// pages/api/sync-podcast-episodes.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import Parser from 'rss-parser';
import { getPayload } from 'payload'; // local API helper
import config from '@payload-config'; // adjust import to your project alias

const parser = new Parser();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

    const { url } = req.body;
    if (!url) return res.status(400).json({ message: 'Missing url in body' });

    // init payload local instance (safe in Next API route)
    const payload = await getPayload({ config });

    // parse RSS
    const feed = await parser.parseURL(url).catch(err => { throw { code: 'RSS_PARSE_ERROR', err }; });

    if (!feed.items || feed.items.length === 0) {
      return res.status(200).json({ message: 'No episodes found', parsedCount: 0 });
    }

    let created = 0;
    // iterate feed items and insert only new episodes
    for (const item of feed.items) {
      // determine a unique id (guid or link or enclosure url)
      const guid = item.guid || item.id || item.link || (item.enclosure && item.enclosure.url) || null;
      if (!guid) continue;

      // check if episode already exists
      const existing = await payload.find({
        collection: 'podcast-episodes',
        where: {
          guid: { equals: guid },
        },
        pagination: false,
       req: req as any,
      });

      // payload.find returns { docs: [...] } for collections
      const docs = (existing && (existing as any).docs) || [];
      if (docs.length > 0) continue; // skip if exists

      // build data object - adapt fields to your collection schema
      const data: any = {
        title: item.title || '',
        description: item.contentSnippet || item.content || item.summary || '',
        guid,
        publishedAt: item.pubDate ? new Date(item.pubDate).toISOString() : null,
        audioUrl: (item.enclosure && item.enclosure.url) || item.link || null,
        raw: item, // optional: store raw item if your schema has a JSON/longtext field
      };

      // create document (overrideAccess: false will enforce collection access; pass user via req)
      await payload.create({
        collection: 'podcast-episodes',
        data,
        req: req as any,
      });

      created++;
    }

    return res.status(200).json({ message: 'Sync complete', created, totalParsed: feed.items.length });
  } catch (err: any) {
    console.error('sync-podcast-episodes error', err);
    if (err && err.code === 'RSS_PARSE_ERROR') {
      return res.status(400).json({ message: 'Failed to parse RSS feed', details: String(err.err) });
    }
    return res.status(500).json({ message: 'Server error', error: String(err) });
  }
}
