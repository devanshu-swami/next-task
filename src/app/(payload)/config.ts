import { buildConfig } from 'payload/config';
import { eventsEndpoint } from '././endpoints/events';  // ✅ add this
import { syncPodcastEndpoint } from '././endpoints/syncPodcast'; // optional if you made it

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  
  // 👇 add here
  endpoints: [
    eventsEndpoint,
    syncPodcastEndpoint,
  ],

  // ...other config
});
