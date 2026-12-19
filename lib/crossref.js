/**
 * lib/crossref.js — 统一的 Crossref 查询实现（v5 · 改动五.5）
 *
 * 4.0.0 有两套实现并存：verify.js 的 checkDois（5 秒超时、无重试、无 mailto）与
 * litsearch.js 的 compareDoi（12 秒超时、429/5xx 退避重试、带 mailto）。
 * 同一篇文献在两个工具里可能一个说「查到了」一个说「网络失败」，语义矛盾的根源就在这里。
 * v5 收敛成一个函数，统一状态枚举：verified / not_found / unverifiable。
 *
 * 状态语义（调用方必须照此解释）：
 *   verified    —— Crossref 返回了 message，可以拿去做字段比对；
 *   not_found   —— Crossref 明确 404。注意中文期刊多数不进 Crossref，
 *                  404 不等于「这条引用是假的」，只能说明「这里查不到」；
 *   unverifiable —— 网络失败/超时/429/5xx/响应结构异常。必须标注「未核验」，
 *                  不得据此断言文献存在或不存在。
 */
const CROSSREF = 'https://api.crossref.org/works';
const DEFAULT_TIMEOUT_MS = 12000;
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeDoi(input) {
  return String(input ?? '')
    .trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '')
    .trim()
    .toLowerCase();
}

const DOI_RE = /^10\.\d{4,9}\/\S+$/;

export { normalizeDoi, DOI_RE };

/**
 * 查一条 DOI。
 * @returns {Promise<{doi:string,status:'verified'|'not_found'|'unverifiable',message:object|null,httpStatus:number|null,error:string|null,attempts:number}>}
 */
export async function crossrefLookup(rawDoi, options = {}) {
  const {
    fetchImpl = globalThis.fetch,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    mailto = 'dsh-research-suite@users.noreply.github.com',
    userAgent = 'dsh-research-suite/4.3.1',
    attempts = 2,
  } = options;

  const doi = normalizeDoi(rawDoi);
  const base = { doi, status: 'unverifiable', message: null, httpStatus: null, error: null, attempts: 0 };
  if (!doi || !DOI_RE.test(doi)) return { ...base, error: 'invalid_doi' };
  if (typeof fetchImpl !== 'function') return { ...base, error: 'network' };

  let lastError = 'network';
  for (let n = 1; n <= Math.max(1, attempts); n++) {
    base.attempts = n;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const url = `${CROSSREF}/${encodeURIComponent(doi)}?mailto=${encodeURIComponent(mailto)}`;
      const res = await fetchImpl(url, {
        headers: { 'User-Agent': userAgent, Accept: 'application/json' },
        signal: controller.signal,
      });
      base.httpStatus = res.status;
      if (res.ok) {
        const json = await res.json();
        const message = json?.message;
        if (!message || typeof message !== 'object') {
          return { ...base, status: 'unverifiable', error: 'crossref_bad_response' };
        }
        return { ...base, status: 'verified', message, error: null };
      }
      if (res.status === 404) {
        // Crossref 明确说没有这条：只能说明「Crossref 里没有」，不能说明「文献不存在」
        return { ...base, status: 'not_found', error: 'not_found' };
      }
      lastError = `http_${res.status}`;
      if (!RETRYABLE_STATUS.has(res.status)) {
        return { ...base, status: 'unverifiable', error: lastError };
      }
    } catch (err) {
      const name = err && err.name ? String(err.name) : '';
      lastError = name === 'AbortError' ? 'timeout' : 'network';
    } finally {
      clearTimeout(timer);
    }
    if (n < attempts) await sleep(400 * 2 ** (n - 1)); // 指数退避：400ms、800ms…
  }
  return { ...base, status: 'unverifiable', error: lastError };
}

/** 从 Crossref message 里取年份（issued → published-print → published-online → published）。 */
export function crossrefYear(message) {
  const parts =
    message?.issued?.['date-parts']?.[0] ??
    message?.['published-print']?.['date-parts']?.[0] ??
    message?.['published-online']?.['date-parts']?.[0] ??
    message?.published?.['date-parts']?.[0] ??
    null;
  return Array.isArray(parts) && Number.isFinite(Number(parts[0])) ? Number(parts[0]) : null;
}

export function crossrefAuthors(message, limit = 12) {
  const list = Array.isArray(message?.author) ? message.author : [];
  return list
    .slice(0, limit)
    .map((a) => [a?.given, a?.family].filter(Boolean).join(' ').trim())
    .filter(Boolean);
}

export function firstOf(v) {
  return Array.isArray(v) && v.length ? String(v[0]) : null;
}
