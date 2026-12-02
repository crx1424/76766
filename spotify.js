const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
const REDIRECT_URI = import.meta.env.VITE_SPOTIFY_REDIRECT_URI || `${window.location.origin}/callback`;
const TOKEN_KEY = 'sonora_spotify_token';
const REFRESH_KEY = 'sonora_spotify_refresh';
const EXPIRY_KEY = 'sonora_spotify_expiry';
const STATE_KEY = 'sonora_spotify_state';
const VERIFIER_KEY = 'sonora_spotify_verifier';

function base64Url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sha256(value) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
}

export function isSpotifyConfigured() {
  return Boolean(CLIENT_ID);
}

export function hasSpotifySession() {
  return Boolean(sessionStorage.getItem(TOKEN_KEY));
}

export function connectSpotify() {
  if (!CLIENT_ID) throw new Error('Falta VITE_SPOTIFY_CLIENT_ID en el archivo .env.');
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(64)));
  const state = base64Url(crypto.getRandomValues(new Uint8Array(16)));
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);
  return sha256(verifier).then((digest) => {
    const params = new URLSearchParams({
      client_id: CLIENT_ID,
      response_type: 'code',
      redirect_uri: REDIRECT_URI,
      code_challenge_method: 'S256',
      code_challenge: base64Url(digest),
      state,
    });
    window.location.assign(`https://accounts.spotify.com/authorize?${params.toString()}`);
  });
}

export async function completeSpotifyCallback(search) {
  const params = new URLSearchParams(search);
  const code = params.get('code');
  const returnedState = params.get('state');
  const expectedState = sessionStorage.getItem(STATE_KEY);
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  const error = params.get('error');
  if (error) throw new Error(`Spotify canceló la conexión: ${error}`);
  if (!code || !verifier || !expectedState || returnedState !== expectedState) {
    throw new Error('No se pudo validar el regreso de Spotify. Vuelve a conectar tu cuenta.');
  }
  const body = new URLSearchParams({
    client_id: CLIENT_ID,
    grant_type: 'authorization_code',
    code,
    redirect_uri: REDIRECT_URI,
    code_verifier: verifier,
  });
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error_description || data.error || 'Spotify no pudo completar la conexión.');
  sessionStorage.setItem(TOKEN_KEY, data.access_token);
  if (data.refresh_token) sessionStorage.setItem(REFRESH_KEY, data.refresh_token);
  sessionStorage.setItem(EXPIRY_KEY, String(Date.now() + (data.expires_in || 3600) * 1000));
  sessionStorage.removeItem(STATE_KEY);
  sessionStorage.removeItem(VERIFIER_KEY);
  return true;
}

async function getAccessToken() {
  const token = sessionStorage.getItem(TOKEN_KEY);
  const expiry = Number(sessionStorage.getItem(EXPIRY_KEY) || 0);
  if (token && Date.now() < expiry - 60_000) return token;
  const refreshToken = sessionStorage.getItem(REFRESH_KEY);
  if (!refreshToken) {
    sessionStorage.removeItem(TOKEN_KEY);
    throw new Error('Tu sesión de Spotify venció. Vuelve a conectar tu cuenta desde Mi perfil.');
  }
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, grant_type: 'refresh_token', refresh_token: refreshToken }),
  });
  const data = await response.json();
  if (!response.ok) {
    sessionStorage.removeItem(TOKEN_KEY);
    throw new Error('La sesión de Spotify venció. Vuelve a conectar tu cuenta.');
  }
  sessionStorage.setItem(TOKEN_KEY, data.access_token);
  if (data.refresh_token) sessionStorage.setItem(REFRESH_KEY, data.refresh_token);
  sessionStorage.setItem(EXPIRY_KEY, String(Date.now() + (data.expires_in || 3600) * 1000));
  return data.access_token;
}

export async function spotifyApi(path) {
  const token = await getAccessToken();
  const response = await fetch(`https://api.spotify.com/v1${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) {
    sessionStorage.removeItem(TOKEN_KEY);
    throw new Error('Spotify rechazó la sesión. Desconecta y vuelve a conectar tu cuenta.');
  }
  if (response.status === 403) throw new Error('Spotify no autorizó esta consulta para la aplicación. Revisa el modo de desarrollo y los usuarios autorizados.');
  if (response.status === 429) throw new Error('Spotify recibió demasiadas búsquedas. Espera un momento y vuelve a intentarlo.');
  if (!response.ok) throw new Error(`Spotify respondió con un error (${response.status}).`);
  return response.json();
}

export async function searchSpotifyAlbums(query) {
  const params = new URLSearchParams({ q: query, type: 'album', limit: '10', market: 'CO' });
  const data = await spotifyApi(`/search?${params.toString()}`);
  return data.albums?.items || [];
}

export async function searchSpotifyTracks(query) {
  const params = new URLSearchParams({ q: query, type: 'track', limit: '10', market: 'CO' });
  const data = await spotifyApi(`/search?${params.toString()}`);
  return data.tracks?.items || [];
}

export async function getSpotifyAlbumTracks(albumId) {
  const params = new URLSearchParams({ limit: '50', market: 'CO' });
  const data = await spotifyApi(`/albums/${encodeURIComponent(albumId)}/tracks?${params.toString()}`);
  return data.items || [];
}

export function disconnectSpotify() {
  [TOKEN_KEY, REFRESH_KEY, EXPIRY_KEY, STATE_KEY, VERIFIER_KEY].forEach((key) => sessionStorage.removeItem(key));
}
