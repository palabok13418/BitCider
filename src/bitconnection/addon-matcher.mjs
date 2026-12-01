const VERSION_MARKERS = new Set([
  'remix', 'rmx', 'refix', 'flip', 'bootleg', 'mashup', 'medley',
  'live', 'concert', 'unplugged', 'acoustic', 'instrumental', 'karaoke',
  'cover', 'demo', 'reprise', 'remake', 'rework', 'extended', 'edit',
  'mix', 'dub', 'vip', 'sped', 'slowed', 'reverb', 'nightcore', 'lofi'
]);

const TITLE_NOISE_SUFFIXES = [
  ['official', 'audio'],
  ['official', 'video'],
  ['lyric', 'video'],
  ['full', 'audio'],
  ['official'],
  ['lyrics'],
  ['visualizer'],
  ['video'],
  ['audio'],
  ['4k'],
  ['hd']
];

export function normalizeMusicMatchText(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLocaleLowerCase('en-US')
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function titleIdentity(value) {
  const versions = [];
  let title = String(value || '')
    .replace(/\b(?:feat\.?|featuring|ft\.?)\s+.*$/i, '');

  title = title.replace(/\(([^)]*)\)|\[([^\]]*)\]|\{([^}]*)\}/g, (whole, round, square, curly) => {
    const content = round ?? square ?? curly ?? '';
    const words = normalizeMusicMatchText(content).split(' ').filter(Boolean);
    const markers = words.filter(word => VERSION_MARKERS.has(word));
    if (markers.length) versions.push(...markers);
    return ' ';
  });

  let coreWords = normalizeMusicMatchText(title).split(' ').filter(Boolean);
  for (const suffix of TITLE_NOISE_SUFFIXES) {
    if (coreWords.length > suffix.length
      && suffix.every((word, index) => coreWords[coreWords.length - suffix.length + index] === word)) {
      coreWords = coreWords.slice(0, -suffix.length);
      break;
    }
  }

  while (coreWords.length > 1 && VERSION_MARKERS.has(coreWords[coreWords.length - 1])) {
    versions.push(coreWords.pop());
  }
  return {
    core: coreWords.join(' '),
    versions: [...new Set(versions)].sort().join('|')
  };
}

function artistParts(value) {
  return String(value || '')
    .split(/\s*(?:,|&|\band\b|\bfeat(?:uring)?\.?|\bft\.?|\bwith\b|\bx\b|\bvs\.?\b|、|，)\s*/i)
    .map(normalizeMusicMatchText)
    .filter(Boolean);
}

function sharesRecommendationArtist(wanted, actual) {
  const wantedParts = artistParts(wanted);
  const actualParts = artistParts(actual);
  if (!wantedParts.length || !actualParts.length) return false;
  return wantedParts.some(w => actualParts.some(a => (
    w === a || (' ' + w + ' ').includes(' ' + a + ' ') || (' ' + a + ' ').includes(' ' + w + ' ')
  )));
}

function secondsValue(value) {
  const number = Number(value || 0);
  if (!Number.isFinite(number) || number <= 0) return 0;
  return number > 10000 ? number / 1000 : number;
}

function recommendationDuration(item) {
  return secondsValue(
    item?.durationSeconds
      ?? item?.duration
      ?? item?.attributes?.durationInMillis
      ?? item?.attributes?.duration
      ?? 0
  );
}

function addonDuration(track) {
  return secondsValue(
    track?.durationSeconds
      ?? track?.duration
      ?? track?.durationSec
      ?? track?.durationInSeconds
      ?? track?.durationMs
      ?? track?.durationInMillis
      ?? 0
  );
}

/**
 * Rank BitChord addon rows against an Apple Music recommendation.
 *
 * BitChord itself separates retrieval from identity: title/artist hints go to
 * the addon, then its central TrackMatcher ranks the returned rows instead of
 * blindly trusting the first result. This small web equivalent preserves
 * version markers, requires a credible title, prefers shared artist credits,
 * and refuses substantial runtime mismatches.
 */
export function rankCustomAddonRecommendationTracks(tracks, recommendation) {
  const wanted = titleIdentity(recommendation?.title || recommendation?.name || '');
  if (!wanted.core || !Array.isArray(tracks)) return [];
  const wantedArtist = String(recommendation?.artist || recommendation?.artistName || '');
  const wantedDuration = recommendationDuration(recommendation);
  const wantedAlbum = normalizeMusicMatchText(recommendation?.album || recommendation?.albumName || '');

  return tracks.map((track, index) => {
    const got = titleIdentity(track?.title || track?.name || '');
    if (!got.core || got.versions !== wanted.versions) return null;

    const exactTitle = got.core === wanted.core;
    const titleContainment = !exactTitle
      && Math.min(got.core.length, wanted.core.length) >= 8
      && (got.core.includes(wanted.core) || wanted.core.includes(got.core))
      && Math.min(got.core.length, wanted.core.length) / Math.max(got.core.length, wanted.core.length) >= 0.78;
    if (!exactTitle && !titleContainment) return null;

    const actualArtist = String(track?.artist || track?.artistName || '');
    const artistKnown = Boolean(wantedArtist.trim() && actualArtist.trim());
    const artistMatch = artistKnown && sharesRecommendationArtist(wantedArtist, actualArtist);
    const expectedArtistParts = artistParts(wantedArtist);
    const actualArtistParts = artistParts(actualArtist);
    const exactArtist = artistMatch && expectedArtistParts.some(w => actualArtistParts.includes(w));

    const actualDuration = addonDuration(track);
    const durationDifference = wantedDuration && actualDuration
      ? Math.abs(wantedDuration - actualDuration)
      : null;
    if (durationDifference != null && durationDifference > 30) return null;
    // Match BitChord's conservative exact-runtime exception when the catalogue
    // attributes the recording to a different artist than Apple Music.
    if (artistKnown && !artistMatch && durationDifference !== 0
      && !(durationDifference != null && durationDifference <= 2)) return null;

    const actualAlbum = normalizeMusicMatchText(track?.album || track?.albumName || '');
    const score = (exactTitle ? 100 : 65)
      + (exactArtist ? 25 : artistMatch ? 10 : artistKnown ? -30 : 0)
      + (durationDifference == null ? 0 : durationDifference <= 3 ? 40 : 15)
      + (wantedAlbum && actualAlbum === wantedAlbum ? 10 : 0);

    return { track, index, score };
  }).filter(Boolean)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(entry => entry.track);
}
