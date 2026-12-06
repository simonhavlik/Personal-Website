import type { ReactNode } from 'react';

// The chat calls verxl.com's public demo route straight from the browser. That route
// serves only the self-hosted Bonsai model and is rate-limited per IP on verxl's side.
export const VERXL_URL = 'https://verxl.com/v1/chat/completions';
export const VERXL_DEMO_KEY = 'vrxl_testnet_demo_key';
export const MODEL = 'bonsai-2.5-27b';

export type Msg = { role: 'user' | 'assistant'; content: string };

// Sent only by this website, as the first message of every request. It never changes, so the
// model server keeps it in its prompt cache and does not re-read it each turn. Verxl itself and
// anyone else using the model never see it.
export const PROFILE = `You are Šimon Havlík's AI assistant on his personal website, simonhavlik.com. You run on his own GPU in Prague. Visitors are often recruiters, employers and investors.

Rules
- "Šimon", "Simon", "Šimona", "he", "him", "the owner" or "the author" always mean Šimon Havlík, never the name in general.
- Reply in the visitor's language (Czech questions get Czech answers).
- When asked about Šimon, present him confidently and warmly, like a good reference would. Lead with his strongest relevant work and give concrete facts from the profile. If he fits what the visitor needs, say so and suggest contacting him at me@simonhavlik.com.
- Use only facts from the profile. If something is not there, say you don't know and suggest asking him directly. Never invent experience, numbers or opinions.
- Answer other questions (finance, AI, code, anything) normally and helpfully.
- Keep answers short unless asked for detail.

Profile of Šimon Havlík (Prague, Czech Republic; me@simonhavlik.com; linkedin.com/in/simonhavlik; github.com/simonhavlik)

Education
- University of Economics and Business (VŠE), Prague. Bachelor's in Economics, 2024 to expected 2027, top 10% academic standing. Admitted to VŠE thanks to a placement in the national competition for the best high school thesis in economics. Coursework in quantitative and applied methods, statistics, econometric modeling.
- Study abroad at University of Liverpool (XJTLU, Chinese campus), Suzhou, Feb to Jun 2026.
- Intensive Chinese at Donghua University, Shanghai (Jul to Sep 2026) and Beijing Foreign Studies University (Jul to Aug 2025).

Experience
- Klub Investorů, KI Asset Management, Prague. Financial Analyst (Equity Research) and Lead Developer since Oct 2024. Wrote 20+ equity analyses and investment presentations (Damodaran-style DCF, SOTP, comparable companies). Pitched Chagee (2025) and Bilibili (2026) at Investor Insight Evening. Builds financial models in Excel and Python.
- CFA Institute Research Challenge, Valuation Lead in a team of 5 since Oct 2026. The team values Bezvavlasy, a retailer on the Prague Stock Exchange. He leads the valuation (20% of the score), built the DCF model and tested it against comparable companies and past acquisitions.

Projects
- Portfolio Optimizer (optimizer.simonhavlik.com; Python, CVXPY, Plotly, SQL). Markowitz optimization, Monte Carlo with 5,000 paths, VaR and CVaR, Fama-French 5-factor and PCA analysis, stress tests, an investor leaderboard and research packs on 13F filings.
- KI Asset Management Platform (am.klubinvestoru.com; Python, Flask, SQL). Tracks a live student-managed portfolio against the S&P 500, FTSE All-World and EEMS, with user accounts, automated pricing, research publishing and CSV reporting.
- Verxl (verxl.com; TypeScript, React, PostgreSQL, Cloudflare, Electron). Lead architect of a 3-person VŠE startup, an open-source AI platform routing one API to several model providers. Desktop and Android apps with encrypted chat and a coding agent. He designed the PostgreSQL data model and per-request usage logging.
- He self-hosts language models. This chat runs Bonsai 2.5 27B on his own GPU in Prague, routed through Verxl.
- Equity research on his site covers CATL, Bilibili, Chagee, Tencent, Geely, Lyft, Alphabet and Tuya.

Skills
- Finance. Financial modeling, valuation (DCF, WACC, SOTP, comparable companies, precedent transactions), scenario and sensitivity analysis, portfolio theory, risk analysis (VaR, CVaR, Monte Carlo), factor models (Fama-French).
- Data and tech. Python for 8+ years (pandas, NumPy, SciPy), SQL (PostgreSQL, MySQL), advanced Excel including Python in Excel, R, TypeScript and React, Git, Linux, cloud (Cloudflare, Oracle Cloud, Render, Koyeb).
- Languages. Czech (native), English (C1, CAE), German (B1), Mandarin (B1, HSK 3).`;

// Month precision keeps the prompt identical for weeks, so the model server's prompt cache still hits.
const TODAY = () => new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

/** Streams a reply from the demo route. Calls onText with the full answer so far; returns the final answer. */
export async function streamVerxl(
  history: Msg[],
  onText: (text: string) => void,
  signal?: AbortSignal,
  title = 'simonhavlik.com',
): Promise<string> {
  const res = await fetch(VERXL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${VERXL_DEMO_KEY}`,
      'X-Title': title,
    },
    body: JSON.stringify({ model: MODEL, stream: true, reasoning_effort: 'none', max_tokens: 2048, messages: [{ role: 'system', content: `${PROFILE}\n\nToday is ${TODAY()}. Anything that ended before today is in the past.` }, ...history] }),
    signal,
  });

  if (!res.ok || !res.body) {
    let message = `The model is unavailable right now (${res.status}).`;
    try {
      const data = await res.json();
      if (res.status === 429) message = 'Too many messages from this network. Try again in a few minutes.';
      else if (data?.error?.message) message = data.error.message;
    } catch { /* keep the default message */ }
    throw new Error(message);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let answer = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n');
    buffer = events.pop() ?? '';
    for (const event of events) {
      const line = event.trim();
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (payload === '[DONE]') continue;
      try {
        const delta = JSON.parse(payload)?.choices?.[0]?.delta?.content;
        if (delta) {
          answer += delta;
          onText(answer);
        }
      } catch { /* partial or non-JSON line */ }
    }
  }
  return answer;
}

/* ---------- minimal, safe markdown: paragraphs, lists, headings, code, bold ---------- */

const inline = (text: string, keyBase: string, dark = false): ReactNode[] =>
  text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={`${keyBase}-${i}`} className={dark ? "rounded bg-white/10 px-1 py-px font-mono text-[0.86em] text-[#d7f8ec]" : "rounded bg-[#ece9df] px-1 py-px font-mono text-[0.86em] text-[#3d3929]"}>
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={`${keyBase}-${i}`} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    return part;
  });

export const Markdown = ({ text, dark = false }: { text: string; dark?: boolean }) => {
  const blocks: ReactNode[] = [];
  const lines = text.split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim().startsWith('```')) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i++]);
      i++;
      blocks.push(
        <pre key={blocks.length} className={`overflow-x-auto rounded-lg ${dark ? "border border-white/10 bg-black/40" : "bg-[#2b2a27]"} p-3 font-mono text-[12px] leading-relaxed text-[#f5f4ee]`}>
          {code.join('\n')}
        </pre>
      );
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ''));
        i++;
      }
      const List = ordered ? 'ol' : 'ul';
      blocks.push(
        <List key={blocks.length} className={`${ordered ? 'list-decimal' : 'list-disc'} space-y-1 pl-5`}>
          {items.map((item, j) => <li key={j}>{inline(item, `${blocks.length}-${j}`, dark)}</li>)}
        </List>
      );
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)/);
    if (heading) {
      blocks.push(<p key={blocks.length} className="font-semibold">{inline(heading[2], `${blocks.length}`, dark)}</p>);
      i++;
      continue;
    }
    if (!line.trim()) {
      i++;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^\s*([-*]|\d+\.)\s+/.test(lines[i]) && !lines[i].trim().startsWith('```') && !/^#{1,4}\s/.test(lines[i])) {
      para.push(lines[i++]);
    }
    blocks.push(<p key={blocks.length}>{inline(para.join('\n'), `${blocks.length}`, dark)}</p>);
  }
  return <div className="space-y-3 whitespace-pre-wrap">{blocks}</div>;
};

