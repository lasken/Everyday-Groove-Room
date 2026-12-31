# EL-kenny's music room: going live
1. developer.spotify.com/dashboard: create an app (your account needs Premium), tick Web API.
2. Deploy this folder to Vercel. Add env vars SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET.
3. In the Spotify app settings add redirect URI https://YOUR-SITE.vercel.app/api/auth
4. Visit that URL, log in, copy the token into env var SPOTIFY_REFRESH_TOKEN, redeploy.
New songs added on Spotify appear on refresh after about a minute.
