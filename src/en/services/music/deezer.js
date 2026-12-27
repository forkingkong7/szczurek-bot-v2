// Zamienia link Deezera na listę fraz do wyszukania (publiczne API, bez logowania).
export async function deezerQueries(input) {
  let url;
  try { url = new URL(input); } catch { return null; }
  if (['link.deezer.com', 'deezer.page.link'].includes(url.hostname)) {
    url = new URL((await fetch(url)).url);
  }
  if (!['deezer.com', 'www.deezer.com'].includes(url.hostname)) return null;

  const match = url.pathname.match(/\/(track|album|playlist)\/(\d+)/);
  if (!match) return null;
  const [, type, id] = match;
  const path = type === 'track' ? `track/${id}` : `${type}/${id}/tracks?limit=100`;

  const data = await (await fetch(`https://api.deezer.com/${path}`)).json();
  if (data.error) throw new Error(`Deezer: ${data.error.message}`);

  return (data.data ?? [data]).map(t => `${t.artist.name} ${t.title}`);
}
