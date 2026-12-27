export async function loadAyat(request) {
  const res = await fetch(new URL('/ayat.json', request.url));
  if (!res.ok) {
    throw new Error('Gagal memuat ayat.json');
  }
  return res.json();
}

export function pickRandomAyat(ayat, { fresh, seed, exclude }) {
  if (!Array.isArray(ayat) || ayat.length === 0) {
    return null;
  }

  let randomNum;
  const poolLength =
    ayat.length > 1 && !Number.isNaN(exclude) && exclude >= 0 && exclude < ayat.length
      ? ayat.length - 1
      : ayat.length;

  if (fresh === '1') {
    randomNum = Math.floor(Math.random() * poolLength);
    if (poolLength < ayat.length && randomNum >= exclude) {
      randomNum += 1;
    }
  } else if (seed != null && seed !== '') {
    const seededRandom = (s) => {
      const x = Math.sin(s) * 10000;
      return x - Math.floor(x);
    };
    randomNum = Math.floor(seededRandom(parseInt(seed, 10)) * ayat.length);
  } else {
    randomNum = Math.floor(Math.random() * poolLength);
    if (poolLength < ayat.length && randomNum >= exclude) {
      randomNum += 1;
    }
  }

  const row = ayat[randomNum];
  return {
    lokasi: row[0],
    teks: row[1],
    index: randomNum,
  };
}