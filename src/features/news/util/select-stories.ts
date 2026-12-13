export interface Article {
  posted_at: string
  source_name: string
  title: string
  url: string
}

const ABOUT_SOLANA = /\bsolana\b|\bSOL\b/i
// Headlines that name another big chain are usually comparisons or roundups, not Solana news.
const OTHER_CHAINS =
  /\b(bitcoin|btc|ethereum|eth|xrp|ripple|cardano|ada|bnb|dogecoin|doge|tron|avalanche|sui|internet computer|icp|altcoins?)\b/i
const PREDICTION =
  /\b(predictions?|price analysis|forecasts?|outlook|analysts?|price targets?|could (hit|reach|rally|drop|fall)|risks? \d+%|support|resistance|bullish|bearish|breakout|steep declines|sell-?off)\b/i
// The price line already says this.
const PRICE_RECAP =
  /\b(falls?|drops?|slips?|rises?|climbs?|jumps?|breaks?|trades?) (above|below|to|under|over|past) \$/i
const NON_LATIN = /[Ѐ-ӿ؀-ۿ぀-ヿ㐀-鿿가-힯]/
const COMMON_WORDS = new Set(
  'a after all and as at by crypto for from has in into is its it new of on onto or over sol solana that the to up with'.split(
    ' ',
  ),
)
const COMMON_ACRONYMS = new Set('CEO DAO DEX ETF ETFS NFT NFTS RWA SEC SOL TVL USD USDC USDT'.split(' '))

function keywords(title: string) {
  return new Set((title.toLowerCase().match(/[a-z0-9.]{2,}/g) ?? []).filter((word) => !COMMON_WORDS.has(word)))
}

function acronyms(title: string) {
  return (title.match(/\b[A-Z]{3,}\b/g) ?? []).filter((word) => !COMMON_ACRONYMS.has(word))
}

/** Two headlines cover one event when half the shorter one's words match, or they share a name like "EFG". */
function isSameEvent(a: string, b: string) {
  const wordsA = keywords(a)
  const wordsB = keywords(b)
  const shared = [...wordsA].filter((word) => wordsB.has(word)).length
  if (shared >= 2 && shared / Math.min(wordsA.size, wordsB.size) >= 0.5) {
    return true
  }
  const names = acronyms(b)
  return acronyms(a).some((name) => names.includes(name))
}

/** Real Solana news, newest first, with each event shown once from whoever published first. */
export function selectStories<T extends Article>(articles: T[]): T[] {
  const oldestFirst = articles
    .filter(
      ({ title, url }) =>
        /^https?:\/\//.test(url) &&
        ABOUT_SOLANA.test(title) &&
        !OTHER_CHAINS.test(title) &&
        !PREDICTION.test(title) &&
        !PRICE_RECAP.test(title) &&
        !NON_LATIN.test(title),
    )
    .sort((a, b) => Date.parse(a.posted_at) - Date.parse(b.posted_at))

  const picked: T[] = []
  for (const article of oldestFirst) {
    if (!picked.some((earlier) => isSameEvent(earlier.title, article.title))) {
      picked.push(article)
    }
  }
  return picked.reverse()
}

const ENTITIES: Record<string, string> = {
  '&#39;': "'",
  '&#8217;': '’',
  '&amp;': '&',
  '&gt;': '>',
  '&lt;': '<',
  '&quot;': '"',
}

/** Removes feed clutter: encoded characters, "COINTELEGRAPH: " style prefixes and a leading "Solana (SOL): ". */
export function cleanHeadline(title: string) {
  return title
    .replace(/&(#39|#8217|amp|gt|lt|quot);/g, (entity) => ENTITIES[entity])
    .replace(/^[A-Z][A-Z ]{4,}: /, '')
    .replace(/^Solana \(SOL\): /, '')
    .trim()
}
