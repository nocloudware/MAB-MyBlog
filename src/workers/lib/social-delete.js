import { decrypt } from './crypto.js';
import { createBlueskySession } from './bluesky.js';

async function getCreds(platform, env) {
  const row = await env.DB.prepare('SELECT encrypted_payload FROM social_tokens WHERE platform=?').bind(platform).first();
  if (!row) throw new Error(`${platform} not connected`);
  return JSON.parse(await decrypt(row.encrypted_payload, env));
}

export async function deleteFromSocialPlatform(platform, platformPostId, env) {
  if (platform === 'bluesky') {
    const creds = await getCreds('bluesky', env);
    const session = await createBlueskySession(creds.identifier, creds.appPassword);
    await fetch('https://bsky.social/xrpc/com.atproto.repo.deleteRecord', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.accessJwt}` },
      body: JSON.stringify({ repo: session.did, collection: 'app.bsky.feed.post', rkey: platformPostId })
    });
  }
}