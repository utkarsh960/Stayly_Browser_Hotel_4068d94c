import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

// Sticky in-page navigation that highlights the section currently in view.
export default function SectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id ?? '');

  useEffect(() => {
    const onScroll = () => {
      let current = sections[0]?.id ?? '';
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= 150) current = s.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [sections]);

  return (
    <nav className="glass no-scrollbar sticky top-[76px] z-40 -mx-1 flex gap-1 overflow-x-auto rounded-full p-1.5 shadow-card" aria-label="Sections">
      {sections.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          onClick={(e) => {
            e.preventDefault();
            document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          aria-current={active === s.id ? 'true' : undefined}
          className={cn(
            'whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition',
            active === s.id ? 'bg-ink text-canvas' : 'text-ink-soft hover:bg-ink/5 hover:text-ink'
          )}
        >
          {s.label}
        </a>
      ))}
    </nav>
  );
}
