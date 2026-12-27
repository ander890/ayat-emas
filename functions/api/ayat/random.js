import { loadAyat, pickRandomAyat } from '../../utils/ayatData.js';

export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const ayat = await loadAyat(context.request);
    const picked = pickRandomAyat(ayat, {
      fresh: url.searchParams.get('fresh'),
      seed: url.searchParams.get('seed'),
      exclude: parseInt(url.searchParams.get('exclude'), 10),
    });

    if (!picked) {
      return Response.json({ error: 'Tidak ada ayat tersedia' }, { status: 404 });
    }

    return Response.json(picked, {
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    return Response.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}