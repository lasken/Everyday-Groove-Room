const PL = process.env.PLAYLIST_ID || '7pcJqSs2hfdvFxdkNSWldi';
export default async function handler(req, res) {
  try {
    const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: rt } = process.env;
    const t = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: rt })
    }).then(r => r.json());
    if (!t.access_token) throw new Error('Login failed: ' + t.error);
    const page = async offset => {
      const r = await fetch(`https://api.spotify.com/v1/playlists/${PL}/items?limit=100&offset=${offset}`, { headers: { Authorization: 'Bearer ' + t.access_token } });
      if (!r.ok) throw new Error('Spotify said ' + r.status);
      return r.json();
    };
    const first = await page(0);
    const pages = [first];
    for (let o = 100; o < first.total; o += 100) pages.push(await page(o));
    const songs = pages.flatMap(p => p.items).map(x => x.item || x.track).filter(s => s && s.id && s.album).map(s => ({
      id: s.id, title: s.name, artist: s.artists.map(a => a.name).join(', '),
      album: s.album.name, year: (s.album.release_date || '').slice(0, 4), ms: s.duration_ms, aid: s.artists[0].id,
      cover: (s.album.images[1] || s.album.images[0] || {}).url || ''
    }));
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=600');
    res.json({ songs });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
