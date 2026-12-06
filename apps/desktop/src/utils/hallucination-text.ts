/**
 * Helpers for spotting Whisper "silence hallucinations": stock phrases such as
 * 「ご視聴ありがとうございました」 or "Thanks for watching" that speech models
 * emit when they hear silence or noise.
 */

// Punctuation (\p{P}) and symbols (\p{S}) are dropped before lookup, except the
// apostrophe and underscore, which appear inside entries of the generated
// hallucination list ("i'm", "____").
const PUNCTUATION_OR_SYMBOL_RE = /[^\P{P}'_]|\p{S}/gu;
const CURLY_APOSTROPHE_RE = /[‘’ʼ]/g;
const WHITESPACE_RE = /\s+/gu;

/**
 * Normalizes text for hallucination lookup, matching how the generated
 * HALLUCINATION_PHRASES list is stored:
 * - Unicode NFC, lowercase
 * - punctuation and symbols (。、！？.,!?♪ …) replaced by a space
 * - whitespace collapsed and trimmed
 */
export function normalizeForHallucinationLookup(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(CURLY_APOSTROPHE_RE, "'")
    .replace(PUNCTUATION_OR_SYMBOL_RE, " ")
    .replace(WHITESPACE_RE, " ")
    .trim();
}

/**
 * Phrases that, when they make up the WHOLE transcript, are almost certainly a
 * silence hallucination rather than something the user said. Kept short and
 * conservative on purpose: unlike the per-segment filter, this check has no
 * no-speech probability to lean on (cloud transcription gives none), so common
 * words such as 「ありがとうございました」 or "thank you" are not listed.
 *
 * Entries are compared with all spaces removed.
 */
const WHOLE_TEXT_SILENCE_PHRASES = [
  // Japanese
  "ご視聴ありがとうございました",
  "ご視聴ありがとうございます",
  "ご視聴いただきありがとうございました",
  "ご視聴いただきありがとうございます",
  "ご視聴頂きありがとうございました",
  "ご視聴頂きありがとうございます",
  "最後までご視聴いただきありがとうございました",
  "最後までご視聴ありがとうございました",
  "ご覧いただきありがとうございました",
  "ご覧いただきありがとうございます",
  "チャンネル登録お願いします",
  "チャンネル登録をお願いします",
  "チャンネル登録よろしくお願いします",
  "チャンネル登録をよろしくお願いします",
  "チャンネル登録をよろしく",
  "いいねチャンネル登録をよろしく",
  "高評価とチャンネル登録お願いします",
  "高評価とチャンネル登録をお願いします",
  "次回もお楽しみに",
  "次の動画でお会いしましょう",
  "また次の動画でお会いしましょう",
  // English
  "thanksforwatching",
  "thankyouforwatching",
  "thankyousomuchforwatching",
  "pleasesubscribe",
  "pleasesubscribetomychannel",
  "subtitlesbytheamaraorgcommunity",
];

// Optional lead-ins Whisper puts in front of the stock phrases.
const LEAD_INS = ["では", "それでは"];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// One or more stock phrases back to back ("ご視聴ありがとうございました
// ご視聴ありがとうございました" with no punctuation is common too).
const WHOLE_TEXT_SILENCE_RE = new RegExp(
  `^(?:(?:${LEAD_INS.map(escapeRegExp).join("|")})?(?:${[
    ...WHOLE_TEXT_SILENCE_PHRASES,
  ]
    // Longest first so a longer phrase wins over its prefix.
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|")}))+$`,
  "u",
);

/**
 * True when the transcript consists only of stock silence hallucinations
 * (one or more of them, with any punctuation, spacing or symbols such as ♪).
 * A transcript that merely contains such a phrase next to real speech is
 * never matched.
 */
export function isWholeTextSilenceHallucination(text: string): boolean {
  const compact = normalizeForHallucinationLookup(text).replace(/ /g, "");
  if (!compact) {
    return false;
  }
  return WHOLE_TEXT_SILENCE_RE.test(compact);
}
