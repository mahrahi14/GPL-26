import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, ChevronRight, MapPin, ShieldCheck, Sparkles, Trophy, UsersRound } from "lucide-react";
import { Link } from "wouter";
import { GPL_LOGO, SectionHeading, StatusPill } from "@/components/SiteShell";
import { trpc } from "@/lib/trpc";

const deadline = new Date("2026-12-15T23:59:59+06:00");
function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id); }, []);
  const parts = useMemo(() => {
    const diff = Math.max(0, deadline.getTime() - now);
    return { days: Math.floor(diff / 86400000), hours: Math.floor(diff / 3600000) % 24, mins: Math.floor(diff / 60000) % 60, secs: Math.floor(diff / 1000) % 60 };
  }, [now]);
  return <div className="countdown-row">{[[parts.days, "days"], [parts.hours, "hrs"], [parts.mins, "min"], [parts.secs, "sec"]].map(([value, label]) => <div className="countdown-cell" key={label}><strong>{String(value).padStart(2, "0")}</strong><span>{label}</span></div>)}</div>;
}

export default function Home() {
  const config = trpc.site.config.useQuery();
  return <>
    <section className="hero-section">
      <div className="hero-stripe stripe-one" /><div className="hero-stripe stripe-two" />
      <div className="shell hero-grid">
        <div className="hero-copy"><StatusPill tone="lime"><span className="live-dot" /> Season 01 · Applications open</StatusPill><h1>Cricket, <em>made local.</em><br /><span>Played premier.</span></h1><p className="hero-lede">গোটারগ্রামের মাঠ থেকে শুরু হচ্ছে একটি নতুন ক্রিকেট অধ্যায়। GPL-2026 শুধু একটি টুর্নামেন্ট নয়—এটি প্রতিভা, প্রতিদ্বন্দ্বিতা আর এলাকার গর্বের মঞ্চ।</p><div className="hero-actions"><Link href="/application" className="button button-lime">আবেদন শুরু করুন <ArrowRight size={18} /></Link><Link href="/about" className="text-link">GPL সম্পর্কে জানুন <ArrowDownRight size={17} /></Link></div><div className="hero-meta"><span><CalendarDays size={16} /> 20 Dec 2026 — 20 Jan 2027</span><span><MapPin size={16} /> গোটারগ্রাম পশ্চিম মাঠ</span></div></div>
        <div className="hero-mark"><div className="mark-orbit orbit-a" /><div className="mark-orbit orbit-b" /><img src={GPL_LOGO} alt="GPL-2026 official logo" /><div className="mark-caption"><span>GPL</span><b>2026</b><small>Every Year · One Champion</small></div></div>
      </div>
      <div className="shell deadline-panel"><div><span className="eyebrow light-eyebrow">Registration closes</span><h3>১৫ ডিসেম্বর, রাত ১১:৫৯</h3><p>Player ও Franchise—দুই ধরনের আবেদন একই জায়গায়। সময় শেষ হলে ফর্ম স্বয়ংক্রিয়ভাবে বন্ধ হয়ে যাবে।</p></div><Countdown /></div>
    </section>

    <section className="shell quick-stats"><div className="stat-card stat-highlight"><span className="stat-icon"><Trophy /></span><strong>৬</strong><span>Official franchises</span></div><div className="stat-card"><span className="stat-icon"><UsersRound /></span><strong>∞</strong><span>Local cricket talent</span></div><div className="stat-card"><span className="stat-icon"><CalendarDays /></span><strong>০১</strong><span>Champion of GPL-2026</span></div><div className="stat-card"><span className="stat-icon"><ShieldCheck /></span><strong>১০০%</strong><span>Community spirit</span></div></section>

    <section className="shell content-section intro-section"><div className="intro-index">01 <span>THE LEAGUE</span></div><div className="intro-copy"><SectionHeading eyebrow="The GPL promise" title="Every Year. One Champion. Pure Cricket." description="আলোর দিশারি ইসালামী যুব সংগঠনের আয়োজনে GPL-2026 গোটারগ্রাম, জকিগঞ্জ, সিলেটের ক্রিকেটপ্রেমীদের জন্য তৈরি একটি প্রতিযোগিতামূলক স্থানীয় লীগ।" /><Link className="arrow-link" href="/about">পুরো গল্প পড়ুন <ArrowRight size={17} /></Link></div><div className="intro-note"><Sparkles size={21} /><p>“মাঠে পরিচয় তৈরি হয়। GPL সেই পরিচয়কে একটি লীগে রূপ দেয়।”</p><span>— Tournament desk</span></div></section>

    <section className="dark-band"><div className="shell content-section"><SectionHeading light eyebrow="Choose your lane" title="আপনি কোন জার্সিতে আসছেন?" description="একটি মাত্র আবেদন পেজ থেকে Player অথবা Franchise বেছে নিন।" /><div className="application-teasers"><Link href="/application?type=player" className="teaser-card player-card"><div><span className="teaser-number">01</span><h3>Player</h3><p>নিজের খেলা, নিজের সুযোগ।</p></div><ArrowUpRightIcon /></Link><Link href="/application?type=franchise" className="teaser-card franchise-card"><div><span className="teaser-number">02</span><h3>Franchise</h3><p>আপনার দল, GPL-এর মঞ্চে।</p></div><ArrowUpRightIcon /></Link></div></div></section>

    <section className="shell content-section franchise-preview"><div className="franchise-heading"><SectionHeading eyebrow="The contenders" title="৬টি দল। এক ট্রফি।" description="আপনার পছন্দের ফ্রাঞ্চাইজি নির্বাচন করে আবেদন করুন।" /><Link href="/teams" className="arrow-link">দলগুলো দেখুন <ArrowRight size={17} /></Link></div><div className="team-ribbon">{["The Royals", "The Warriors", "The Hunters", "The Lions", "The Sixers", "The Fortune"].map((name, i) => <div className="team-chip" key={name}><span>0{i + 1}</span><b>{name}</b><ChevronRight size={15} /></div>)}</div></section>

    <section className="shell news-strip"><div><span className="eyebrow">From the desk</span><h2>GPL-2026 is<br /><em>on the way.</em></h2></div><div className="news-item"><span className="news-date">25 NOV 2026</span><h3>রেজিস্ট্রেশন শুরু হয়েছে</h3><p>Player ও Franchise আবেদন এখন অনলাইনে। ফি পাঠিয়ে Transaction ID দিয়ে ফাইনাল সাবমিট করুন।</p><Link href="/news" className="arrow-link">সব আপডেট <ArrowRight size={17} /></Link></div><div className="news-item muted-news"><span className="news-date">COMING SOON</span><h3>Fixture reveal</h3><p>ম্যাচের সময়সূচি ও স্কোর আপডেট এখানে প্রকাশিত হবে।</p></div></section>

    <section className="shell final-cta"><div><span className="eyebrow">Ready for the league?</span><h2>মাঠে দেখা হবে।</h2></div><Link href="/application" className="button button-blue">Apply to GPL-2026 <ArrowRight size={18} /></Link></section>
    <div className="sr-only">{config.data?.isOpen ? "Applications are open" : "Applications are closed"}</div>
  </>;
}

function ArrowUpRightIcon() { return <span className="teaser-arrow"><ArrowUpRight size={20} /></span>; }
