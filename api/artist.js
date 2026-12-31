export default async function handler(req, res) {
  try {
    const aid = String(req.query.id || '').replace(/[^A-Za-z0-9]/g, '');
    const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: rt } = process.env;
    const t = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: rt })
    }).then(r => r.json());
    if (!t.access_token) throw new Error('Login failed: ' + t.error);
    const r = await fetch('https://api.spotify.com/v1/artists/' + aid, { headers: { Authorization: 'Bearer ' + t.access_token } });
    if (!r.ok) throw new Error('Spotify said ' + r.status);
    const d = await r.json();
    res.setHeader('Cache-Control', 's-maxage=86400');
    res.json({ name: d.name, image: d.images?.[0]?.url, genres: d.genres || [], url: d.external_urls?.spotify });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
