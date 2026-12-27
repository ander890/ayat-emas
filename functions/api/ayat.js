import { loadAyat } from '../utils/ayatData.js';

export async function onRequestGet(context) {
  try {
    const ayat = await loadAyat(context.request);
    return Response.json(ayat, {
      headers: {
        'Cache-Control': 'public, max-age=300',
      },
    });
  } catch (error) {
    return Response.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}