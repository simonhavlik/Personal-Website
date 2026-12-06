import { useEffect, useRef, useState, type ReactNode } from 'react';
import AIEffects from '../components/AIEffects';
import gsap from 'gsap';
import { ArrowUp, ArrowUpRight, Square, Cpu, Network, Gauge, Layers } from 'lucide-react';

// The chat calls verxl.com's public demo route straight from the browser. That route
// serves only the self-hosted Bonsai model and is rate-limited per IP on verxl's side.
const VERXL_URL = 'https://verxl.com/v1/chat/completions';
const VERXL_DEMO_KEY = 'vrxl_testnet_demo_key';
const MODEL = 'bonsai-2.5-27b';

type Msg = { role: 'user' | 'assistant'; content: string };

// Sent only by this website, as the first message of every request. It never changes, so the
// model server keeps it in its prompt cache and does not re-read it each turn. Verxl itself and
// anyone else using the model never see it.
const PROFILE = `You are Šimon Havlík's AI assistant on his personal website, simonhavlik.com. You run on his own GPU in Prague. Visitors are often recruiters, employers and investors.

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

const POINTS: { icon: typeof Cpu; title: string; text: string }[] = [
  {
    icon: Cpu,
    title: 'Inference on my own GPU',
    text: 'A 27B model quantised to ternary weights, with multi-token-prediction drafting, runs on a bare-metal server in Prague at about 40 tokens a second.',
  },
  {
    icon: Network,
    title: 'Routing engines',
    text: 'I built routing engines that switch between models efficiently and fall back to another one automatically when a model fails.',
  },
  {
    icon: Gauge,
    title: 'Logged per request',
    text: 'Each request is logged by model, provider and hour, with time to first token, failures and cost. Slow or failing models move down the route on their own.',
  },
  {
    icon: Layers,
    title: 'Used in my projects',
    text: 'Verxl serves one OpenAI-compatible API across providers, with streaming and encrypted chat. The KI AM platform and the portfolio optimiser go through the same router.',
  },
];

/* ---------- minimal, safe markdown: paragraphs, lists, headings, code, bold ---------- */

const inline = (text: string, keyBase: string): ReactNode[] =>
  text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={`${keyBase}-${i}`} className="rounded bg-[#ece9df] px-1 py-px font-mono text-[0.86em] text-[#3d3929]">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={`${keyBase}-${i}`} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    return part;
  });

const Markdown = ({ text }: { text: string }) => {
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
        <pre key={blocks.length} className="overflow-x-auto rounded-lg bg-[#2b2a27] p-3 font-mono text-[12px] leading-relaxed text-[#f5f4ee]">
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
          {items.map((item, j) => <li key={j}>{inline(item, `${blocks.length}-${j}`)}</li>)}
        </List>
      );
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)/);
    if (heading) {
      blocks.push(<p key={blocks.length} className="font-semibold">{inline(heading[2], `${blocks.length}`)}</p>);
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
    blocks.push(<p key={blocks.length}>{inline(para.join('\n'), `${blocks.length}`)}</p>);
  }
  return <div className="space-y-3 whitespace-pre-wrap">{blocks}</div>;
};

/* ------------------------------------ chat ------------------------------------ */

const Chat = () => {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setError('');
    setInput('');
    const history: Msg[] = [...messages, { role: 'user', content: text }];
    setMessages([...history, { role: 'assistant', content: '' }]);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch(VERXL_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${VERXL_DEMO_KEY}`,
          'X-Title': 'simonhavlik.com',
        },
        body: JSON.stringify({ model: MODEL, stream: true, reasoning_effort: 'none', max_tokens: 2048, messages: [{ role: 'system', content: PROFILE }, ...history] }),
        signal: controller.signal,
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
              setMessages([...history, { role: 'assistant', content: answer }]);
            }
          } catch { /* partial or non-JSON line */ }
        }
      }
      if (!answer) throw new Error('The model returned an empty answer. Try again.');
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setMessages((prev) => (prev[prev.length - 1]?.content ? prev : prev.slice(0, -1)));
      } else {
        setMessages((prev) => (prev[prev.length - 1]?.content ? prev : prev.slice(0, -1)));
        setError((err as Error).message || 'Something went wrong.');
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const stop = () => abortRef.current?.abort();
  const empty = messages.length === 0;

  return (
    <div className="flex h-[560px] flex-col overflow-hidden rounded-2xl border border-[#e8e5da] bg-[#faf9f5] shadow-xl lg:h-[620px]">
      {/* header */}
      <div className="flex items-center justify-between border-b border-[#ece9df] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-[13px] font-medium text-[#3d3929]">Bonsai 2.5 27B</span>
          <span className="text-[11px] text-[#8a8578]">self-hosted</span>
        </div>
        {!empty && (
          <button
            type="button"
            onClick={() => { stop(); setMessages([]); setError(''); }}
            className="rounded-md px-2 py-1 text-[11px] text-[#8a8578] transition-colors hover:bg-[#ece9df] hover:text-[#3d3929]"
          >
            New chat
          </button>
        )}
      </div>

      {/* messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-5 md:px-6">
        {empty ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="font-serif text-[26px] leading-tight text-[#3d3929]">How can I help you today?</p>
            <p className="mt-2 max-w-xs text-[12px] text-[#8a8578]">
              Ask about my work or anything else. It knows my CV and runs on my own GPU.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-[#f0eee6] px-3.5 py-2 text-[14px] leading-relaxed text-[#3d3929]">
                    {m.content}
                  </div>
                </div>
              ) : (
                <div key={i} className="font-serif text-[15px] leading-relaxed text-[#3d3929]">
                  {m.content ? (
                    <Markdown text={m.content} />
                  ) : (
                    <span className="inline-flex gap-1 py-1">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#d97757]" />
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#d97757] [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#d97757] [animation-delay:300ms]" />
                    </span>
                  )}
                </div>
              )
            )}
          </div>
        )}
        {error && <p className="mt-4 text-[12px] text-red-600">{error}</p>}
      </div>

      {/* input */}
      <div className="px-3 pb-2 md:px-4">
        <div className="rounded-2xl border border-[#e3dfd3] bg-white px-3 pb-2 pt-2.5 shadow-sm focus-within:border-[#d3cec0]">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={1}
            placeholder="Message Bonsai…"
            aria-label="Message the self-hosted model"
            className="block w-full resize-none bg-transparent text-[14px] leading-relaxed text-[#3d3929] placeholder:text-[#a8a395] focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-end">
            {busy ? (
              <button
                type="button"
                onClick={stop}
                aria-label="Stop"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3d3929] text-white transition-colors hover:bg-black"
              >
                <Square className="h-3 w-3" fill="currentColor" />
              </button>
            ) : (
              <button
                type="button"
                onClick={send}
                disabled={!input.trim()}
                aria-label="Send"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d97757] text-white transition-colors hover:bg-[#c6613f] disabled:bg-[#e8c3b4]"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        <p className="mt-1.5 text-center text-[10.5px] text-[#a8a395]">
          Routed through{' '}
          <a href="https://verxl.com" target="_blank" rel="noopener noreferrer" className="underline decoration-[#d3cec0] underline-offset-2 hover:text-[#3d3929]">
            verxl.com
          </a>
          {' '}to my own GPU. Answers can be wrong.
        </p>
      </div>
    </div>
  );
};

/* ----------------------------------- section ---------------------------------- */

const AI = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(titleRef.current,
        { y: 18, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.6, ease: 'power3.out',
          scrollTrigger: { trigger: titleRef.current, start: 'top 88%', toggleActions: 'play none none reverse' },
        },
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="ai-heading"
      className="section relative overflow-hidden bg-gray-50/80 backdrop-blur-sm"
    >
      <AIEffects />
      <div className="relative z-10 mx-auto grid max-w-7xl gap-8 px-6 md:px-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
        {/* left: the pitch */}
        <div ref={titleRef} className="flex flex-col">
          <span className="mb-1 block font-mono text-[9px] uppercase tracking-[0.2em] text-gray-400">
            AI · self-hosted
          </span>
          <h2 id="ai-heading" className="text-2xl font-semibold tracking-[-0.02em] text-gray-900 md:text-3xl">
            Chat with my self-hosted AI
          </h2>
          <p className="mt-3 text-[14px] leading-relaxed text-gray-600">
            I have run language models on my own hardware since the first open-weight releases and follow each
            new architecture as it comes out. The chat on the right runs my own model on my own GPU, reached
            through the routing layer I built for Verxl.
          </p>

          <div className="mt-5 space-y-3.5">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white ring-1 ring-gray-200">
                  <Icon className="h-3.5 w-3.5 text-gray-700" />
                </div>
                <div>
                  <h3 className="text-[13px] font-semibold text-gray-900">{title}</h3>
                  <p className="text-[12.5px] leading-snug text-gray-600">{text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <a
              href="https://openrouter.ai/rankings"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gray-900 px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-gray-700"
            >
              Live model rankings on OpenRouter
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://artificialanalysis.ai/trends"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-[13px] font-medium text-gray-900 ring-1 ring-gray-300 transition-colors hover:bg-gray-100"
            >
              Live model rankings on Artificial Analysis
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* right: the chat */}
        <Chat />
      </div>
    </section>
  );
};

export default AI;
