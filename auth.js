// One-time setup: visit /api/auth to get your refresh token.
export default async function handler(req, res) {
  if (process.env.SPOTIFY_REFRESH_TOKEN) return res.status(404).end();
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
  const redirect_uri = `https://${req.headers.host}/api/auth`;
  if (!req.query.code) return res.redirect('https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: id, response_type: 'code', redirect_uri, scope: 'playlist-read-private playlist-read-collaborative' }));
  const t = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code: req.query.code, redirect_uri })
  }).then(r => r.json());
  res.send('SPOTIFY_REFRESH_TOKEN (keep it private): ' + (t.refresh_token || t.error));
}
