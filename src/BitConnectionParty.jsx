import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './bitconnection-party.css';
import { qrcodegen } from './qrcodegen';
import { normalizeMusicMatchText, rankCustomAddonRecommendationTracks } from './bitconnection/addon-matcher.mjs';


function Icon({ name, size = 18, className = '' }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, ...(className ? { className } : {}) };
  const paths = {
    previous: <><path d="M6 5v14" /><path d="m19 5-9 7 9 7z" /></>,
    next: <><path d="M18 5v14" /><path d="m5 5 9 7-9 7z" /></>,
    play: <path d="m8 5 12 7-12 7z" />,
    pause: <><path d="M8 5v14" /><path d="M16 5v14" /></>,
    repeat: <><path d="m17 2 4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15" /><path d="m7 22-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" /></>,
    shuffle: <><path d="m18 14 4 4-4 4" /><path d="m18 2 4 4-4 4" /><path d="M2 18h2.5a6 6 0 0 0 4.24-1.76l6.52-6.48A6 6 0 0 1 19.5 8H22" /><path d="M2 6h2.5a6 6 0 0 1 4.24 1.76" /><path d="m14 16 1.26 1.24A6 6 0 0 0 19.5 19H22" /></>,
    waveform: <><path d="M3 10v4" /><path d="M7 6v12" /><path d="M11 3v18" /><path d="M15 7v10" /><path d="M19 5v14" /><path d="M23 10v4" /></>,
    volume: <><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4z" /><path d="M22 2 11 13" /></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
    mic: <><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" /></>,
    gif: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M8 9h3v3H8zM16 9h-2v6h2M14 12h2" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    browser: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
    music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    crown: <><path d="m2 8 5 4 5-8 5 8 5-4-2 12H4z" /><path d="M4 20h16" /></>,
    grip: <><path d="M9 5v14M15 5v14" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    library: <><path d="M4 4.5h15a1.5 1.5 0 0 1 1.5 1.5v13.5H5.5A1.5 1.5 0 0 1 4 18z"/><path d="M4 18a2 2 0 0 1 2-2h14.5"/><path d="M8 8h8M8 11.5h8"/></>,
    back: <><path d="m15 18-6-6 6-6"/><path d="M9 12h12"/></>
  };
  return <svg {...common}>{paths[name] || <circle cx="12" cy="12" r="8" />}</svg>;
}

function PartyQrCode({ value }) {
  const qr = useMemo(() => {
    if (!value) return null;
    try {
      return qrcodegen.QrCode.encodeText(String(value), qrcodegen.QrCode.Ecc.MEDIUM);
    } catch {
      return null;
    }
  }, [value]);

  const path = useMemo(() => {
    if (!qr) return '';
    const segments = [];
    for (let y = 0; y < qr.size; y += 1) {
      for (let x = 0; x < qr.size; x += 1) {
        if (qr.getModule(x, y)) segments.push(`M${x} ${y}h1v1h-1z`);
      }
    }
    return segments.join('');
  }, [qr]);

  if (!qr) return (
    <div className="bc-party-qr-fallback" role="status">
      <span>QR unavailable</span>
      <strong>{value}</strong>
    </div>
  );
  const extent = qr.size + 8;
  return (
    <svg
      className="bc-party-room-qr"
      viewBox={`0 0 ${extent} ${extent}`}
      role="img"
      aria-label={`QR code containing room code ${value}`}
      shapeRendering="crispEdges"
    >
      <rect width={extent} height={extent} rx="5" fill="#fff" />
      <path d={path} fill="#160a10" transform="translate(4 4)" />
    </svg>
  );
}

function avatarFor(person) {
  if (person?.avatarDataUrl) return <img src={person.avatarDataUrl} alt="" />;
  return <span>{String(person?.username || '?').trim().slice(0, 1).toUpperCase()}</span>;
}

function trackArtwork(track) {
  if (track?.thumbnailUrl) return track.thumbnailUrl;
  if (track?.artwork) return track.artwork;
  if (track?.videoId) return 'https://i.ytimg.com/vi/' + encodeURIComponent(track.videoId) + '/hqdefault.jpg';
  return '';
}

const APPLE_MOTION_LOOKUP_ENDPOINT = 'https://mus-api.de.deplexo.com/api/motion';

const APPLE_AUDIO_VARIANT_LABELS = {
  'dolby-atmos': 'Dolby Atmos',
  'hi-res-lossless': 'Hi-Res Lossless',
  'lossless': 'Lossless',
  'dolby-audio': 'Dolby Audio',
  'lossy-stereo': 'Lossy Stereo'
};

function qualityLabel(track) {
  const value = String(track?.audioQuality || track?.quality || '').toLowerCase();
  if (value.includes('atmos') || value.includes('joc')) return { label: 'DOLBY ATMOS', src: 'https://mus-api.palabokmagtiis.workers.dev/icons/Dolby%20Atmos.svg' };
  if (value.includes('hi-res') || value.includes('hi res') || value.includes('high-resolution')) return { label: 'HI-RES LOSSLESS', src: 'https://mus-api.palabokmagtiis.workers.dev/icons/Hi-Res%20Lossless.svg' };
  if (value.includes('lossless')) return { label: 'LOSSLESS', src: 'https://mus-api.palabokmagtiis.workers.dev/icons/LOSSLESS.svg' };
  return null;
}


function ttmlTimeToSeconds(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  if (/^\d+(?:\.\d+)?ms$/i.test(raw)) return Number(raw.slice(0, -2)) / 1000;
  if (/^\d+(?:\.\d+)?s$/i.test(raw)) return Number(raw.slice(0, -1));
  const parts = raw.split(':');
  if (parts.length === 3 && parts.every(part => /^\d+(?:\.\d+)?$/.test(part))) {
    return Number(parts[0]) * 3600 + Number(parts[1]) * 60 + Number(parts[2]);
  }
  return null;
}

function parseAppleTtml(ttml) {
  if (typeof DOMParser !== 'function' || typeof ttml !== 'string' || !ttml.trim()) return [];
  try {
    const document = new DOMParser().parseFromString(ttml, 'application/xml');
    if (document.getElementsByTagName('parsererror').length) return [];
    const paragraphs = [
      ...document.getElementsByTagNameNS('*', 'p'),
      ...document.getElementsByTagName('p')
    ];
    const seen = new Set();
    return paragraphs.map((paragraph, index) => {
      if (seen.has(paragraph)) return null;
      seen.add(paragraph);
      const text = String(paragraph.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text) return null;
      const begin = ttmlTimeToSeconds(paragraph.getAttribute('begin'));
      const end = ttmlTimeToSeconds(paragraph.getAttribute('end'));
      return {
        id: 'apple-ttml-' + index,
        text,
        startSeconds: begin ?? 0,
        endSeconds: end ?? (begin == null ? 0 : begin + 4)
      };
    }).filter(Boolean).sort((left, right) => left.startSeconds - right.startSeconds);
  } catch {
    return [];
  }
}

function formatTime(seconds) {
  const value = Math.max(0, Math.floor(Number(seconds) || 0));
  return Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
}
function recommendationKey(recommendation, index) {
  return String(recommendation?.id || recommendation?.title || index).slice(0, 180);
}

function parseMoreLikeShelfTitle(value) {
  const match = String(value || '').trim().match(/^More Like\s+(.+?)\s*[-–—]\s*(EP|Song|Album)\s*$/i);
  if (!match) return null;
  const kind = match[2].toLowerCase();
  return { term: match[1].trim() + ' - ' + match[2].toUpperCase(), entity: kind === 'song' ? 'song' : 'album' };
}

function isAppleMusicPhone() {
  try {
    if (typeof navigator === 'undefined') return false;
    if (navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean') return navigator.userAgentData.mobile;
    return /iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry|IEMobile/i.test(String(navigator.userAgent || ''));
  } catch { return false; }
}
function storefrontFromAppleUrl(value) {
  try {
    const segments = new URL(String(value || '')).pathname.split('/').filter(Boolean);
    return /^[a-z]{2}$/i.test(segments[0] || '') ? segments[0].toLowerCase() : 'us';
  } catch { return 'us'; }
}
function safeAppleMotionMediaUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    const host = url.hostname.toLowerCase();
    const appleHost = host === 'mvod.itunes.apple.com' || host.endsWith('.itunes.apple.com') || host.endsWith('.mzstatic.com');
    if (url.protocol !== 'https:' || !appleHost || url.username || url.password) return '';
    if (!/\.(?:mp4|m4v|mov|webm)(?:[?#]|$)/i.test(url.pathname + url.search)) return '';
    return url.toString();
  } catch { return ''; }
}

function extractRareArtworkBloom(imageElement) {
  try {
    if (!imageElement?.naturalWidth || !imageElement?.naturalHeight) return '';
    const canvas = document.createElement('canvas'); canvas.width = 28; canvas.height = 28;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return '';
    context.drawImage(imageElement, 0, 0, 28, 28);
    const pixels = context.getImageData(0, 0, 28, 28).data;
    const buckets = new Map();
    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index + 3] < 166) continue;
      const red = pixels[index], green = pixels[index + 1], blue = pixels[index + 2];
      const maximum = Math.max(red, green, blue), minimum = Math.min(red, green, blue);
      const saturation = maximum ? (maximum - minimum) / maximum : 0;
      if (maximum < 38 || minimum > 238 || saturation < .25) continue;
      const bucket = [Math.round(red / 24), Math.round(green / 24), Math.round(blue / 24)].join(':');
      const entry = buckets.get(bucket) || { count: 0, red: 0, green: 0, blue: 0, saturation: 0 };
      entry.count += 1; entry.red += red; entry.green += green; entry.blue += blue; entry.saturation += saturation;
      buckets.set(bucket, entry);
    }
    const candidate = [...buckets.values()].sort((left, right) => left.count - right.count || right.saturation / right.count - left.saturation / left.count)[0];
    if (!candidate) return '';
    return 'rgba(' + Math.round(candidate.red / candidate.count) + ', ' + Math.round(candidate.green / candidate.count) + ', ' + Math.round(candidate.blue / candidate.count) + ', .9)';
  } catch { return ''; }
}

function PartyRoomExperience({
  room,
  roomState,
  session,
  role = 'guest',
  onRoomState = () => {},
  onLeave = () => {},
  audioRef,
  hostAudioState = 'idle',
  hostAudioError = '',
  audioBlocked = false,
  onResumeAudio = () => {},
  playbackSource = 'bitmono',
  customSourceManifestUrl = '',
  ciderAddonBaseUrl = '',
  ciderBridgeState = 'idle',
  ciderBridgeMessage = '',
  onPlayPartySourceTrack = async () => {},
  onControlPartySource = async () => {},
  onSeekPartySource = async () => {},
  onSearchAppleMusicCatalog = async () => []
}) {
  const [activeTab, setActiveTab] = useState('lyrics');
  const [volume, setVolume] = useState(1);
  const [draft, setDraft] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [gifOpen, setGifOpen] = useState(false);
  const [gifQuery, setGifQuery] = useState('');
  const [gifResults, setGifResults] = useState([]);
  const [gifLoading, setGifLoading] = useState(false);
  const [gifError, setGifError] = useState('');
  const [browserOpen, setBrowserOpen] = useState(false);
  const [browserLoading, setBrowserLoading] = useState(false);
  const [browserError, setBrowserError] = useState('');
  const [browserMessage, setBrowserMessage] = useState('');
  const [browserRecommendations, setBrowserRecommendations] = useState([]);
  const [browserMotionById, setBrowserMotionById] = useState({});
  const [browserSectionArtwork, setBrowserSectionArtwork] = useState({});
  const [browserBloomColors, setBrowserBloomColors] = useState({});
  const [browserIdentityHeaders, setBrowserIdentityHeaders] = useState({});
  const [browserSelectedRelease, setBrowserSelectedRelease] = useState(null);
  const [browserReleaseData, setBrowserReleaseData] = useState(null);
  const [browserReleaseTracks, setBrowserReleaseTracks] = useState([]);
  const [browserReleaseLoading, setBrowserReleaseLoading] = useState(false);
  const [browserReleaseError, setBrowserReleaseError] = useState('');
  const [browserReleaseVisible, setBrowserReleaseVisible] = useState(false);
  const [browserReleaseOrigin, setBrowserReleaseOrigin] = useState(null);
  const [browserLibraryBusy, setBrowserLibraryBusy] = useState(false);
  const browserPanelRef = useRef(null);
  const [browserAppleConnected, setBrowserAppleConnected] = useState(false);
  const [bitMonoSearches, setBitMonoSearches] = useState({});
  const [bitMonoLoading, setBitMonoLoading] = useState({});
  const [browserQuery, setBrowserQuery] = useState('');
  const [browserSearchResults, setBrowserSearchResults] = useState([]);
  const [browserSearchBusy, setBrowserSearchBusy] = useState(false);
  const [browserSearchError, setBrowserSearchError] = useState('');
  const [appleCatalogQuery, setAppleCatalogQuery] = useState('');
  const [appleCatalogResults, setAppleCatalogResults] = useState([]);
  const [appleCatalogBusy, setAppleCatalogBusy] = useState(false);
  const [appleCatalogError, setAppleCatalogError] = useState('');
  const [appleCatalogFormatFilter, setAppleCatalogFormatFilter] = useState('all');
  const [bitMonoPrepared, setBitMonoPrepared] = useState({});
  const [bitMonoPrepareBusy, setBitMonoPrepareBusy] = useState({});
  const [appleMusicLyrics, setAppleMusicLyrics] = useState([]);
  const [appleMusicLyricsError, setAppleMusicLyricsError] = useState('');
  const [appleMusicLyricsLoading, setAppleMusicLyricsLoading] = useState(false);
  const [queueBusy, setQueueBusy] = useState(false);
  const [memberBusy, setMemberBusy] = useState('');
  const [playbackMessage, setPlaybackMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [transcriptionSupported, setTranscriptionSupported] = useState(true);
  const [progressSeconds, setProgressSeconds] = useState(0);
  const chatEndRef = useRef(null);
  const composerRef = useRef(null);
  const recognitionRef = useRef(null);
  const draggedQueueIdRef = useRef('');

  const participants = roomState?.participants || [];
  const currentParticipant = roomState?.participant;
  const isHost = currentParticipant ? currentParticipant.role === 'host' : role === 'host';
  const playback = roomState?.playbackState || {};
  const track = playback.track || null;
  const queue = roomState?.queue || [];
  const queueSettings = roomState?.queueSettings || { loop: false, shuffle: false, autoMix: false };
  const chat = roomState?.chat || [];
  const duration = Number(track?.durationSeconds || 0);
  const isPlaying = Boolean(playback.isPlaying);
  const art = trackArtwork(track);
  const quality = qualityLabel(track);
  const filteredAppleCatalogResults = useMemo(() => appleCatalogFormatFilter === 'all'
    ? appleCatalogResults
    : appleCatalogResults.filter(item => item.audioVariants?.includes(appleCatalogFormatFilter)), [appleCatalogResults, appleCatalogFormatFilter]);
  const appleMusicSongId = String(track?.appleMusicSongId || '');
  const appleMusicStorefront = /^[a-z]{2}$/.test(String(track?.appleMusicStorefront || '')) ? String(track.appleMusicStorefront) : 'us';
  const roomName = room?.roomName || roomState?.room?.roomName || 'Listening Party';
  const sourceLabel = ({ bitmono: 'BitMono', ccustom: 'CCustom', cider: 'Cider', muzodata: 'Muzo Data' }[playbackSource] || 'BitMono');
  const roomCode = room?.roomCode || roomState?.room?.roomCode || '';
  const roomData = roomState?.room || room || {};
  const bitChordRoomCode = String(
    roomData.bitChordRoomCode || roomData.roomCodes?.bitChord || roomCode || ''
  ).trim();
  const allowPlayback = isHost || !room?.ownerOnlyControls;
  const allowQueue = allowPlayback;
  const currentId = currentParticipant?.participantId || session?.participantId;

  useEffect(() => {
    if (audioRef?.current) audioRef.current.volume = volume;
    window.dispatchEvent(new CustomEvent('bitconnection:local-volume', { detail: { roomId: room?.roomId, volume } }));
  }, [volume, audioRef, room?.roomId]);

  useEffect(() => {
    const base = Number(playback.positionSeconds || 0);
    setProgressSeconds(base);
    if (!isPlaying) return undefined;
    const startedAt = playback.updatedAt ? Date.parse(playback.updatedAt) : 0;
    const timer = window.setInterval(() => {
      const current = base + (startedAt > 0 ? Math.max(0, (Date.now() - startedAt) / 1000) : 0);
      setProgressSeconds(Math.min(duration || Number.MAX_SAFE_INTEGER, current));
    }, 500);
    return () => window.clearInterval(timer);
  }, [playback.positionSeconds, playback.updatedAt, isPlaying, duration]);


  useEffect(() => {
    let active = true;
    setAppleMusicLyrics([]);
    setAppleMusicLyricsError('');
    if (!/^[0-9]{1,20}$/.test(appleMusicSongId)) {
      setAppleMusicLyricsLoading(false);
      return () => { active = false; };
    }
    setAppleMusicLyricsLoading(true);
    async function loadAppleMusicLyrics() {
      try {
        const accountResponse = await fetch('/api/bitconnection/account', {
          credentials: 'same-origin', cache: 'no-store'
        });
        const account = await accountResponse.json().catch(() => ({}));
        if (!accountResponse.ok) throw new Error(account.message || 'Could not check your Apple Music account.');
        let identityHeaders = {};
        if (account.bitCiderAccountAvailable) {
          const ciderHeaders = { 'X-BitConnection-Identity': 'bitcider' };
          const ciderResponse = await fetch('/api/bitconnection/account', {
            headers: ciderHeaders, credentials: 'same-origin', cache: 'no-store'
          });
          const ciderAccount = await ciderResponse.json().catch(() => ({}));
          if (ciderResponse.ok && ciderAccount.authenticated) identityHeaders = ciderHeaders;
        }
        const query = new URLSearchParams({ songId: appleMusicSongId, storefront: appleMusicStorefront });
        const response = await fetch('/api/bitconnection/account/providers/apple-music/lyrics?' + query, {
          headers: identityHeaders, credentials: 'same-origin', cache: 'no-store'
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || 'Apple Music TTML lyrics are unavailable.');
        const lines = parseAppleTtml(payload.ttml || '');
        if (!active) return;
        setAppleMusicLyrics(lines);
        if (!lines.length) setAppleMusicLyricsError('Apple Music returned TTML that could not be parsed into timed lines.');
      } catch (error) {
        if (active) setAppleMusicLyricsError(error.message || 'Apple Music lyrics could not be loaded.');
      } finally {
        if (active) setAppleMusicLyricsLoading(false);
      }
    }
    loadAppleMusicLyrics();
    return () => { active = false; };
  }, [appleMusicSongId, appleMusicStorefront]);

  useEffect(() => {
    if (!session?.getState) return undefined;
    let active = true;
    let pending = false;
    const refresh = async () => {
      if (pending) return;
      pending = true;
      try {
        const state = await session.getState();
        if (active) onRoomState(state);
      } catch {
        // The transport reports its own connection failures. A quiet state refresh should not replace it.
      } finally {
        pending = false;
      }
    };
    const timer = window.setInterval(refresh, 4000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [session, onRoomState]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView?.({ block: 'end', behavior: 'smooth' });
  }, [chat.length, activeTab]);

  useEffect(() => () => {
    try { recognitionRef.current?.stop?.(); } catch { /* Recognition may already be stopped. */ }
  }, []);

  const membersById = useMemo(() => new Map(participants.map(person => [person.participantId, person])), [participants]);

  async function refreshState() {
    if (!session?.getState) return;
    const state = await session.getState();
    onRoomState(state);
  }

  async function runPlaybackAction(action) {
    if (!allowPlayback) return;
    setPlaybackMessage('');
    try {
      window.dispatchEvent(new CustomEvent('bitconnection:playback-control', {
        detail: { roomId: room?.roomId, action, track }
      }));
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage({
          type: 'BITCONNECTION_PARTY_PLAYBACK_CONTROL',
          roomId: room?.roomId,
          action,
          track
        }, window.location.origin);
      }
      if (track?.source === 'apple-music' && track?.playbackMode === 'embed') {
        if (!isHost) throw new Error('Only the host can control the Apple Music embedded player.');
        setPlaybackMessage('Use the Apple Music player in the Browser panel for playback controls.');
      } else if (track?.source === 'apple-music') {
        throw new Error('Apple Music is available for catalogue discovery and lyrics. Find the track in ' + sourceLabel + ' to play it for the party.');
      } else if (['bitmono', 'ccustom', 'cider', 'muzodata'].includes(track?.source)) {
        if (!isHost) throw new Error('Only the host can control the active party audio source.');
        if (action === 'next' || action === 'previous') {
          setPlaybackMessage('Use the selected source Browser to choose the next track.');
          return;
        }
        await onControlPartySource(action);
        setPlaybackMessage('Party audio control updated.');
      } else {
        if (action === 'toggle') await session?.updatePlayback?.({ isPlaying: !isPlaying });
        setPlaybackMessage('Party playback state was sent. Direct BitChord source controls still need the player bridge.');
      }
    } catch (error) {
      setPlaybackMessage(error.message || 'Could not update party playback.');
    }
  }

  async function seekTo(value) {
    const next = Math.max(0, Math.min(duration || 86400, Number(value) || 0));
    if (track?.source === 'apple-music') {
      setPlaybackMessage('Apple Music is not a party playback source. Find this track in ' + sourceLabel + ' to stream it to guests.');
      return;
    }
    setProgressSeconds(next);
    try {
      if (['bitmono', 'ccustom', 'cider', 'muzodata'].includes(track?.source) && isHost) await onSeekPartySource(next);
      else if (track?.source === 'apple-music' && isHost) await onSeekAppleMusic(next);
      else await session?.updatePlayback?.({ positionSeconds: next });
      window.dispatchEvent(new CustomEvent('bitconnection:playback-control', {
        detail: { roomId: room?.roomId, action: 'seek', positionSeconds: next }
      }));
    } catch (error) {
      setPlaybackMessage(error.message || 'Could not update the shared timeline.');
    }
  }

  async function updateQueueSettings(next) {
    setQueueBusy(true);
    try {
      const result = await session.updateQueue({
        action: 'settings',
        settings: {
          loop: next.loop ?? Boolean(queueSettings.loop),
          shuffle: next.shuffle ?? Boolean(queueSettings.shuffle),
          autoMix: false
        }
      });
      await refreshState();
      if (result?.ok) setPlaybackMessage('');
    } catch (error) {
      setPlaybackMessage(error.message || 'Could not update queue settings.');
    } finally {
      setQueueBusy(false);
    }
  }

  async function moveQueueItem(queueItemId, index) {
    setQueueBusy(true);
    try {
      await session.updateQueue({ action: 'move', queueItemId, index });
      await refreshState();
    } catch (error) {
      setPlaybackMessage(error.message || 'Could not move that song.');
    } finally {
      setQueueBusy(false);
    }
  }

  async function removeQueueItem(queueItemId) {
    setQueueBusy(true);
    try {
      await session.updateQueue({ action: 'remove', queueItemId });
      await refreshState();
    } catch (error) {
      setPlaybackMessage(error.message || 'Could not remove that song.');
    } finally {
      setQueueBusy(false);
    }
  }

  async function sendMessage(payload = {}) {
    if (!session?.sendChat || chatBusy) return;
    const text = String(payload.text ?? draft).trim();
    if (!text && !payload.imageDataUrl && !payload.imageUrl) return;
    setChatBusy(true);
    setChatError('');
    try {
      await session.sendChat({ text, ...(payload.imageDataUrl ? { imageDataUrl: payload.imageDataUrl } : {}), ...(payload.imageUrl ? { imageUrl: payload.imageUrl } : {}) });
      setDraft('');
      setSelectedImage(null);
      await refreshState();
      composerRef.current?.focus?.();
    } catch (error) {
      setChatError(error.message || 'Could not send your message.');
    } finally {
      setChatBusy(false);
    }
  }

  async function chooseChatImage(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setChatError('Choose a PNG, JPEG, or WebP image.');
      return;
    }
    if (file.size > 512 * 1024) {
      setChatError('Images must be 512 KB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(typeof reader.result === 'string' ? reader.result : null);
      setChatError('');
    };
    reader.onerror = () => setChatError('The selected image could not be read.');
    reader.readAsDataURL(file);
  }

  async function searchGifs(event) {
    event?.preventDefault?.();
    setGifLoading(true);
    setGifError('');
    try {
      const query = new URLSearchParams({ q: gifQuery.trim() || 'music reaction' });
      const response = await fetch('/api/bitconnection/gifs/search?' + query.toString(), {
        cache: 'no-store',
        credentials: 'same-origin'
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'GIPHY search is unavailable.');
      setGifResults(Array.isArray(payload.gifs) ? payload.gifs : []);
    } catch (error) {
      setGifError(error.message || 'Could not search GIFs.');
    } finally {
      setGifLoading(false);
    }
  }

  async function pickGif(gif) {
    setGifOpen(false);
    await sendMessage({ imageUrl: gif.url });
  }

  function startVoiceTranscription() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setTranscriptionSupported(false);
      setChatError('Voice transcription is not available in this browser. You can still type a message.');
      return;
    }
    if (isRecording) {
      recognitionRef.current?.stop?.();
      setIsRecording(false);
      return;
    }
    const recognition = new Recognition();
    recognitionRef.current = recognition;
    recognition.lang = navigator.language || 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    let finalText = '';
    recognition.onresult = event => {
      let interim = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const line = event.results[index][0]?.transcript || '';
        if (event.results[index].isFinal) finalText += line;
        else interim += line;
      }
      setDraft((finalText + (interim ? ' ' + interim : '')).trim());
    };
    recognition.onerror = event => {
      setIsRecording(false);
      setChatError(event.error === 'not-allowed' ? 'Allow microphone access to transcribe a message.' : 'Voice transcription stopped.');
    };
    recognition.onend = () => setIsRecording(false);
    setIsRecording(true);
    try { recognition.start(); } catch (error) {
      setIsRecording(false);
      setChatError(error.message || 'Could not start voice transcription.');
    }
  }

  async function moderateMember(person, action) {
    if (!session?.moderateMember || memberBusy) return;
    setMemberBusy(person.participantId + ':' + action);
    setPlaybackMessage('');
    try {
      await session.moderateMember(person.participantId, action);
      await refreshState();
      if (action === 'promote' && person.participantId === currentId) {
        setPlaybackMessage('You are now the host. Choose a track from your saved party audio source in the Browser to start the stream.');
      }
    } catch (error) {
      setPlaybackMessage(error.message || 'That member action failed.');
    } finally {
      setMemberBusy('');
    }
  }

  function handleQueueDrop(targetId) {
    const sourceId = draggedQueueIdRef.current;
    draggedQueueIdRef.current = '';
    if (!sourceId || sourceId === targetId) return;
    const from = queue.findIndex(item => item.queueItemId === sourceId);
    const to = queue.findIndex(item => item.queueItemId === targetId);
    if (from < 0 || to < 0) return;
    void moveQueueItem(sourceId, to);
  }



  async function resolveRecommendationVisuals(recommendations, identityHeaders = browserIdentityHeaders) {
    const rows = Array.isArray(recommendations) ? recommendations.slice(0, 8) : [];
    const motionEntries = [];
    const artworkEntries = [];
    const phone = isAppleMusicPhone();
    await Promise.all(rows.map(async (recommendation, index) => {
      const key = recommendationKey(recommendation, index);
      const tasks = [];
      if (recommendation?.url && recommendation.artworkUrl) {
        tasks.push((async () => {
          try {
            const query = new URLSearchParams({ url: recommendation.url });
            const response = await fetch('/api/bitconnection/account/providers/apple-music/motion?' + query, {
              headers: identityHeaders, credentials: 'same-origin', cache: 'no-store'
            });
            if (!response.ok) return;
            const payload = await response.json().catch(() => ({}));
            const motionUrl = safeAppleMotionMediaUrl(phone ? payload.animatedUrlTall : payload.animatedUrlSquare);
            if (motionUrl) motionEntries.push([key, { url: motionUrl, poster: recommendation.artworkUrl, variant: phone ? 'tall' : 'square' }]);
          } catch { /* Keep the Apple still image if no device-specific animation is returned. */ }
        })());
      }
      const moreLike = parseMoreLikeShelfTitle(recommendation?.title);
      if (moreLike) {
        tasks.push((async () => {
          try {
            const query = new URLSearchParams({ term: moreLike.term, entity: moreLike.entity, storefront: storefrontFromAppleUrl(recommendation.url), limit: '8' });
            const response = await fetch('/api/bitconnection/account/providers/apple-music/catalog-search?' + query, {
              headers: identityHeaders, credentials: 'same-origin', cache: 'no-store'
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok) return;
            const normalize = value => String(value || '').toLowerCase().replace(/\b(ep|song|album)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
            const wanted = normalize(moreLike.term);
            const candidate = (Array.isArray(payload.tracks) ? payload.tracks : []).filter(item => item.artworkUrl).sort((left, right) => {
              const score = item => { const title = normalize(item.title); return title === wanted ? 3 : (title.startsWith(wanted) || wanted.startsWith(title)) ? 2 : title && wanted.includes(title) ? 1 : 0; };
              return score(right) - score(left);
            })[0];
            if (candidate?.artworkUrl) artworkEntries.push([key, candidate.artworkUrl]);
          } catch { /* Do not invent section artwork when Apple has no match. */ }
        })());
      }
      await Promise.all(tasks);
    }));
    if (motionEntries.length) setBrowserMotionById(previous => ({ ...previous, ...Object.fromEntries(motionEntries) }));
    if (artworkEntries.length) setBrowserSectionArtwork(previous => ({ ...previous, ...Object.fromEntries(artworkEntries) }));
  }

  function captureBrowserArtworkBloom(key, event) {
    const color = extractRareArtworkBloom(event.currentTarget);
    if (color) setBrowserBloomColors(previous => ({ ...previous, [key]: color }));
  }

  function scrollToRecommendation(index) {
    document.getElementById('bc-party-recommendation-' + index)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function loadAppleMusicBrowser() {
    setBrowserLoading(true);
    setBrowserError('');
    setBrowserMessage('');
    setBrowserRecommendations([]);
    setBrowserMotionById({});
    setBrowserSectionArtwork({});
    setBrowserBloomColors({});
    setBrowserIdentityHeaders({});
    setBrowserSelectedRelease(null);
    setBrowserReleaseData(null);
    setBrowserReleaseTracks([]);
    setBrowserReleaseVisible(false);
    setBrowserReleaseError('');
    setBrowserAppleConnected(false);
    try {
      const accountResponse = await fetch('/api/bitconnection/account', {
        credentials: 'same-origin', cache: 'no-store'
      });
      const account = await accountResponse.json().catch(() => ({}));
      if (!accountResponse.ok) throw new Error(account.message || 'Could not check your BitAccount session.');

      let identityHeaders = {};
      let identityAccount = account;
      if (account.bitCiderAccountAvailable) {
        const linkedHeaders = { 'X-BitConnection-Identity': 'bitcider' };
        const linkedResponse = await fetch('/api/bitconnection/account', {
          headers: linkedHeaders, credentials: 'same-origin', cache: 'no-store'
        });
        const linkedAccount = await linkedResponse.json().catch(() => ({}));
        if (linkedResponse.ok && linkedAccount.authenticated) {
          identityHeaders = linkedHeaders;
          identityAccount = linkedAccount;
        }
      }
      if (!identityAccount.authenticated) {
        setBrowserMessage('Sign in to BitAccount Center to see your personal Apple Music recommendations.');
        return;
      }
      setBrowserIdentityHeaders(identityHeaders);

      const statusResponse = await fetch('/api/bitconnection/account/providers/apple-music', {
        headers: identityHeaders, credentials: 'same-origin', cache: 'no-store'
      });
      const status = await statusResponse.json().catch(() => ({}));
      if (!statusResponse.ok) throw new Error(status.message || 'Could not check the Apple Music connection.');
      setBrowserAppleConnected(Boolean(status.connected));
      if (!status.connected) {
        setBrowserMessage('Connect Apple Music in BitAccount Center to load subscriber-backed TTML lyrics and any available recommendations.');
        return;
      }
      if (status.recommendationsConfigured === false) {
        setBrowserMessage('Apple Music is connected for TTML lyrics. The optional personalized recommendation feed needs a separate Apple Developer token; ' + sourceLabel + ' search is still available.');
        return;
      }

      const response = await fetch('/api/bitconnection/account/providers/apple-music/recommendations', {
        headers: identityHeaders, credentials: 'same-origin', cache: 'no-store'
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Apple Music recommendations could not be loaded.');
      const recommendations = Array.isArray(payload.recommendations) ? payload.recommendations : [];
      setBrowserRecommendations(recommendations);
      void resolveRecommendationVisuals(recommendations, identityHeaders);
      setBrowserAppleConnected(true);
      if (!payload.recommendations?.length) setBrowserMessage('Apple Music did not return any recommendations for this account yet.');
    } catch (error) {
      setBrowserError(error.message || 'Could not load Apple Music recommendations.');
    } finally {
      setBrowserLoading(false);
    }
  }


  async function searchAppleCatalog(event) {
    event.preventDefault();
    const query = appleCatalogQuery.trim();
    if (!query || appleCatalogBusy) return;
    setAppleCatalogBusy(true);
    setAppleCatalogError('');
    setAppleCatalogResults([]);
    try {
      const tracks = await onSearchAppleMusicCatalog(query);
      setAppleCatalogResults(Array.isArray(tracks) ? tracks.slice(0, 25) : []);
      if (!tracks?.length) setAppleCatalogError('No Apple Music catalog songs matched that search.');
    } catch (error) {
      setAppleCatalogError(error.message || 'Apple Music catalog search failed.');
    } finally {
      setAppleCatalogBusy(false);
    }
  }

  function selectedSourceBaseUrl() {
    if (playbackSource === 'cider') {
      const base = String(ciderAddonBaseUrl || '').trim();
      return base.endsWith('/') ? base.slice(0, -1) : base;
    }
    if (playbackSource === 'ccustom') {
      const raw = String(customSourceManifestUrl || '').trim().replace(/\/+$/, '');
      if (!raw) return '';
      try {
        const parsed = new URL(raw);
        if (parsed.pathname.endsWith('/manifest.json')) {
          parsed.pathname = parsed.pathname.slice(0, -'/manifest.json'.length) || '/';
        }
        return parsed.origin + parsed.pathname.replace(/\/$/, '');
      } catch {
        return '';
      }
    }
    return '';
  }

  function normalizeSourceSearchRows(payload) {
    const rows = Array.isArray(payload?.tracks) ? payload.tracks
      : Array.isArray(payload?.results) ? payload.results
        : Array.isArray(payload?.data?.tracks) ? payload.data.tracks : [];
    const text = value => {
      if (typeof value === 'string' || typeof value === 'number') return String(value).trim();
      if (Array.isArray(value)) return value.map(text).filter(Boolean).join(', ');
      if (value && typeof value === 'object') return text(value.name || value.title || value.displayName || value.artistName || '');
      return '';
    };
    return rows.slice(0, 30).map(row => ({
      ...row,
      id: String(row.id || row.trackId || row.track_id || row.catalogId || ''),
      title: text(row.title || row.name || row.trackTitle || row.attributes?.name),
      artist: text(row.artist || row.artistName || row.artists || row.artistNames || row.author || row.attributes?.artistName),
      album: text(row.album || row.albumTitle || row.albumName || row.attributes?.albumName),
      duration: Number(row.duration || row.durationSeconds || row.durationSec || row.durationInSeconds
        || (row.durationInMillis ? row.durationInMillis / 1000 : 0)
        || (row.durationMs ? row.durationMs / 1000 : 0)),
      thumbnailUrl: String(row.thumbnailUrl || row.artworkURL || row.artworkUrl || row.artwork || row.cover
        || row.albumArtworkURL || row.attributes?.artwork?.url || ''),
      audioQuality: String(row.audioQuality || row.quality || ''),
      format: String(row.format || row.codec || row.container || '')
    })).filter(row => row.id && row.title && row.artist);
  }

  async function searchBitMonoCatalog(event) {
    event?.preventDefault?.();
    const query = browserQuery.trim();
    if (!query || browserSearchBusy) return;
    setBrowserSearchBusy(true);
    setBrowserSearchError('');
    setBrowserSearchResults([]);
    try {
      let url;
      let credentials = 'omit';
      let headers = {};
      if (playbackSource === 'bitmono') {
        url = '/bitmono/search?' + new URLSearchParams({ q: query });
        credentials = 'same-origin';
      } else if (playbackSource === 'muzodata') {
        url = '/api/bitconnection/account/providers/muzo-data/search?' + new URLSearchParams({ q: query });
        credentials = 'same-origin';
        headers = browserIdentityHeaders;
      } else if (playbackSource === 'ccustom') {
        if (!selectedSourceBaseUrl()) throw new Error('Add your BitChord addon URL in BitAccount Center first.');
        url = '/api/bitconnection/account/playback-settings/custom-source/search?' + new URLSearchParams({ q: query });
        credentials = 'same-origin';
        headers = browserIdentityHeaders;
      } else {
        const base = selectedSourceBaseUrl();
        if (!base) throw new Error('Cider is not linked in BitAccount Center on this device.');
        if (ciderBridgeState !== 'connected') {
          throw new Error(ciderBridgeMessage || 'Cider is not connected on this device yet.');
        }
        url = base + '/search?' + new URLSearchParams({ q: query });
      }
      const response = await fetch(url, { credentials, headers, cache: 'no-store' });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || payload.error || (playbackSource + ' search is unavailable.'));
      const tracks = playbackSource === 'bitmono'
        ? (Array.isArray(payload.tracks) ? payload.tracks.slice(0, 30) : [])
        : normalizeSourceSearchRows(payload);
      setBrowserSearchResults(tracks);
      if (!tracks.length) setBrowserSearchError('No ' + ({ bitmono: 'BitMono', ccustom: 'CCustom', cider: 'Cider', muzodata: 'Muzo Data' }[playbackSource] || 'audio source') + ' matches were found.');
    } catch (error) {
      setBrowserSearchError(error.message || 'Could not search the selected audio source.');
    } finally {
      setBrowserSearchBusy(false);
    }
  }

  async function prepareBitMonoTrack(track) {
    const id = String(track?.id || '');
    if (!id || id.length > 180) return null;
    if (playbackSource === 'bitmono' && !/^(?:mono_|dzr_)[A-Za-z0-9_-]{1,128}$/.test(id)) return null;
    setBitMonoPrepareBusy(previous => ({ ...previous, [id]: true }));
    setPlaybackMessage('');
    try {
      let payload;
      let credentials = 'omit';
      if (playbackSource === 'bitmono') {
        const response = await fetch('/bitmono/stream/' + encodeURIComponent(id) + '?quality=auto', { credentials: 'same-origin', cache: 'no-store' });
        payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || payload.error || 'BitMono could not prepare this track.');
      } else if (playbackSource === 'muzodata') {
        const response = await fetch('/api/bitconnection/account/providers/muzo-data/stream?' + new URLSearchParams({ id }), {
          credentials: 'same-origin', headers: browserIdentityHeaders, cache: 'no-store'
        });
        payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || payload.error || 'Muzo Data could not prepare this track.');
      } else if (playbackSource === 'ccustom') {
        if (!selectedSourceBaseUrl()) throw new Error('Add your BitChord addon URL in BitAccount Center first.');
        const response = await fetch('/api/bitconnection/account/playback-settings/custom-source/stream?' + new URLSearchParams({ id }), {
          credentials: 'same-origin', headers: browserIdentityHeaders, cache: 'no-store'
        });
        payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || payload.error || 'The BitChord addon could not prepare this track.');
      } else {
        const base = selectedSourceBaseUrl();
        if (!base) throw new Error('The selected source is not configured in BitAccount Center.');
        if (ciderBridgeState !== 'connected') throw new Error(ciderBridgeMessage || 'Cider is not connected on this device yet.');
        credentials = 'same-origin';
        const response = await fetch(base + '/stream/' + encodeURIComponent(id) + '?quality=high', { credentials, cache: 'no-store' });
        payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || payload.error || 'The selected add-on could not prepare this track.');
      }
      const serverProxiedSource = ['bitmono', 'muzodata', 'ccustom'].includes(playbackSource);
      const resolved = new URL(payload.url || payload.streamUrl || '', serverProxiedSource ? window.location.origin : selectedSourceBaseUrl() + '/');
      if (playbackSource === 'bitmono' && !resolved.pathname.startsWith('/bitmono/audio/')) throw new Error('BitMono returned an invalid audio cache URL.');
      if (playbackSource === 'muzodata' && !resolved.pathname.startsWith('/api/bitconnection/account/providers/muzo-data/audio/')) throw new Error('Muzo Data returned an invalid audio URL.');
      if (playbackSource === 'ccustom') {
        const directManifest = ['hls', 'dash'].includes(String(payload.manifest || '').toLowerCase());
        if (directManifest) {
          if (resolved.protocol !== 'https:') throw new Error('The BitChord addon returned an insecure media manifest URL.');
        } else if (resolved.origin !== window.location.origin
          || !resolved.pathname.startsWith('/api/bitconnection/account/playback-settings/custom-source/audio/')) {
          throw new Error('The BitChord addon returned an invalid proxied audio URL.');
        }
      }
      if (!serverProxiedSource && resolved.protocol !== 'https:') throw new Error('The selected source returned an insecure stream URL.');
      const stream = {
        url: ['bitmono', 'muzodata', 'ccustom'].includes(playbackSource) && resolved.origin === window.location.origin
          ? resolved.pathname + resolved.search
          : resolved.href,
        track: {
          trackId: id,
          title: String(track.title || track.name || '').slice(0, 180),
          artist: String(track.artist || track.artistName || '').slice(0, 180),
          durationSeconds: Number(track.duration || track.durationSeconds || (track.durationInMillis ? track.durationInMillis / 1000 : 0)),
          thumbnailUrl: String(track.artworkURL || track.thumbnailUrl || track.artworkUrl || track.artwork || ''),
          audioQuality: String(payload.audioQuality || payload.quality || track.audioQuality || track.quality || ''),
          ...( /^[0-9]{1,20}$/.test(String(track.appleMusicSongId || '')) ? { appleMusicSongId: String(track.appleMusicSongId) } : {}),
          ...( /^[a-z]{2}$/.test(String(track.appleMusicStorefront || '').toLowerCase()) ? { appleMusicStorefront: String(track.appleMusicStorefront).toLowerCase() } : {})
        },
        format: String(payload.format || track.format || ''),
        quality: String(payload.audioQuality || payload.quality || track.audioQuality || ''),
        mimeType: String(payload.mimeType || payload.contentType || track.mimeType
          || (String(payload.manifest || '').toLowerCase() === 'dash' ? 'application/dash+xml'
            : (String(payload.manifest || '').toLowerCase() === 'hls' ? 'application/vnd.apple.mpegurl' : '')))
      };
      if (!stream.track.title || !stream.track.artist || !Number.isFinite(stream.track.durationSeconds) || stream.track.durationSeconds <= 0) throw new Error('The selected source returned incomplete track metadata.');
      setBitMonoPrepared(previous => ({ ...previous, [id]: stream }));
      setPlaybackMessage(({ bitmono: 'BitMono', ccustom: 'CCustom', cider: 'Cider', muzodata: 'Muzo Data' }[playbackSource]) + ' audio is prepared and ready for the host.');
      return stream;
    } catch (error) {
      setPlaybackMessage(error.message || 'Could not prepare this track.');
      return null;
    } finally {
      setBitMonoPrepareBusy(previous => ({ ...previous, [id]: false }));
    }
  }

    async function addBitMonoTrackToQueue(track) {
    const durationSeconds = Number(track.duration || track.durationSeconds || 0);
    try {
      await session.updateQueue({
        action: 'add',
        track: {
          source: playbackSource,
          id: track.id,
          title: track.title,
          artist: track.artist,
          durationSeconds,
          artworkURL: track.artworkURL || track.thumbnailUrl || '',
          audioQuality: track.audioQuality || track.quality || '',
          ...( /^[0-9]{1,20}$/.test(String(track.appleMusicSongId || '')) ? { appleMusicSongId: String(track.appleMusicSongId) } : {}),
          ...( /^[a-z]{2}$/.test(String(track.appleMusicStorefront || '').toLowerCase()) ? { appleMusicStorefront: String(track.appleMusicStorefront).toLowerCase() } : {})
        }
      });
      await refreshState();
      setPlaybackMessage('Added to the shared queue.');
    } catch (error) {
      setPlaybackMessage(error.message || 'Could not add that ' + sourceLabel + ' track to the queue.');
    }
  }


  async function startPreparedBitMonoTrack(track, preparedOverride = null) {
    const prepared = preparedOverride || bitMonoPrepared[String(track.id || '')];
    if (!prepared) return;
    if (!isHost) { setPlaybackMessage('Only the host can start the selected audio source for everyone.'); return; }
    try {
      setQueueBusy(true);
      await onPlayPartySourceTrack(prepared.track, prepared.url, prepared.mimeType, playbackSource);
      setPlaybackMessage(({ bitmono: 'BitMono', ccustom: 'CCustom', cider: 'Cider', muzodata: 'Muzo Data' }[playbackSource]) + ' is now playing for the party.');
    } catch (error) {
      setPlaybackMessage(error.message || 'Could not start ' + sourceLabel + ' playback.');
    } finally { setQueueBusy(false); }
  }

  function openBrowser() {
    setBrowserOpen(true);
    void loadAppleMusicBrowser();
  }

  async function searchRecommendationInBitMono(item, options = {}) {
    const key = String(item?.id || item?.title || '').slice(0, 180);
    if (!key) return [];
    setBitMonoLoading(previous => ({ ...previous, [key]: true }));
    if (!options.silent) setBitMonoSearches(previous => ({ ...previous, [key]: null }));
    try {
      const query = [item.title, item.artist].filter(Boolean).join(' ').trim();
      if (!query) throw new Error('This recommendation is missing a title or artist.');
      let url, credentials = 'omit';
      let headers = {};
      if (playbackSource === 'bitmono') {
        url = '/bitmono/search?' + new URLSearchParams({ q: query });
        credentials = 'same-origin';
      } else if (playbackSource === 'muzodata') {
        url = '/api/bitconnection/account/providers/muzo-data/search?' + new URLSearchParams({ q: query });
        credentials = 'same-origin';
        headers = browserIdentityHeaders;
      } else if (playbackSource === 'ccustom') {
        if (!selectedSourceBaseUrl()) throw new Error('The selected BitChord addon is not configured in BitAccount Center.');
        url = '/api/bitconnection/account/playback-settings/custom-source/search?' + new URLSearchParams({
          q: query,
          title: String(item.title || item.name || ''),
          artist: String(item.artist || item.artistName || '')
        });
        credentials = 'same-origin';
        headers = browserIdentityHeaders;
      } else {
        const base = selectedSourceBaseUrl();
        if (!base) throw new Error('The selected source is not configured in BitAccount Center.');
        if (ciderBridgeState !== 'connected') throw new Error(ciderBridgeMessage || 'Cider is not connected on this device yet.');
        let sourceHost = '';
        try { sourceHost = new URL(base).hostname.toLowerCase(); } catch { /* selected source URL was validated in BitAccount Center */ }
        url = sourceHost === 'bitchord.confih.tech'
          ? '/api/bitconnection/source-search?' + new URLSearchParams({ q: query })
          : base + '/search?' + new URLSearchParams({ q: query });
        credentials = 'same-origin';
      }
      const response = await fetch(url, { credentials, headers, cache: 'no-store' });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || payload.error || (sourceLabel + ' search is unavailable.'));
      let tracks = playbackSource === 'bitmono' ? (Array.isArray(payload.tracks) ? payload.tracks : []) : normalizeSourceSearchRows(payload);
      if (playbackSource === 'ccustom') {
        tracks = rankCustomAddonRecommendationTracks(tracks, item);
        const titleQuery = String(item.title || item.name || '').trim();
        // BitChord's own TrackMatcher asks title+artist first, then title-only
        // when the combined search did not produce a valid recording match.
        if (!tracks.length && titleQuery
          && normalizeMusicMatchText(titleQuery) !== normalizeMusicMatchText(query)) {
          try {
            const retryUrl = '/api/bitconnection/account/playback-settings/custom-source/search?' + new URLSearchParams({
              q: titleQuery,
              title: titleQuery,
              artist: String(item.artist || item.artistName || '')
            });
            const retryResponse = await fetch(retryUrl, {
              credentials: 'same-origin', headers: browserIdentityHeaders, cache: 'no-store'
            });
            if (retryResponse.ok) {
              const retryPayload = await retryResponse.json().catch(() => ({}));
              tracks = rankCustomAddonRecommendationTracks(normalizeSourceSearchRows(retryPayload), item);
            }
          } catch {
            // The first search already failed identity matching; keep it a
            // miss rather than selecting an unverified first result.
          }
        }
      }
      const appleMusicSongId = item.type === 'songs' || item.type === 'song'
        ? (/^[0-9]{1,20}$/.test(String(item.id || '')) ? String(item.id) : '') : '';
      const appleMusicStorefront = storefrontFromAppleUrl(item.url);
      const recommendationArtwork = String(item.artworkURL || item.artwork || item.image || item.cover || '');
      const recommendationDuration = Number(item.durationSeconds || item.duration || item.attributes?.durationInMillis / 1000 || 0);
      const matchedTracks = tracks.map(track => ({
        ...track,
        title: track.title || String(item.title || item.name || ''),
        artist: track.artist || String(item.artist || item.artistName || ''),
        album: track.album || String(item.album || item.albumName || ''),
        duration: Number(track.duration || track.durationSeconds || recommendationDuration),
        durationSeconds: Number(track.durationSeconds || track.duration || recommendationDuration),
        artworkURL: track.artworkURL || track.thumbnailUrl || recommendationArtwork,
        thumbnailUrl: track.thumbnailUrl || track.artworkURL || recommendationArtwork,
        ...(appleMusicSongId ? { appleMusicSongId, appleMusicStorefront } : {})
      }));
      if (!options.silent) {
        setBitMonoSearches(previous => ({ ...previous, [key]: { tracks: matchedTracks, error: '' } }));
        setBrowserQuery(query);
        setBrowserSearchResults(matchedTracks);
        setBrowserSearchError(matchedTracks.length ? '' : 'No ' + sourceLabel + ' matches were found for this recommendation.');
      }
      return matchedTracks;
    } catch (error) {
      if (!options.silent) setBitMonoSearches(previous => ({ ...previous, [key]: { tracks: [], error: error.message || sourceLabel + ' search failed.' } }));
      else setPlaybackMessage(error.message || sourceLabel + ' search failed.');
      return [];
    } finally { setBitMonoLoading(previous => ({ ...previous, [key]: false })); }
  }

  function openBrowserRelease(item, event) {
    const panelRect = browserPanelRef.current?.getBoundingClientRect?.();
    const coverRect = event?.currentTarget?.getBoundingClientRect?.();
    const compactLayout = typeof window !== 'undefined' && window.matchMedia('(max-width:760px)').matches;
    const viewPadding = compactLayout ? 15 : Math.min(34, Math.max(18, (panelRect?.width || 900) * .021));
    const targetLeft = viewPadding + (compactLayout ? 6 : 24);
    const targetTop = viewPadding + (compactLayout ? 36 : 20);
    const targetSize = compactLayout
      ? (window.innerWidth <= 420 ? 104 : Math.min(154, Math.max(116, window.innerWidth * .3)))
      : Math.min(232, Math.max(176, window.innerWidth * .2));
    const sourceLeft = coverRect && panelRect ? coverRect.left - panelRect.left : targetLeft;
    const sourceTop = coverRect && panelRect ? coverRect.top - panelRect.top : targetTop;
    const sourceWidth = coverRect?.width || targetSize, sourceHeight = coverRect?.height || sourceWidth;
    const origin = {
      x: coverRect && panelRect ? coverRect.left + sourceWidth / 2 - panelRect.left : targetLeft + targetSize / 2,
      y: coverRect && panelRect ? coverRect.top + sourceHeight / 2 - panelRect.top : targetTop + targetSize / 2,
      fromX: sourceLeft - targetLeft, fromY: sourceTop - targetTop, scale: sourceWidth / targetSize,
      radius: sourceWidth / 2
    };
    const rawType = String(item?.type || '').toLowerCase();
    const type = rawType === 'album' || rawType === 'albums' ? 'albums' : 'songs';
    const selected = { ...item, type, storefront: storefrontFromAppleUrl(item?.url) };
    setBrowserSelectedRelease(selected);
    setBrowserReleaseData(null);
    setBrowserReleaseTracks([]);
    setBrowserReleaseError('');
    setBrowserReleaseOrigin(origin);
    setBrowserReleaseVisible(false);
    setBrowserReleaseLoading(true);
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => setBrowserReleaseVisible(true)));
    (async () => {
      try {
        const query = new URLSearchParams({ id: String(item?.id || ''), type, storefront: selected.storefront });
        const response = await fetch('/api/bitconnection/account/providers/apple-music/catalog-item?' + query, {
          headers: browserIdentityHeaders, credentials: 'same-origin', cache: 'no-store'
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || 'Apple Music could not load this release.');
        setBrowserReleaseData(payload.release || selected);
        setBrowserReleaseTracks(Array.isArray(payload.tracks) ? payload.tracks : []);
      } catch (error) {
        const fallback = type === 'songs' ? [{
          ...selected, appleMusicSongId: String(selected.id || ''),
          appleMusicStorefront: selected.storefront, durationSeconds: Number(selected.durationSeconds || 0)
        }] : [];
        setBrowserReleaseData(selected);
        setBrowserReleaseTracks(fallback);
        setBrowserReleaseError(error.message || 'The Apple Music tracklist could not be loaded.');
      } finally { setBrowserReleaseLoading(false); }
    })();
  }

  async function playBrowserTrack(track) {
    if (!isHost) { setPlaybackMessage('Only the host can start a selected Browser track for everyone.'); return; }
    setBrowserOpen(false);
    setBrowserSelectedRelease(null);
    try {
      const matches = await searchRecommendationInBitMono(track, { silent: true });
      if (!matches.length) throw new Error('No ' + sourceLabel + ' match was found for this Apple Music song.');
      const prepared = await prepareBitMonoTrack(matches[0]);
      if (!prepared) throw new Error('The selected ' + sourceLabel + ' track could not be prepared.');
      await startPreparedBitMonoTrack(matches[0], prepared);
    } catch (error) { setPlaybackMessage(error.message || 'Could not load the selected Browser track.'); }
  }

  async function playBrowserRelease(mode = 'play') {
    if (!isHost) { setPlaybackMessage('Only the host can start a selected Browser release for everyone.'); return; }
    const appleTracks = [...browserReleaseTracks];
    if (!appleTracks.length) return;
    if (mode === 'shuffle') appleTracks.sort(() => Math.random() - .5);
    setBrowserOpen(false);
    setBrowserSelectedRelease(null);
    try {
      const resolvedTracks = [];
      for (const appleTrack of appleTracks) {
        const matches = await searchRecommendationInBitMono(appleTrack, { silent: true });
        if (matches.length) resolvedTracks.push(matches[0]);
      }
      if (!resolvedTracks.length) throw new Error('No ' + sourceLabel + ' matches were found for this Apple Music release.');
      const prepared = await prepareBitMonoTrack(resolvedTracks[0]);
      if (!prepared) throw new Error('The first ' + sourceLabel + ' match could not be prepared.');
      await startPreparedBitMonoTrack(resolvedTracks[0], prepared);
      for (const queuedTrack of resolvedTracks.slice(1)) {
        try {
          await session.updateQueue({
            action: 'add',
            track: {
              source: playbackSource, id: queuedTrack.id, title: queuedTrack.title, artist: queuedTrack.artist,
              durationSeconds: Number(queuedTrack.duration || queuedTrack.durationSeconds || 0),
              artworkURL: queuedTrack.artworkURL || queuedTrack.thumbnailUrl || queuedTrack.artworkUrl || '',
              audioQuality: queuedTrack.audioQuality || queuedTrack.quality || '',
              ...( /^[0-9]{1,20}$/.test(String(queuedTrack.appleMusicSongId || '')) ? { appleMusicSongId: String(queuedTrack.appleMusicSongId) } : {}),
              ...( /^[a-z]{2}$/.test(String(queuedTrack.appleMusicStorefront || '').toLowerCase()) ? { appleMusicStorefront: String(queuedTrack.appleMusicStorefront).toLowerCase() } : {})
            }
          });
        } catch { /* Keep the first song playing if the remaining queue cannot be added. */ }
      }
      await refreshState();
    } catch (error) { setPlaybackMessage(error.message || 'Could not start the selected Apple Music release.'); }
  }

  async function addSelectedReleaseToLibrary() {
    const release = browserReleaseData || browserSelectedRelease;
    if (!release || !/^[0-9]{1,20}$/.test(String(release.id || '')) || browserLibraryBusy) return;
    setBrowserLibraryBusy(true);
    try {
      const csrfResponse = await fetch('/api/bitconnection/account', {
        headers: browserIdentityHeaders, credentials: 'same-origin', cache: 'no-store'
      });
      const csrfPayload = await csrfResponse.json().catch(() => ({}));
      if (!csrfResponse.ok || !csrfPayload.csrfToken) throw new Error(csrfPayload.message || 'Could not authorize the Apple Music library action.');
      const response = await fetch('/api/bitconnection/account/providers/apple-music/library', {
        method: 'POST',
        headers: { ...browserIdentityHeaders, 'Content-Type': 'application/json', 'X-BitConnection-CSRF': csrfPayload.csrfToken },
        credentials: 'same-origin', cache: 'no-store',
        body: JSON.stringify({
          id: String(release.id),
          type: release.type === 'albums' || release.type === 'album' ? 'albums' : 'songs',
          storefront: release.storefront || storefrontFromAppleUrl(release.url)
        })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Apple Music could not add this release to your library.');
      setBrowserReleaseData(previous => previous ? { ...previous, inLibrary: true } : previous);
      setPlaybackMessage('Added to your Apple Music library.');
    } catch (error) { setBrowserReleaseError(error.message || 'Could not add this release to your Apple Music library.'); }
    finally { setBrowserLibraryBusy(false); }
  }

  const lyrics = appleMusicLyrics.length
    ? appleMusicLyrics
    : Array.isArray(roomState?.lyrics?.lines) ? roomState.lyrics.lines : [];
  const appleTimedLineIndex = appleMusicLyrics.findIndex(line => (
    progressSeconds >= Number(line.startSeconds || 0)
    && progressSeconds < Number(line.endSeconds || Number.MAX_SAFE_INTEGER)
  ));
  const currentLyricIndex = appleMusicLyrics.length
    ? appleTimedLineIndex >= 0 ? appleTimedLineIndex
      : progressSeconds >= Number(appleMusicLyrics[appleMusicLyrics.length - 1]?.startSeconds || 0)
        ? appleMusicLyrics.length - 1 : -1
    : Number.isInteger(roomState?.lyrics?.currentIndex) ? roomState.lyrics.currentIndex : -1;

  return (
    <main className="bc-party-room" data-role={isHost ? 'host' : 'guest'}>
      <section className="bc-party-playback-panel" aria-label="Playback">
        <div className={'bc-party-artwork-wrap' + (!art ? ' is-empty' : '')}>
          {art ? <img className="bc-party-artwork" src={art} alt={track?.title ? 'Album artwork for ' + track.title : 'Album artwork'} /> : <div className="bc-party-artwork bc-party-artwork-empty"><Icon name="waveform" size={52}/></div>}
        </div>
        <div className="bc-party-track-copy">
          <strong title={track?.title || ''}>{track?.title || 'Waiting for the next track'}</strong>
          <span title={track?.artist || ''}>{track?.artist || 'Your party soundtrack starts here'}</span>
        </div>
        <div className="bc-party-timeline">
          <input
            type="range"
            min="0"
            max={Math.max(duration, 1)}
            value={Math.min(progressSeconds, Math.max(duration, 1))}
            onChange={event => setProgressSeconds(Number(event.target.value))}
            onPointerUp={() => void seekTo(progressSeconds)}
            onKeyUp={() => void seekTo(progressSeconds)}
            aria-label="Playback position"
            disabled={!duration || track?.source === 'apple-music'}
          />
          <div><span>{formatTime(progressSeconds)}</span><span>{formatTime(duration)}</span></div>
        </div>
        {track?.source === 'apple-music' ? (
          <div className="bc-party-quality bc-party-quality-apple" aria-label="Apple Music audio formats available for this song">
            <span className="bc-party-quality-caption">AVAILABLE FORMATS</span>
            {track.audioVariants?.length
              ? track.audioVariants.map(variant => <span className="bc-party-format-chip" key={variant}>{APPLE_AUDIO_VARIANT_LABELS[variant] || variant}</span>)
              : <span className="bc-party-quality-note">Apple did not return format availability for this track.</span>}
            <span className="bc-party-quality-note">Apple selects the active format using its playback settings, device support and network conditions.</span>
          </div>
        ) : (
          quality?.src && <div className="bc-party-quality" aria-label={quality.label || 'Source audio format'}><img src={quality.src} alt={quality.label || ''} title={quality.label || ''}/></div>
        )}
        <div className="bc-party-transport-controls">
          <button type="button" onClick={() => void runPlaybackAction('previous')} disabled={!allowPlayback || track?.source === 'apple-music'} aria-label="Previous track" title="Previous track"><Icon name="previous" size={23}/></button>
          <button className="bc-party-play-toggle" type="button" onClick={() => void runPlaybackAction('toggle')} disabled={!allowPlayback || (track?.source === 'apple-music' && (!isHost || track?.playbackMode === 'embed'))} aria-label={isPlaying ? 'Pause' : 'Play'} title={isPlaying ? 'Pause' : 'Play'}><Icon name={isPlaying ? 'pause' : 'play'} size={25}/></button>
          <button type="button" onClick={() => void runPlaybackAction('next')} disabled={!allowPlayback || (track?.source === 'apple-music' && (!isHost || track?.playbackMode === 'embed'))} aria-label="Next track" title="Next track"><Icon name="next" size={23}/></button>
        </div>
        <div className="bc-party-volume">
          <Icon name="volume" size={17}/>
          <input type="range" min="0" max="1" step="0.01" value={volume} onChange={event => setVolume(Number(event.target.value))} aria-label="Volume" disabled={isHost && track?.playbackMode === 'embed'}/> 
          <span>{Math.round(volume * 100)}%</span>
        </div>
        {audioBlocked && !isHost && <button className="bc-party-resume-audio" type="button" onClick={onResumeAudio}>Tap to enable party audio</button>}
        {playbackMessage && <div className="bc-party-inline-status" role="status">{playbackMessage}</div>}
      </section>

      <section className="bc-party-content-panel" aria-label="Party content">
        <header className="bc-party-content-heading">
          <div>
            <h1>{roomName}</h1>
          </div>
          <div className="bc-party-header-actions">
            <div className="bc-party-member-count"><span/>{participants.length} members</div>
          </div>
        </header>

  

        <div className={'bc-party-tab-content is-' + activeTab}>
          {activeTab === 'lyrics' && (
            <section className="bc-party-lyrics" aria-label="Lyrics">
              {lyrics.length ? (
                <div className="bc-party-lyrics-list">
                  {lyrics.map((line, index) => (
                    <p key={line.id || index} className={index === currentLyricIndex ? 'is-current' : index < currentLyricIndex ? 'is-past' : ''}>{line.text || line}</p>
                  ))}
                </div>
              ) : (
                <div className="bc-party-lyrics-empty">
                  <Icon name="waveform" size={40}/>
                  <strong>{appleMusicLyricsLoading ? 'Fetching Apple Music TTML lyrics…' : appleMusicLyricsError && appleMusicSongId ? 'Apple Music lyrics unavailable' : 'Lyrics will appear here'}</strong>
                  <span>{appleMusicLyricsLoading ? 'Checking the connected subscriber token for word- and line-timed lyrics.' : appleMusicLyricsError && appleMusicSongId ? appleMusicLyricsError : appleMusicSongId ? 'Apple Music did not return timed lyrics for this track.' : 'Connect BitChord’s synchronized lyrics feed or play a matched Apple Music recommendation to load subscriber-backed TTML.'}</span>
                </div>
              )}
            </section>
          )}

          {activeTab === 'room' && (
            <>
              <section className="bc-party-room-details" aria-label="Room details">
                <div className="bc-party-room-code-layout">
                  <article className="bc-party-room-code-card">
                    <span>BITCHORD ROOM CODE</span>
                    <strong>{bitChordRoomCode || 'Unavailable'}</strong>
                    {bitChordRoomCode && (
                      <button type="button" onClick={() => navigator.clipboard?.writeText(bitChordRoomCode).catch(() => {})}>
                        <Icon name="copy" size={13}/>Copy code
                      </button>
                    )}
                    <small>Enter this code in BitChord.</small>
                  </article>
                  <div className="bc-party-room-qr-center">
                    {bitChordRoomCode
                      ? <PartyQrCode value={bitChordRoomCode}/>
                      : <div className="bc-party-qr-fallback"><span>QR unavailable</span><strong>No room code</strong></div>}
                    <span>SCAN TO JOIN</span>
                  </div>
                </div>
              </section>
              <section className="bc-party-room-members" aria-label="People in this room">
                <div className="bc-party-room-section-heading">
                  <div><span>IN THIS ROOM</span><strong>People</strong></div>
                  <small>{participants.length} / {room?.partySize || roomState?.room?.partySize || '—'}</small>
                </div>
                <div className="bc-party-members">
                  {participants.map(person => (
                    <article className="bc-party-member-card" key={person.participantId}>
                      <div className="bc-party-avatar">{avatarFor(person)}</div>
                      <div className="bc-party-member-copy"><strong>{person.username}</strong><span>{person.role === 'host' ? 'Host' : person.status === 'connected' ? 'Listening now' : 'Reconnecting'}{person.participantId === currentId ? ' · You' : ''}</span></div>
                      {person.role === 'host' && <span className="bc-party-host-badge"><Icon name="crown" size={13}/>HOST</span>}
                      {isHost && person.participantId !== currentId && person.role !== 'host' && (
                        <div className="bc-party-member-actions">
                          <button type="button" onClick={() => void moderateMember(person, 'promote')} disabled={Boolean(memberBusy)} title="Promote to host"><Icon name="crown" size={15}/></button>
                          <button type="button" onClick={() => void moderateMember(person, 'kick')} disabled={Boolean(memberBusy)} title="Kick from party">Kick</button>
                          <button type="button" onClick={() => void moderateMember(person, 'ban')} disabled={Boolean(memberBusy) || !person.canBan} title={person.canBan ? 'Ban from party' : 'A persistent ban needs this member to sign in'}>Ban</button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'queue' && (
            <section className="bc-party-queue" aria-label="Queue">
              <div className="bc-party-queue-actions">
                <button type="button" className={queueSettings.loop ? 'is-active' : ''} onClick={() => void updateQueueSettings({ loop: !queueSettings.loop })} disabled={queueBusy} aria-pressed={Boolean(queueSettings.loop)}><Icon name="repeat" size={17}/>Loop</button>
                <button type="button" className={queueSettings.shuffle ? 'is-active' : ''} onClick={() => void updateQueueSettings({ shuffle: !queueSettings.shuffle })} disabled={queueBusy} aria-pressed={Boolean(queueSettings.shuffle)}><Icon name="shuffle" size={17}/>Shuffle</button>
                <button type="button" className="is-automix" disabled title="Server-side ONNX AutoMix is not installed on this deployment"><Icon name="waveform" size={17}/>AutoMix <small>Unavailable</small></button>
              </div>
              <div className="bc-party-queue-list">
                {queue.length ? queue.map((item, index) => {
                  const addedBy = membersById.get(item.addedByParticipantId);
                  const image = trackArtwork(item);
                  return (
                    <article className="bc-party-queue-card" key={item.queueItemId} draggable={allowQueue && !queueBusy} onDragStart={() => { draggedQueueIdRef.current = item.queueItemId; }} onDragOver={event => event.preventDefault()} onDrop={() => handleQueueDrop(item.queueItemId)}>
                      <div className="bc-party-queue-cover">
                        {image ? <img src={image} alt=""/> : <Icon name="waveform" size={22}/>}
                        <span className="bc-party-queue-added-by">{avatarFor(addedBy)}</span>
                      </div>
                      <div className="bc-party-queue-copy"><strong>{item.title}</strong><span>{item.artist}</span><small>Added by {addedBy?.username || 'a party member'}</small></div>
                      {allowQueue && <button className="bc-party-queue-remove" type="button" onClick={() => void removeQueueItem(item.queueItemId)} aria-label={'Remove ' + item.title} title="Remove from queue"><Icon name="close" size={16}/></button>}
                      <button className="bc-party-queue-grip" type="button" disabled={!allowQueue || queueBusy} aria-label={'Queue position ' + (index + 1)} title="Drag this song to change its position"><Icon name="grip" size={23}/></button>
                    </article>
                  );
                }) : <div className="bc-party-queue-empty"><Icon name="waveform" size={34}/><strong>Nothing queued yet</strong><span>Add songs from BitChord Web to build the party queue.</span></div>}
              </div>
              <p className="bc-party-small-note">{allowQueue ? 'Drag a song card to change its position.' : 'The host controls this queue.'}</p>
            </section>
          )}

          {activeTab === 'chat' && (
            <section className="bc-party-chat">
              <div className="bc-party-chat-messages" aria-live="polite">
                {chat.length ? chat.map(message => (
                  <article className={'bc-party-chat-message' + (message.participantId === currentId ? ' is-own' : '')} key={message.messageId}>
                    <div className="bc-party-avatar">{avatarFor({ username: message.username, avatarDataUrl: message.avatarDataUrl })}</div>
                    <div className="bc-party-chat-message-body">
                      <div className="bc-party-chat-meta"><strong>{message.username}</strong><time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time></div>
                      {message.text && <p>{message.text}</p>}
                      {message.imageDataUrl && <img className="bc-party-chat-image" src={message.imageDataUrl} alt="Image shared in party chat"/>}
                      {message.imageUrl && <img className="bc-party-chat-image" src={message.imageUrl} alt={message.imageType === 'gif' ? 'GIF shared in party chat' : 'Image shared in party chat'}/>}
                    </div>
                  </article>
                )) : <div className="bc-party-chat-empty">The room is quiet. Start the conversation.</div>}
                <div ref={chatEndRef}/>
              </div>
              {chatError && <div className="bc-party-chat-error" role="alert">{chatError}</div>}
              {selectedImage && <div className="bc-party-image-preview"><img src={selectedImage} alt="Ready to send"/><button type="button" onClick={() => setSelectedImage(null)} aria-label="Remove selected image"><Icon name="close" size={15}/></button></div>}
              <form className="bc-party-composer" onSubmit={event => { event.preventDefault(); void sendMessage({ text: draft, ...(selectedImage ? { imageDataUrl: selectedImage } : {}) }); }}>
                <textarea ref={composerRef} value={draft} onChange={event => setDraft(event.target.value)} rows="1" maxLength="1000" placeholder="Message the party…" aria-label="Message the party"/>
                <div className="bc-party-composer-tools">
                  <div>
                    <button type="button" onClick={() => { setGifOpen(true); setGifError(''); }} aria-label="Choose a GIF" title="GIF"><Icon name="gif" size={19}/></button>
                    <label className="bc-party-file-button" aria-label="Attach an image" title="Image only"><Icon name="image" size={18}/><input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseChatImage}/></label>
                    <button type="button" onClick={startVoiceTranscription} className={isRecording ? 'is-recording' : ''} aria-label="Transcribe voice to text" title={transcriptionSupported ? 'Voice to text' : 'Voice transcription unavailable'}><Icon name="mic" size={18}/></button>
                  </div>
                  <button className="bc-party-send" type="submit" disabled={chatBusy || (!draft.trim() && !selectedImage)} aria-label="Send message"><Icon name="send" size={17}/></button>
                </div>
              </form>
              <div className="bc-party-composer-footnote">{isRecording ? 'Listening… speak your message' : 'Images only · Voice is transcribed into editable text'}</div>

              {gifOpen && createPortal(
                <div className="bc-party-gif-overlay" role="dialog" aria-modal="true" aria-label="GIF picker">
                  <div className="bc-party-gif-picker">
                    <div className="bc-party-gif-heading"><strong>Find a GIF</strong><button type="button" onClick={() => setGifOpen(false)} aria-label="Close GIF picker"><Icon name="close"/></button></div>
                    <form className="bc-party-gif-search" onSubmit={searchGifs}><input value={gifQuery} onChange={event => setGifQuery(event.target.value)} placeholder="Search GIFs"/><button type="submit" disabled={gifLoading}>{gifLoading ? 'Searching…' : 'Search'}</button></form>
                    {gifError && <p className="bc-party-chat-error">{gifError}</p>}
                    <div className="bc-party-gif-results">
                      {gifResults.map(gif => <button type="button" key={gif.id} onClick={() => void pickGif(gif)}><img src={gif.preview} alt="Choose GIF"/></button>)}
                    </div>
                    <small>Powered by GIPHY</small>
                  </div>
                </div>,
                document.body
              )}
            </section>
          )}

        </div>

        <nav className="bc-party-tab-bar" aria-label="Party sections">
          {[
            { id: 'lyrics', label: 'Lyrics', symbol: '≋' },
            { id: 'queue', label: 'Queue', symbol: '☷' },
            { id: 'room', label: 'Room', symbol: '▤' },
            { id: 'chat', label: 'Chat', symbol: '◌' },
            { id: 'leave', label: 'Leave', symbol: '↗' }
          ].map(tab => {
            const isLeave = tab.id === 'leave';
            const leaveLabel = isHost && participants.length <= 1 ? 'End party' : 'Leave party';
            return (
              <button
                type="button"
                key={tab.id}
                className={(activeTab === tab.id ? 'is-active ' : '') + (isLeave ? 'is-leave' : '')}
                onClick={() => isLeave ? void onLeave() : setActiveTab(tab.id)}
                aria-current={!isLeave && activeTab === tab.id ? 'page' : undefined}
                aria-label={isLeave ? leaveLabel : tab.label}
                title={isLeave ? leaveLabel : tab.label}
              >
                <span>{tab.symbol}</span>{isLeave ? leaveLabel : tab.label}{tab.id === 'chat' && chat.length > 0 ? <small>{chat.length > 99 ? '99+' : chat.length}</small> : null}
              </button>
            );
          })}
        </nav>
      </section>

      {createPortal(
        <button className="bc-party-browser-button" type="button" onClick={openBrowser} aria-haspopup="dialog" aria-expanded={browserOpen}>
          <Icon name="browser" size={18}/><span>Browser</span>
        </button>,
        document.body
      )}
      {browserOpen && createPortal(
        <div className="bc-party-browser-overlay" role="dialog" aria-modal="true" aria-label="Party Audio Browser" onMouseDown={event => { if (event.target === event.currentTarget) setBrowserOpen(false); }}>
          <section className="bc-party-browser-panel" ref={browserPanelRef}>
            <div className={'bc-party-browser-browsing' + (browserSelectedRelease ? ' is-exiting' : '')}>
            <header className="bc-party-browser-heading">
              <div>
                <h2>Browse</h2>
              </div>
              <button type="button" onClick={() => setBrowserOpen(false)} aria-label="Close Browser"><Icon name="close" size={20}/></button>
            </header>
            <form className="bc-party-browser-search" onSubmit={searchAppleCatalog}>
              <Icon name="music" size={17}/>
              <input value={appleCatalogQuery} onChange={event => setAppleCatalogQuery(event.target.value)} placeholder="Search the Apple Music catalog…" aria-label="Search Apple Music catalog"/>
              <button type="submit" disabled={appleCatalogBusy || !appleCatalogQuery.trim()}>{appleCatalogBusy ? 'Searching…' : 'Search Apple Music'}</button>
            </form>
            {appleCatalogResults.length > 0 && appleCatalogResults.some(item => item.audioVariants?.length) && (
              <div className="bc-party-browser-format-filter">
                <label htmlFor="bc-apple-format-filter">FILTER BY AVAILABLE FORMAT</label>
                <select id="bc-apple-format-filter" value={appleCatalogFormatFilter} onChange={event => setAppleCatalogFormatFilter(event.target.value)}>
                  <option value="all">All formats</option>
                  <option value="dolby-atmos">Dolby Atmos</option>
                  <option value="hi-res-lossless">Hi-Res Lossless</option>
                  <option value="lossless">Lossless</option>
                  <option value="dolby-audio">Dolby Audio</option>
                </select>
                <small>Filters by Apple's reported track availability, not the active stream format.</small>
              </div>
            )}
            {(appleCatalogResults.length > 0 || appleCatalogError) && (
              <section className="bc-party-browser-section bc-party-browser-search-section">
                <div className="bc-party-browser-section-heading"><h3>Search Results</h3><small>{filteredAppleCatalogResults.length} results</small></div>
                {appleCatalogError && <p className="bc-party-browser-empty-copy">{appleCatalogError}</p>}
                {appleCatalogResults.length > 0 && filteredAppleCatalogResults.length === 0 && <p className="bc-party-browser-empty-copy">No Apple Music results offer this format.</p>}
                <div className="bc-party-browser-cover-grid">
                  {filteredAppleCatalogResults.map(item => {
                    const id = String(item.id || '');
                    const bloomKey = 'search:' + id;
                    return (
                      <button className="bc-party-browser-cover-tile" type="button" key={id} style={{ '--bc-party-bloom': browserBloomColors[bloomKey] || 'rgba(222, 104, 150, .88)' }} onClick={event => openBrowserRelease(item, event)} aria-label={'View ' + item.title + ' by ' + item.artist}>
                        {item.artworkUrl ? <img src={item.artworkUrl.replace('{w}', '600').replace('{h}', '600')} alt="" loading="lazy" crossOrigin="anonymous" onLoad={event => captureBrowserArtworkBloom(bloomKey, event)}/> : <span className="bc-party-browser-cover-placeholder"><Icon name="music" size={24}/></span>}
                        <span className="bc-party-browser-cover-bloom"><strong>{item.title}</strong><small>{item.artist}</small></span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
            <div className="bc-party-browser-scroll">
              {browserLoading && <div className="bc-party-browser-state"><span className="bc-party-browser-spinner"/><strong>Loading your Apple Music shelves</strong><small>Finding your playlists and album artwork</small></div>}
              {!browserLoading && browserError && <div className="bc-party-browser-state is-error"><strong>Could not load Browser</strong><small>{browserError}</small><button type="button" onClick={() => void loadAppleMusicBrowser()}>Try again</button></div>}
              {!browserLoading && !browserError && browserMessage && (
                <div className="bc-party-browser-state">
                  <strong>{browserAppleConnected ? 'No recommendations yet' : 'Connect Apple Music'}</strong>
                  <small>{browserMessage}</small>
                  {!browserAppleConnected && <button type="button" onClick={() => window.open('/bitconnection/?account=1', 'bitconnection-account', 'popup=yes,width=920,height=760,resizable=yes,scrollbars=yes,toolbar=no,menubar=no,location=no,status=no')}>Open BitAccount Center <Icon name="more" size={14}/></button>}
                </div>
              )}
              {!browserLoading && !browserError && browserRecommendations.length > 0 && (
                <div className="bc-party-browser-content">
                  <section className="bc-party-browser-section bc-party-browser-for-you">
                    <div className="bc-party-browser-section-heading"><h3>For You</h3></div>
                    <div className="bc-party-browser-featured-row">
                      {browserRecommendations.map((recommendation, index) => {
                        const key = recommendationKey(recommendation, index);
                        const motion = browserMotionById[key];
                        if (!recommendation.artworkUrl) return null;
                        return (
                          <button className={'bc-party-browser-featured-tile' + (isAppleMusicPhone() ? ' is-phone' : ' is-square')} type="button" key={key} onClick={() => scrollToRecommendation(index)} aria-label={'View ' + recommendation.title}>
                            <img className="bc-party-browser-cover-poster" src={recommendation.artworkUrl} alt="" loading="lazy"/>
                            {motion?.url && <video className="bc-party-browser-cover-motion" src={motion.url} poster={motion.poster || recommendation.artworkUrl} muted loop autoPlay playsInline preload="metadata" onError={() => setBrowserMotionById(previous => ({ ...previous, [key]: { ...previous[key], url: '' } }))}/>}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                  {browserRecommendations.map((recommendation, index) => {
                    const key = recommendationKey(recommendation, index);
                    const sectionArtwork = browserSectionArtwork[key];
                    const items = Array.isArray(recommendation.items) ? recommendation.items : [];
                    return (
                      <section className="bc-party-browser-section" id={'bc-party-recommendation-' + index} key={'row:' + key}>
                        <div className="bc-party-browser-section-heading">
                          {sectionArtwork && <img src={sectionArtwork} alt="" loading="lazy" crossOrigin="anonymous" onLoad={event => captureBrowserArtworkBloom('section:' + key, event)}/>}
                          <h3>{recommendation.title}</h3>
                        </div>
                        {items.length > 0 ? (
                          <div className="bc-party-browser-cover-grid">
                            {items.map((item, itemIndex) => {
                              const itemKey = String(item.id || item.title || itemIndex).slice(0, 180);
                              const bloomKey = 'item:' + key + ':' + itemKey;
                              const search = bitMonoSearches[itemKey];
                              return (
                                <div className="bc-party-browser-item-wrap" key={itemKey}>
                                  <button className="bc-party-browser-cover-tile" type="button" style={{ '--bc-party-bloom': browserBloomColors[bloomKey] || 'rgba(222, 104, 150, .88)' }} onClick={event => openBrowserRelease(item, event)} aria-label={'View ' + item.title + ' by ' + item.artist}>
                                    {item.artworkUrl ? <img src={item.artworkUrl} alt="" loading="lazy" crossOrigin="anonymous" onLoad={event => captureBrowserArtworkBloom(bloomKey, event)}/> : <span className="bc-party-browser-cover-placeholder"><Icon name="music" size={24}/></span>}
                                    <span className="bc-party-browser-cover-bloom"><strong>{item.title}</strong><small>{item.artist || item.album || 'Apple Music'}</small></span>
                                  </button>
                                  {search && (
                                    <div className="bc-party-browser-inline-matches">
                                      {search.error ? <small className="is-error">{search.error}</small> : search.tracks.length ? search.tracks.slice(0, 3).map(foundTrack => {
                                        const foundId = String(foundTrack.id || '');
                                        const prepared = bitMonoPrepared[foundId];
                                        return (
                                          <div className="bc-party-browser-inline-match" key={foundId}>
                                            <span><strong>{foundTrack.title}</strong><small>{foundTrack.artist}{foundTrack.audioQuality ? ' · ' + foundTrack.audioQuality : ''}</small></span>
                                            <button type="button" onClick={() => void addBitMonoTrackToQueue(foundTrack)}>Queue</button>
                                            {!prepared ? <button type="button" onClick={() => void prepareBitMonoTrack(foundTrack)} disabled={Boolean(bitMonoPrepareBusy[foundId])}>{bitMonoPrepareBusy[foundId] ? 'Preparing…' : 'Prepare'}</button> : <button type="button" onClick={() => void startPreparedBitMonoTrack(foundTrack)} disabled={!isHost || queueBusy}>{isHost ? 'Play' : 'Host only'}</button>}
                                          </div>
                                        );
                                      }) : <small>No {sourceLabel} match was found.</small>}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : <p className="bc-party-browser-empty-copy">No items in this Apple Music shelf.</p>}
                      </section>
                    );
                  })}
                </div>
              )}
            </div>
            </div>
            {browserSelectedRelease && (
              <section
                className={'bc-party-browser-release-view' + (browserReleaseVisible ? ' is-visible' : '')}
                style={browserReleaseOrigin ? {
                  '--bc-release-origin-x': browserReleaseOrigin.x + 'px',
                  '--bc-release-origin-y': browserReleaseOrigin.y + 'px',
                  '--bc-release-from-x': browserReleaseOrigin.fromX + 'px',
                  '--bc-release-from-y': browserReleaseOrigin.fromY + 'px',
                  '--bc-release-from-scale': browserReleaseOrigin.scale,
                  '--bc-release-from-radius': browserReleaseOrigin.radius + 'px'
                } : undefined}
                aria-label={((browserReleaseData || browserSelectedRelease).title || 'Release') + ' details'}
              >
                <header className="bc-party-browser-release-header">
                  <button className="bc-party-browser-release-back" type="button" onClick={() => { setBrowserSelectedRelease(null); setBrowserReleaseVisible(false); }} aria-label="Back to Browser"><Icon name="back" size={19}/></button>
                  <div className="bc-party-browser-release-cover">
                    <img src={(browserReleaseData || browserSelectedRelease).artworkUrl || browserSelectedRelease.artworkUrl} alt=""/>
                  </div>
                  <div className="bc-party-browser-release-heading">
                    <span>{browserSelectedRelease.type === 'albums' ? 'ALBUM / EP' : 'SONG'}</span>
                    <h2>{(browserReleaseData || browserSelectedRelease).title}</h2>
                    <p>{(browserReleaseData || browserSelectedRelease).artist || browserSelectedRelease.artist || 'Apple Music'}</p>
                    <div className="bc-party-browser-release-actions">
                      <button type="button" onClick={() => void playBrowserRelease('shuffle')} disabled={!browserReleaseTracks.length || browserReleaseLoading || !isHost}><Icon name="shuffle" size={16}/>Shuffle</button>
                      <button type="button" onClick={() => void playBrowserRelease('play')} disabled={!browserReleaseTracks.length || browserReleaseLoading || !isHost}><Icon name="play" size={16}/>Play</button>
                      <button type="button" onClick={() => void addSelectedReleaseToLibrary()} disabled={browserLibraryBusy}><Icon name="library" size={16}/>{browserLibraryBusy ? 'Adding…' : 'Add to Library'}</button>
                    </div>
                  </div>
                </header>
                <div className="bc-party-browser-release-tracklist">
                  <div className="bc-party-browser-release-tracklist-heading"><strong>Songs</strong><span>{browserReleaseTracks.length ? browserReleaseTracks.length + ' songs' : ''}</span></div>
                  {browserReleaseLoading && <p className="bc-party-browser-empty-copy">Loading Apple Music tracklist…</p>}
                  {!browserReleaseLoading && browserReleaseError && <p className="bc-party-browser-empty-copy is-error">{browserReleaseError}</p>}
                  {!browserReleaseLoading && browserReleaseTracks.map((song, index) => (
                    <button className="bc-party-browser-release-track" type="button" key={String(song.id || index)} onClick={() => void playBrowserTrack(song)} disabled={!isHost}>
                      <span className="bc-party-browser-release-track-number"><span>{song.trackNumber || index + 1}</span><i><Icon name="play" size={15}/></i></span>
                      <span className="bc-party-browser-release-track-title">
                        <strong>{song.title}</strong>
                        <span className="bc-party-browser-release-track-flags">
                          {typeof song.isFavorited === 'boolean' && <Icon name="heart" size={13} className={song.isFavorited ? 'is-active' : 'is-inactive'}/>}
                          {typeof song.inLibrary === 'boolean' && <Icon name="library" size={13} className={song.inLibrary ? 'is-active' : 'is-inactive'}/>}
                        </span>
                      </span>
                      <span className="bc-party-browser-release-track-analysis"><strong>{song.bpm == null ? '—' : Math.round(song.bpm) + ' BPM'}</strong><small>{song.key || '—'}</small></span>
                      <span className="bc-party-browser-release-track-duration">{formatTime(song.durationSeconds)}</span>
                    </button>
                  ))}
                  {!browserReleaseLoading && !browserReleaseTracks.length && <p className="bc-party-browser-empty-copy">Apple Music did not return individual songs for this release.</p>}
                </div>
                <button className="bc-party-browser-release-close" type="button" onClick={() => { setBrowserSelectedRelease(null); setBrowserReleaseVisible(false); }} aria-label="Close release details"><Icon name="close" size={18}/></button>
              </section>
            )}
          </section>
        </div>,
        document.body
      )}
    </main>
  );
}

export default PartyRoomExperience;
