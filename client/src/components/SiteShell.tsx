import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, Facebook, Mail, MapPin, Menu, X } from "lucide-react";

export const GPL_LOGO = "/manus-storage/GPL_2026_cricket_logo_design_9d439dc0_2K_6bcf2070.jpg";

const navItems = [
  ["Home", "/"], ["About GPL", "/about"], ["Teams", "/teams"], ["Fixtures", "/fixtures"],
  ["Results", "/results"], ["Points Table", "/points-table"], ["News", "/news"], ["Rules", "/rules"],
] as const;

export function SiteShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  return (
    <div className="min-h-screen bg-[#f4f7fb] text-[#0b1a34]">
      <div className="announcement-bar"><span className="live-dot" /> GPL-2026 applications are open until <strong>15 Dec 2026 · 11:59 PM</strong></div>
      <header className="site-header">
        <div className="shell header-inner">
          <Link href="/" className="brand" onClick={() => setOpen(false)}>
            <img src={GPL_LOGO} alt="Gotergram Premier League GPL-2026" className="brand-logo" />
            <span className="brand-copy"><b>GOTERGRAM</b><small>PREMIER LEAGUE · 2026</small></span>
          </Link>
          <nav className={`main-nav ${open ? "is-open" : ""}`} aria-label="Primary navigation">
            {navItems.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={location === href ? "active" : ""}>{label}</Link>)}
            <Link href="/application" onClick={() => setOpen(false)} className="nav-cta">Apply now <ArrowRight size={15} /></Link>
          </nav>
          <button className="menu-button" aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="shell footer-grid">
          <div><img src={GPL_LOGO} alt="GPL-2026" className="footer-logo" /><p className="footer-kicker">Every Year. One Champion.<br />Pure Cricket.</p></div>
          <div><p className="footer-label">Tournament desk</p><p className="footer-text"><MapPin size={15} /> গোটারগ্রাম পশ্চিম মাঠ<br />গোটারগ্রাম, জকিগঞ্জ, সিলেট</p><p className="footer-text"><Mail size={15} /> hello@gpl-bd.live</p></div>
          <div><p className="footer-label">Explore</p><Link href="/application">Player / Franchise Application</Link><Link href="/sponsors">Sponsors</Link><Link href="/contact">Contact GPL</Link></div>
          <div><p className="footer-label">Follow the league</p><a href="https://www.facebook.com/share/1Dm1TbLWKS/" target="_blank" rel="noreferrer"><Facebook size={15} /> Facebook</a><span className="footer-muted">YouTube link coming soon</span></div>
        </div>
        <div className="shell footer-bottom"><span>© 2026 Gotergram Premier League</span><span>Organized by Alor Dishari Islami Jubo Sangathan</span></div>
      </footer>
    </div>
  );
}

export function SectionHeading({ eyebrow, title, description, light = false }: { eyebrow: string; title: string; description?: string; light?: boolean }) {
  return <div className={`section-heading ${light ? "light" : ""}`}><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{description && <p>{description}</p>}</div>;
}

export function StatusPill({ children, tone = "blue" }: { children: React.ReactNode; tone?: "blue" | "lime" | "gold" | "muted" }) {
  return <span className={`status-pill ${tone}`}>{children}</span>;
}
