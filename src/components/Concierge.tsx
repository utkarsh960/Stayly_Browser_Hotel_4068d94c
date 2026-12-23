import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Hotel } from '@/types';
import { photo } from '@/lib/data';
import { askConcierge } from '@/lib/concierge';
import { useMoney } from '@/context/PrefsContext';
import { useUI } from '@/context/UIContext';
import { Stars } from '@/components/StarRating';

interface Msg {
  id: number;
  role: 'bot' | 'user';
  text: string;
  hotels?: Hotel[];
  typed?: boolean;
}

const SUGGESTIONS = [
  'Romantic week in Kyoto under $300',
  'Beach with kids, luxury',
  'Cheap city break in Paris',
  'Wellness retreat in Bali',
];

function Typed({ text, onDone }: { text: string; onDone: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setN(text.length);
      onDone();
      return;
    }
    const t = window.setInterval(() => {
      setN((v) => {
        if (v + 3 >= text.length) {
          window.clearInterval(t);
          onDone();
          return text.length;
        }
        return v + 3;
      });
    }, 16);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  return <>{text.slice(0, n)}</>;
}

export default function Concierge() {
  const { conciergeOpen, setConciergeOpen } = useUI();
  const money = useMoney();
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      id: 0,
      role: 'bot',
      text: 'Hi, I am the Stayly concierge. Tell me what kind of trip you want, a place, a budget or a mood, and I will pick stays for you.',
      typed: false,
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs, thinking, done, conciergeOpen]);

  useEffect(() => {
    if (!conciergeOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setConciergeOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [conciergeOpen, setConciergeOpen]);

  function ask(text: string) {
    const q = text.trim();
    if (!q || thinking) return;
    setMsgs((m) => [...m, { id: idRef.current++, role: 'user', text: q }]);
    setInput('');
    setThinking(true);
    window.setTimeout(() => {
      const a = askConcierge(q);
      setMsgs((m) => [...m, { id: idRef.current++, role: 'bot', text: a.text, hotels: a.hotels, typed: true }]);
      setThinking(false);
    }, 650);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  if (!conciergeOpen) return null;
  return (
    <div className="fixed inset-0 z-[92]" role="dialog" aria-modal="true" aria-label="Stayly concierge">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] animate-in fade-in" onClick={() => setConciergeOpen(false)} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-surface shadow-lift animate-in slide-in-from-right">
        <header className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg leading-tight text-ink">Concierge</p>
              <p className="text-xs text-ink-mute">Demo assistant - rule based, not a live model</p>
            </div>
          </div>
          <button type="button" onClick={() => setConciergeOpen(false)} aria-label="Close concierge" className="rounded-full p-2 text-ink-mute transition hover:bg-ink/5">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {msgs.map((m) => (
            <div key={m.id} className={cn('flex flex-col gap-3', m.role === 'user' ? 'items-end' : 'items-start')}>
              <div
                className={cn(
                  'max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                  m.role === 'user' ? 'rounded-br-md bg-ink text-canvas' : 'rounded-bl-md bg-sunken text-ink'
                )}
              >
                {m.typed ? <Typed text={m.text} onDone={() => setDone((d) => ({ ...d, [m.id]: true }))} /> : m.text}
              </div>
              {m.hotels && (m.typed ? done[m.id] : true) && (
                <ul className="w-full space-y-2 animate-in fade-in slide-in-from-bottom-2">
                  {m.hotels.map((h) => (
                    <li key={h.id}>
                      <Link
                        to={`/hotels/${h.id}`}
                        onClick={() => setConciergeOpen(false)}
                        className="flex gap-3 rounded-2xl border border-ink/10 bg-surface p-2.5 transition hover:border-accent/50 hover:shadow-card"
                      >
                        <img src={photo(h.images[0], 200)} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                        <span className="min-w-0 flex-1">
                          <Stars count={h.stars} />
                          <span className="block truncate font-display text-base leading-tight text-ink">{h.name}</span>
                          <span className="block truncate text-xs text-ink-mute">
                            {h.city} - from {money(h.fromPrice)} / night - {h.rating.toFixed(1)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {thinking && (
            <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md bg-sunken px-4 py-3" aria-label="Thinking">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-ink-mute" style={{ animationDelay: `${i * 140}ms` }} />
              ))}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-ink/10 p-4">
          <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ask(s)}
                className="shrink-0 rounded-full border border-ink/15 px-3.5 py-1.5 text-xs font-medium text-ink-soft transition hover:border-accent hover:text-accent"
              >
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="flex items-center gap-2 rounded-full border border-ink/15 bg-canvas p-1.5 pl-4 focus-within:border-accent">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your ideal trip"
              aria-label="Message the concierge"
              className="h-10 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-mute/70"
            />
            <button type="submit" disabled={!input.trim() || thinking} aria-label="Send" className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white transition hover:bg-accent-dark disabled:opacity-40">
              <ArrowUp className="h-5 w-5" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
