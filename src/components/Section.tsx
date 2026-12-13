import type { ReactNode } from 'react';

export function Section({ id, label, className = '', children }: {
  id: string; label: string; className?: string; children: ReactNode;
}) {
  return (
    <section id={id} className={`section ${className}`} aria-labelledby={`${id}-label`}>
      <h2 id={`${id}-label`} className="label mono">{label}</h2>
      <div className="section-body">{children}</div>
    </section>
  );
}
