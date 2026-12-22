import type { Copy } from '../content';

export function Header({ t, onToggleLang }: { t: Copy; onToggleLang: () => void }) {
  return (
    <header className="header">
      <a href="#top" className="brand">
        <img src="/logo.svg" alt="" width={22} height={22} />
        <span>Fabian Barzola</span>
      </a>
      <nav aria-label="Principal">
        <a href="#work">{t.nav.work}</a>
        <a href="#now">{t.nav.now}</a>
        <a href="#contact">{t.nav.contact}</a>
        <button type="button" className="lang" onClick={onToggleLang} aria-label={t.nav.switchLabel}>
          {t.nav.switchTo}
        </button>
      </nav>
    </header>
  );
}
