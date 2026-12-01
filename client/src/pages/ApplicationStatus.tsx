import { FormEvent, useState } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2, Download, Printer, Search, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import { StatusPill } from "@/components/SiteShell";
import { GPL_LOGO } from "@/components/SiteShell";
import { trpc } from "@/lib/trpc";

type Lookup = { applicationId: string; phone: string };
type StatusValue = "pending" | "under_review" | "approved" | "rejected";

const statusCopy: Record<StatusValue, { label: string; tone: "blue" | "gold" | "lime" | "muted"; message: string }> = {
  pending: { label: "Pending", tone: "blue", message: "আপনার আবেদনটি জমা হয়েছে এবং review queue-তে আছে।" },
  under_review: { label: "Under review", tone: "gold", message: "আপনার আবেদনটি এখন আয়োজক কমিটি যাচাই করছে।" },
  approved: { label: "Approved", tone: "lime", message: "অভিনন্দন! আপনার GPL-2026 application approved হয়েছে।" },
  rejected: { label: "Rejected", tone: "muted", message: "দুঃখিত, এই আবেদনটি approved হয়নি। প্রয়োজনে আয়োজক কমিটির সঙ্গে যোগাযোগ করুন।" },
};

export default function ApplicationStatus() {
  const [form, setForm] = useState({ applicationId: "", phone: "" });
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const status = trpc.applications.status.useQuery(lookup ?? { applicationId: "", phone: "" }, {
    enabled: Boolean(lookup),
    retry: false,
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setLookup({ applicationId: form.applicationId.trim().toUpperCase(), phone: form.phone.trim() });
  };

  const downloadCard = () => {
    const card = document.getElementById("gpl-id-card");
    if (!card || !status.data) return;
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${status.data.applicationId} · GPL-2026 ID Card</title><style>body{margin:0;padding:32px;background:#eef4f8;font-family:Arial,sans-serif}.gpl-id-card{width:720px;max-width:100%;margin:auto;border-radius:24px;overflow:hidden;background:#071426;color:#fff;box-shadow:0 18px 45px #07142633}.id-card-top{padding:22px 28px;display:flex;align-items:center;gap:16px;background:#0b2c4d}.id-card-top img{width:68px;height:68px;object-fit:contain;background:#fff;border-radius:14px}.id-card-top b{display:block;font-size:22px}.id-card-top small{letter-spacing:2px;color:#91e9ff}.id-card-body{padding:30px;display:flex;gap:26px;align-items:center}.id-card-photo{width:160px;height:190px;border-radius:18px;overflow:hidden;background:#0aa8f5;display:grid;place-items:center;font-size:48px;font-weight:800}.id-card-photo img{width:100%;height:100%;object-fit:cover}.id-card-info small{display:block;color:#91e9ff;letter-spacing:1px;margin-top:14px}.id-card-info h1{margin:4px 0;font-size:34px}.id-card-info p{margin:6px 0;color:#d9e7f1}.id-card-footer{padding:15px 30px;background:#0aa8f5;color:#061321;font-weight:700;letter-spacing:.5px}@media(max-width:600px){.id-card-body{padding:20px;gap:15px}.id-card-photo{width:110px;height:140px}.id-card-info h1{font-size:24px}}</style></head><body>${card.outerHTML}</body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${status.data.applicationId}-GPL-2026-ID-card.html`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-frame application-status-page">
      <section className="shell page-intro status-intro">
        <span className="eyebrow">Applicant desk</span>
        <h1>আপনার application status দেখুন।</h1>
        <p>Application ID এবং আবেদন করার সময়ের মোবাইল নম্বর দিয়ে status যাচাই করুন।</p>
      </section>

      <section className="shell status-layout">
        <div className="status-lookup-panel">
          <Link href="/application" className="back-button"><ArrowLeft size={16} /> নতুন আবেদন</Link>
          <div className="form-title"><span className="eyebrow">Secure lookup</span><h2>Application ID দিয়ে খুঁজুন</h2><p>আপনার তথ্য অন্য কারও সঙ্গে share করবেন না।</p></div>
          <form className="application-form status-form" onSubmit={submit}>
            <label className="field"><span>Application ID <i>*</i></span><input required value={form.applicationId} onChange={event => setForm(previous => ({ ...previous, applicationId: event.target.value }))} placeholder="GPL-P-XXXXXXXX" /></label>
            <label className="field"><span>মোবাইল নম্বর <i>*</i></span><input required value={form.phone} onChange={event => setForm(previous => ({ ...previous, phone: event.target.value }))} placeholder="01XXXXXXXXX" /></label>
            <button className="button button-blue" type="submit" disabled={status.isFetching}><Search size={17} /> {status.isFetching ? "Checking…" : "Check status"}</button>
          </form>
          <p className="form-footnote"><ShieldCheck size={15} /> ID এবং phone দুটো মিললেই application details দেখানো হবে।</p>
          {status.error && <div className="form-error" role="alert"><AlertCircle size={17} /> {status.error.message}</div>}
        </div>

        <div className="status-result-panel">
          {!lookup ? <div className="status-empty"><Search size={28} /><h3>আপনার status এখানে দেখা যাবে</h3><p>উপরের form-এ তথ্য দিয়ে Check status চাপুন।</p></div> : status.isLoading ? <div className="status-empty">Checking application…</div> : status.data ? <StatusResult data={status.data} onPrint={() => window.print()} onDownload={downloadCard} /> : <div className="status-empty">কোনো ফলাফল পাওয়া যায়নি।</div>}
        </div>
      </section>
    </div>
  );
}

function StatusResult({ data, onPrint, onDownload }: { data: { applicationId: string; applicationType: "player" | "franchise"; status: StatusValue; fullName: string; preferredFranchise: string | null; ownerName: string | null; playerRole: string | null; photoUrl: string | null; franchiseLogoUrl: string | null }; onPrint: () => void; onDownload: () => void }) {
  const copy = statusCopy[data.status];
  const isPlayer = data.applicationType === "player";
  return <div className="status-result"><div className="result-heading"><div><span className="eyebrow">Application result</span><h2>{data.applicationId}</h2></div><StatusPill tone={copy.tone}>{copy.label}</StatusPill></div><div className="status-message"><CheckCircle2 size={18} /><p>{copy.message}</p></div><div className="result-summary"><div><span>Name</span><b>{data.fullName}</b></div><div><span>Type</span><b>{isPlayer ? "Player" : "Franchise"}</b></div><div><span>{isPlayer ? "Preferred franchise" : "Franchise name"}</span><b>{data.preferredFranchise || "To be assigned"}</b></div></div>{data.status === "approved" && <><div className="id-card-actions"><button className="button button-blue" onClick={onPrint}><Printer size={17} /> Print / Save PDF</button><button className="button button-outline" onClick={onDownload}><Download size={17} /> Download card</button></div><p className="print-note">ID card-টি print করে খেলার দিন সঙ্গে আনুন। “Print / Save PDF” থেকে PDF হিসেবেও সংরক্ষণ করা যাবে।</p><IdCard data={data} isPlayer={isPlayer} /></>}</div>;
}

function IdCard({ data, isPlayer }: { data: { applicationId: string; fullName: string; preferredFranchise: string | null; ownerName: string | null; playerRole: string | null; photoUrl: string | null; franchiseLogoUrl: string | null }; isPlayer: boolean }) {
  const initials = data.fullName.split(/\s+/).map(part => part[0]).join("").slice(0, 2).toUpperCase();
  return <article id="gpl-id-card" className="gpl-id-card"><div className="id-card-top"><img src={data.franchiseLogoUrl || GPL_LOGO} alt="GPL-2026 logo" /><div><b>GPL-2026</b><small>OFFICIAL {isPlayer ? "PLAYER" : "FRANCHISE"} ID CARD</small></div></div><div className="id-card-body">{isPlayer ? <div className="id-card-photo">{data.photoUrl ? <img src={data.photoUrl} alt={`${data.fullName} player`} /> : initials}</div> : <div className="id-card-photo"><img src={data.franchiseLogoUrl || GPL_LOGO} alt={`${data.preferredFranchise || "GPL"} logo`} /></div>}<div className="id-card-info"><small>{isPlayer ? "PLAYER NAME" : "FRANCHISE NAME"}</small><h1>{isPlayer ? data.fullName : data.preferredFranchise || data.fullName}</h1><p><b>{isPlayer ? "Player ID" : "Franchise ID"}:</b> {data.applicationId}</p>{isPlayer && data.preferredFranchise && <p><b>Franchise:</b> {data.preferredFranchise}</p>}{isPlayer && data.playerRole && <p><b>Role:</b> {data.playerRole}</p>}{!isPlayer && data.ownerName && <p><b>Owner:</b> {data.ownerName}</p>}</div></div><div className="id-card-footer">Gotergram Premier League · Every Year. One Champion. Pure Cricket.</div></article>;
}
