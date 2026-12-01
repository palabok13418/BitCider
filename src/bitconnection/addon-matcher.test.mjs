import assert from 'node:assert/strict';
import test from 'node:test';
import {
  normalizeMusicMatchText,
  rankCustomAddonRecommendationTracks
} from './addon-matcher.mjs';

test('normalizes punctuation and diacritics in recommendation metadata', () => {
  assert.equal(normalizeMusicMatchText('Beyoncé — Café!'), 'beyonce cafe');
});

test('ranks the exact BitChord addon recording above weaker title and album matches', () => {
  const recommendation = {
    title: 'Mayonaka no Door (Stay With Me)',
    artist: 'Miki Matsubara',
    durationSeconds: 292,
    album: 'Pocket Park'
  };
  const tracks = [
    { id: 'compilation', title: 'Mayonaka no Door', artist: 'Miki Matsubara', duration: 294, album: 'Best of City Pop' },
    { id: 'wrong-runtime', title: 'Mayonaka no Door', artist: 'Miki Matsubara', duration: 350, album: 'Pocket Park' },
    { id: 'wrong-artist', title: 'Mayonaka no Door', artist: 'Different Singer', duration: 310, album: 'Pocket Park' },
    { id: 'remix', title: 'Mayonaka no Door (DJ Remix)', artist: 'Miki Matsubara', duration: 292, album: 'Pocket Park' },
    { id: 'original', title: 'Mayonaka no Door', artist: 'Miki Matsubara', duration: 292, album: 'Pocket Park' }
  ];

  const ranked = rankCustomAddonRecommendationTracks(tracks, recommendation);
  assert.deepEqual(ranked.map(track => track.id), ['original', 'compilation']);
});

test('allows catalogues to omit artist credit when title and duration match', () => {
  const ranked = rankCustomAddonRecommendationTracks([
    { id: 'unknown-credit', title: 'Midnight City', artist: '', duration: 244 },
    { id: 'wrong-cut', title: 'Midnight City', artist: '', duration: 390 }
  ], {
    title: 'Midnight City',
    artist: 'M83',
    durationSeconds: 244
  });
  assert.deepEqual(ranked.map(track => track.id), ['unknown-credit']);
});

test('rejects a different credited artist unless the runtime is exact', () => {
  const ranked = rankCustomAddonRecommendationTracks([
    { id: 'near-cover', title: 'Song Name', artist: 'Cover Singer', duration: 181 },
    { id: 'exact-duration', title: 'Song Name', artist: 'Cover Singer', duration: 180 }
  ], {
    title: 'Song Name',
    artist: 'Original Artist',
    durationSeconds: 180
  });
  assert.deepEqual(ranked.map(track => track.id), ['exact-duration']);
});

test('does not let a remix or live version stand in for the requested original', () => {
  const ranked = rankCustomAddonRecommendationTracks([
    { id: 'live', title: 'Song Name (Live)', artist: 'Artist', duration: 180 },
    { id: 'remix', title: 'Song Name Remix', artist: 'Artist', duration: 180 },
    { id: 'original', title: 'Song Name', artist: 'Artist', duration: 180 }
  ], {
    title: 'Song Name',
    artist: 'Artist',
    durationSeconds: 180
  });
  assert.deepEqual(ranked.map(track => track.id), ['original']);
});

test('returns no result for an unverified title mismatch instead of trusting addon order', () => {
  const ranked = rankCustomAddonRecommendationTracks([
    { id: 'first-result', title: 'Unrelated Song', artist: 'Artist', duration: 180 }
  ], {
    title: 'Song Name',
    artist: 'Artist',
    durationSeconds: 180
  });
  assert.deepEqual(ranked, []);
});
