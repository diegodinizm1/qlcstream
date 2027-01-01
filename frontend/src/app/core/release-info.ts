export type ReleaseTone = 'good' | 'warn' | 'unknown';
export interface ReleaseFact { label: string; tone: ReleaseTone; }
export interface ReleaseInfo {
  quality: string;
  origin: string | null;
  poorOrigin: boolean;
  /** Highlight shown when the name mentions Portuguese; null means it is not mentioned. */
  portuguese: string | null;
  language: ReleaseFact | null;
  subtitles: string | null;
  compatibility: ReleaseFact | null;
  sound: string | null;
  speed: string;
  technicalName: string;
}

const PORTUGUESE_SUBTITLES = /\b(?:legendado|(?:pt[ ._-]?br|por|portuguese)[ ._-]*(?:subs?|legendas?)|(?:subs?|legendas?)[ ._-]*(?:pt[ ._-]?br|por|portuguese))\b/i;
const DUBBED = /\b(dublado|nacional)\b/i;

const LANGUAGES: readonly [RegExp, string][] = [
  [/\bpt[ ._-]?br\b/i, 'português (Brasil)'],
  [/\b(por|portuguese)\b/i, 'português (variante não informada)'],
  [/\b(eng|english)\b/i, 'inglês'],
  [/\b(lat|latino)\b/i, 'espanhol latino'],
  [/\b(spa|esp|spanish|castellano)\b/i, 'espanhol'],
  [/\b(ita|italian)\b/i, 'italiano'],
  [/\b(fre|fra|french|truefrench|vff)\b/i, 'francês'],
  [/\b(ger|deu|german)\b/i, 'alemão'],
  [/\b(rus|russian)\b/i, 'russo'],
  [/\b(hin|hindi)\b/i, 'hindi'],
  [/\b(jpn|jap|japanese)\b/i, 'japonês'],
  [/\b(kor|korean)\b/i, 'coreano'],
];

/** Translates only what the release name declares; the file itself is never inspected. */
export function describeRelease(title: string, seeders: number | null): ReleaseInfo {
  const technicalName = title.replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim();
  const details = releaseDetails(technicalName);
  const has = (pattern: RegExp) => pattern.test(details);
  const poorOrigin = has(/\b(hd)?(cam|ts|telesync|telecine)(rip)?\b/i);
  return {
    quality: has(/\b(2160p|4k|uhd)\b/i) ? '4K (2160p)' : has(/\b1080[pi]\b/i) ? 'Full HD (1080p)'
      : has(/\b720p\b/i) ? 'HD (720p)' : has(/\b(480p|576p)\b/i) ? 'Qualidade básica (SD)' : 'Qualidade não informada',
    origin: poorOrigin ? 'Gravado no cinema, imagem ruim' : has(/\b(blu-?ray|b[dr]rip|remux)\b/i) ? 'Versão de Blu-ray'
      : has(/\bweb([ ._-]?(dl|rip))?\b/i) ? 'Versão digital' : has(/\bhdtv\b/i) ? 'Gravado da TV' : has(/\bdvd(rip)?\b/i) ? 'Versão de DVD' : null,
    poorOrigin,
    portuguese: portuguese(details),
    language: language(details),
    subtitles: has(PORTUGUESE_SUBTITLES) ? null : has(/\b(multi)?subs?\b/i) ? 'Tem legendas, idioma não informado' : null,
    compatibility: compatibility(details),
    sound: has(/7[ .]1\b/) ? 'Som surround 7.1' : has(/5[ .]1\b/) ? 'Som surround 5.1' : null,
    speed: seeders === null ? 'Fontes não informadas' : seeders <= 0 ? 'Sem fontes agora' : seeders >= 100 ? 'Muitas fontes' : seeders >= 10 ? 'Fontes suficientes' : 'Poucas fontes, pode demorar',
    technicalName,
  };
}

/** Skips the movie name and the trailing group, which may contain words such as "Italian". */
function releaseDetails(name: string): string {
  const markers = [...name.matchAll(/\b(?:(?:19|20)\d{2}|s\d{1,2}(?:e\d{1,2})?)\b/gi)];
  const last = markers.at(-1);
  const technical = name.search(/\b(2160p|1080[pi]|720p|576p|480p)\b/i);
  const start = last ? last.index + last[0].length : technical;
  return start < 0 ? '' : name.slice(start).replace(/\.(mkv|mp4|avi)$/i, '').replace(/([ ._](?:[a-z]*\d+|xvid|hevc|avc|aac|mp4|mkv|dublado|legendado))-[a-z0-9]+$/i, '$1');
}

function portuguese(details: string): string | null {
  const audio = DUBBED.test(details);
  const subtitles = PORTUGUESE_SUBTITLES.test(details);
  if (audio && subtitles) return 'Áudio e legenda em português';
  if (audio) return 'Áudio em português';
  if (subtitles) return 'Legenda em português';
  return /\b(pt[ ._-]?br|por|portuguese)\b/i.test(details) ? 'Cita português, áudio ou legenda' : null;
}

function language(name: string): ReleaseFact | null {
  if (DUBBED.test(name)) return null;
  // A subtitle language says nothing about the audio.
  const details = name.replace(PORTUGUESE_SUBTITLES, ' ');
  const named = LANGUAGES.filter(([pattern]) => pattern.test(details))
    .map(([pattern, label]) => ({ label, at: details.search(pattern) })).sort((a, b) => a.at - b.at).map(({ label }) => label);
  if (named.length) return { label: `Idiomas citados: ${named.join(', ')}`, tone: named.some((label) => label.startsWith('português')) ? 'good' : 'warn' };
  if (/\b(multi|dual)\b/i.test(details)) return { label: 'Vários idiomas, não informados', tone: 'unknown' };
  return { label: 'Idioma não informado', tone: 'unknown' };
}

function compatibility(details: string): ReleaseFact | null {
  const dolbyVision = /\b(dv|dovi)\b/i.test(details);
  if (/\b(h[ .]?265|x265|hevc)\b/i.test(details)) {
    return { label: dolbyVision ? 'Exige TV 4K com HEVC e Dolby Vision' : 'Exige TV com suporte a HEVC', tone: 'warn' };
  }
  if (/\bav1\b/i.test(details)) return { label: 'Exige TV com suporte a AV1', tone: 'warn' };
  return /\b(h[ .]?264|x264|avc)\b/i.test(details) ? { label: 'Compatível com a maioria das TVs', tone: 'good' } : null;
}
