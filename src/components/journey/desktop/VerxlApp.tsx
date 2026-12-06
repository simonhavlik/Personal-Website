import { useEffect, useRef, useState } from 'react';
import {
  MessageSquare, Terminal, Server, KeyRound, SlidersHorizontal, Wallet, PanelLeft, Plus, Cpu,
  ChevronDown, ArrowUpRight, Paperclip, Globe, SendHorizontal, Square, Download, Settings,
} from 'lucide-react';
import { Markdown, streamVerxl, type Msg } from '../../../lib/verxl';

// A copy of the Verxl desktop app (verxl.com/chat?app=1) that talks to the public demo route
// with Šimon's profile as context. The coding agent needs the real Electron app.

const ACCENT = '#b8f6dd';

interface Session {
  id: number;
  title: string;
  messages: Msg[];
}

const SUGGESTIONS = [
  'Who is Šimon Havlík?',
  'What equity research has he done?',
  'How does Verxl route between models?',
  'How can I contact him?',
];

const Logo = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <path d="M5 6l11 20L27 6" fill="none" stroke={ACCENT} strokeWidth="2.6" />
    <path d="M10 6l6 11 6-11" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.55" />
  </svg>
);

const RAIL = [
  { icon: MessageSquare, label: 'Chat', mode: 'chat' as const },
  { icon: Terminal, label: 'Code', mode: 'code' as const },
  { icon: Server, label: 'Routes' },
  { icon: KeyRound, label: 'API keys' },
  { icon: SlidersHorizontal, label: 'Console' },
];

const VerxlApp = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'chat' | 'code'>('chat');
  const [sidebar, setSidebar] = useState(true);
  const [sessions, setSessions] = useState<Session[]>([{ id: 1, title: 'New Chat', messages: [] }]);
  const [activeId, setActiveId] = useState(1);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const active = sessions.find((s) => s.id === activeId) ?? sessions[0];

  // Collapse the chat list when the window is narrow
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setSidebar(e.contentRect.width >= 720));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [active.messages]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [input]);

  const setMessages = (id: number, messages: Msg[], title?: string) =>
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, messages, ...(title ? { title } : {}) } : s)));

  const newChat = () => {
    if (busy) return;
    const empty = sessions.find((s) => s.messages.length === 0);
    if (empty) return setActiveId(empty.id);
    const id = Math.max(...sessions.map((s) => s.id)) + 1;
    setSessions((prev) => [{ id, title: 'New Chat', messages: [] }, ...prev]);
    setActiveId(id);
  };

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || busy) return;
    const id = active.id;
    setError('');
    setInput('');
    const history: Msg[] = [...active.messages, { role: 'user', content: text }];
    const title = active.messages.length === 0 ? text.slice(0, 40) : undefined;
    setMessages(id, [...history, { role: 'assistant', content: '' }], title);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const answer = await streamVerxl(
        history,
        (t) => setMessages(id, [...history, { role: 'assistant', content: t }]),
        controller.signal,
        'simonhavlik.com · Shmack Verxl',
      );
      if (!answer) throw new Error('The model returned an empty answer. Try again.');
    } catch (err) {
      setSessions((prev) =>
        prev.map((x) =>
          x.id === id && !x.messages[x.messages.length - 1]?.content ? { ...x, messages: x.messages.slice(0, -1) } : x,
        ),
      );
      if ((err as Error).name !== 'AbortError') setError((err as Error).message || 'Something went wrong.');
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  return (
    <div ref={rootRef} className="flex h-full min-h-0 w-full bg-[#070a0f] font-sans text-slate-100">
      {/* Product rail */}
      <nav className="flex w-11 shrink-0 flex-col items-center gap-1 border-r border-white/[0.07] bg-[#06090d] py-3">
        <Logo className="mb-3 h-5 w-5" />
        {RAIL.map(({ icon: Icon, label, mode: m }) => {
          const on = m === mode;
          return (
            <button
              key={label}
              type="button"
              title={label}
              aria-label={label}
              onClick={() => m && setMode(m)}
              className={`relative flex h-8 w-8 items-center justify-center transition ${
                on ? 'bg-white/[0.06] text-white' : 'text-[#65737b] hover:text-white'
              } ${m ? '' : 'cursor-default'}`}
            >
              {on && <span className="absolute left-[-6px] h-4 w-0.5" style={{ background: ACCENT }} />}
              <Icon className="h-3.5 w-3.5" />
            </button>
          );
        })}
        <div className="mt-auto text-[#65737b]">
          <Wallet className="h-3.5 w-3.5" />
        </div>
      </nav>

      {mode === 'code' ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <Terminal className="h-6 w-6" style={{ color: ACCENT }} />
          <p className="max-w-sm text-[13px] leading-relaxed text-[#c9d4d0]">
            The coding agent is only available in the real Verxl desktop app.
          </p>
          <button
            type="button"
            onClick={() => setMode('chat')}
            className="px-3 py-1.5 font-mono text-[11px] font-medium text-[#07110d]"
            style={{ background: ACCENT }}
          >
            Return to chat
          </button>
        </div>
      ) : (
        <>
          {/* Chats */}
          {sidebar && (
            <aside className="flex w-[210px] shrink-0 flex-col border-r border-white/[0.07] bg-[#080c10]">
              <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/[0.07] px-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#8b989e]">Chats</span>
                  <span className="font-mono text-[8px] text-[#65737b]">{sessions.length}</span>
                </div>
                <button type="button" onClick={() => setSidebar(false)} className="p-1 text-[#65737b] hover:text-white" aria-label="Hide sidebar">
                  <PanelLeft className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="border-b border-white/[0.07] p-2">
                <button
                  type="button"
                  onClick={newChat}
                  className="flex w-full items-center gap-2 px-2.5 py-2 text-[11px] font-medium text-[#07110d]"
                  style={{ background: ACCENT }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  New chat
                  <span className="ml-auto font-mono text-[8px] font-normal text-[#07110d]/55">⌘⇧O</span>
                </button>
              </div>
              <div className="flex-1 space-y-1 overflow-y-auto px-2 py-2 font-mono">
                <div className="flex justify-between px-2 py-1.5 text-[8px] uppercase tracking-[0.14em] text-[#65737b]">
                  <span>Recent</span>
                  <span>{sessions.length}</span>
                </div>
                {sessions.map((s) => {
                  const on = s.id === active.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => !busy && setActiveId(s.id)}
                      className={`flex w-full items-center gap-2 border-l-2 px-2.5 py-2 text-left transition ${
                        on ? 'bg-white/[0.045] text-white' : 'border-transparent text-[#8b989e] hover:bg-white/[0.025] hover:text-white'
                      }`}
                      style={on ? { borderColor: ACCENT } : undefined}
                    >
                      <MessageSquare className="h-3.5 w-3.5 shrink-0" style={{ color: on ? ACCENT : '#65737b' }} />
                      <span className="truncate text-[11px] font-medium">{s.title}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between border-t border-white/[0.07] px-3 py-2.5">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#65737b]">Balance</span>
                  <span className="font-mono text-[11px]" style={{ color: ACCENT }}>$0.0000</span>
                </div>
                <span className="border border-white/15 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-[#8b989e]">Demo</span>
              </div>
            </aside>
          )}

          {/* Main */}
          <main className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-11 shrink-0 items-center gap-2 border-b border-white/[0.07] px-3">
              {!sidebar && (
                <button type="button" onClick={() => setSidebar(true)} className="p-1 text-[#8b989e] hover:text-white" aria-label="Show sidebar">
                  <PanelLeft className="h-4 w-4" />
                </button>
              )}
              <div className="flex shrink-0 border border-white/15 font-mono text-[11px]">
                <span className="px-2.5 py-1 text-[#070a0f]" style={{ background: ACCENT }}>Chat</span>
                <button type="button" onClick={() => setMode('code')} className="px-2.5 py-1 text-[#8b989e] hover:text-white">
                  Code
                </button>
              </div>
              <div className="flex min-w-0 items-center gap-2 border border-white/[0.07] px-2.5 py-1 text-[11px] text-[#d7e2de]">
                <Cpu className="h-3.5 w-3.5 shrink-0" style={{ color: ACCENT }} />
                <span className="truncate">Bulbasaur Bonsai 2.5 27B · Demo</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              </div>
              <span className="mx-auto hidden truncate font-mono text-[9px] uppercase tracking-[0.14em] text-[#65737b] lg:block">
                {active.title}
              </span>
              <div className="ml-auto hidden items-center gap-2 text-[#65737b] sm:flex">
                <span className="font-mono text-[8px] uppercase tracking-[0.12em]">Think</span>
                <span className="border border-white/[0.07] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#d7e2de]">Off</span>
                <Download className="h-3.5 w-3.5" />
                <Settings className="h-3.5 w-3.5" />
              </div>
            </header>

            <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
              {active.messages.length === 0 ? (
                <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center px-6 text-center">
                  <div className="mb-3 flex items-center gap-2">
                    <Logo className="h-3.5 w-3.5" />
                    <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-[#65737b]">Verxl chat</span>
                  </div>
                  <h3 className="font-sans text-2xl font-semibold tracking-tight text-[#eef3f1] sm:text-3xl">How can I help?</h3>
                  <p className="mt-2 text-[12px] text-[#8b989e]">Ask about Šimon. This demo runs on his own GPU.</p>
                  <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.08em] text-[#4f5b61]">
                    AI-generated responses may be inaccurate. Verify important information.
                  </p>
                  <div className="mt-6 grid w-full gap-2 sm:grid-cols-2">
                    {SUGGESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => send(q)}
                        className="flex items-center justify-between border border-white/[0.07] px-3 py-2 text-left text-[11px] text-[#c9d4d0] transition hover:border-white/20 hover:text-white"
                      >
                        {q}
                        <ArrowUpRight className="h-3 w-3 shrink-0 text-[#65737b]" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-2xl space-y-5 px-5 py-6">
                  {active.messages.map((m, i) =>
                    m.role === 'user' ? (
                      <div key={i} className="flex justify-end">
                        <div className="max-w-[85%] whitespace-pre-wrap border border-white/10 bg-white/[0.04] px-3 py-2 text-[13px] leading-relaxed text-[#eef3f1]">
                          {m.content}
                        </div>
                      </div>
                    ) : (
                      <div key={i} className="flex gap-2.5">
                        <Logo className="mt-1 h-3.5 w-3.5 shrink-0" />
                        <div className="min-w-0 flex-1 text-[13px] leading-relaxed text-[#d7e2de]">
                          {m.content ? (
                            <Markdown text={m.content} dark />
                          ) : (
                            <span className="inline-block h-2 w-2 animate-pulse rounded-full" style={{ background: ACCENT }} />
                          )}
                        </div>
                      </div>
                    ),
                  )}
                  {error && <p className="font-mono text-[11px] text-[#d99a9a]">{error}</p>}
                </div>
              )}
            </div>

            <div className="shrink-0 px-4 pb-3">
              <div className="mx-auto max-w-2xl border border-white/[0.09] bg-[#0b1117]">
                <div className="flex items-end gap-2 px-3 py-2">
                  <Paperclip className="mb-1.5 h-3.5 w-3.5 shrink-0 text-[#4f5b61]" />
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        void send();
                      }
                    }}
                    placeholder="Message Verxl..."
                    aria-label="Message Verxl"
                    className="max-h-[140px] min-h-[24px] flex-1 resize-none bg-transparent py-1 text-[13px] text-white placeholder-[#4f5b61] outline-none"
                  />
                  <Globe className="mb-1.5 h-3.5 w-3.5 shrink-0 text-[#4f5b61]" />
                  {busy ? (
                    <button type="button" onClick={() => abortRef.current?.abort()} className="mb-0.5 p-1 text-[#d7e2de]" aria-label="Stop">
                      <Square className="h-3.5 w-3.5" fill="currentColor" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => send()}
                      disabled={!input.trim()}
                      className="mb-0.5 p-1 transition disabled:opacity-30"
                      style={{ color: ACCENT }}
                      aria-label="Send"
                    >
                      <SendHorizontal className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
              <div className="mx-auto mt-1.5 flex max-w-2xl justify-between font-mono text-[8px] uppercase tracking-[0.1em] text-[#4f5b61]">
                <span>24K ctx · self-hosted</span>
                <span>$0.0000 USD</span>
              </div>
            </div>
          </main>
        </>
      )}
    </div>
  );
};

export default VerxlApp;
