import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Copy, CreditCard, LockKeyhole, Send, ShieldCheck, Trophy, UsersRound } from "lucide-react";
import { Link, useLocation } from "wouter";
import { StatusPill } from "@/components/SiteShell";
import { trpc } from "@/lib/trpc";

type Mode = "player" | "franchise" | null;
const franchises = ["The Royals", "The Warriors", "The Hunters", "The Lions", "The Sixers", "The Fortune"] as const;
type Franchise = typeof franchises[number];

type FormState = {
  applicationType: "player" | "franchise";
  fullName: string;
  phone: string;
  email: string;
  address: string;
  dateOfBirth: string;
  age: string;
  playerRole: string;
  battingStyle: string;
  bowlingStyle: string;
  experience: string;
  jerseySize: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  ownerName: string;
  managerName: string;
  teamDescription: string;
  homeGround: string;
  teamColor: string;
  preferredFranchise: Franchise | "";
  photoData: string;
  paymentMethod: "bkash" | "nagad";
  transactionId: string;
  consent: boolean;
};

const initialForm: FormState = {
  applicationType: "player", fullName: "", phone: "", email: "", address: "", dateOfBirth: "", age: "",
  playerRole: "", battingStyle: "", bowlingStyle: "", experience: "", jerseySize: "", emergencyContactName: "",
  emergencyContactPhone: "", ownerName: "", managerName: "", teamDescription: "", homeGround: "", teamColor: "",
  preferredFranchise: "", photoData: "", paymentMethod: "bkash", transactionId: "", consent: false,
};

export default function Application() {
  const [location, setLocation] = useLocation();
  const config = trpc.site.config.useQuery();
  const [mode, setMode] = useState<Mode>(() => getModeFromUrl());
  const [form, setForm] = useState<FormState>(initialForm);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const submit = trpc.applications.submit.useMutation({
    onSuccess: data => {
      setSuccessId(data.applicationId ?? null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
  });
  const isOpen = config.data?.isOpen !== false;
  const fee = form.applicationType === "player" ? 20 : 500;

  useEffect(() => {
    const next = getModeFromUrl();
    if (next) {
      setMode(next);
      setForm(previous => ({ ...previous, applicationType: next }));
    }
  }, [location]);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setClientError(null);
    setForm(previous => ({ ...previous, [key]: value }));
  };
  const chooseMode = (next: "player" | "franchise") => {
    setMode(next);
    setForm(previous => ({ ...previous, applicationType: next }));
    setLocation(`/application?type=${next}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setField("photoData", "");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      event.target.value = "";
      setClientError("শুধু JPG, PNG বা WebP photo upload করুন।");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      event.target.value = "";
      setClientError("Player photo সর্বোচ্চ 2MB হতে হবে।");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setField("photoData", typeof reader.result === "string" ? reader.result : "");
    reader.readAsDataURL(file);
  };
  const submitForm = (event: FormEvent) => {
    event.preventDefault();
    setClientError(null);
    if (!form.consent) {
      setClientError("ফাইনাল সাবমিটের আগে সম্মতির checkbox নির্বাচন করুন।");
      return;
    }
    if (form.applicationType === "player" && !form.photoData) {
      setClientError("Player ID card-এর জন্য একটি photo upload করুন।");
      return;
    }

    // Player applications may leave the franchise preference blank. The API
    // accepts an omitted value, not the empty string sent by a select element.
    submit.mutate({
      ...form,
      preferredFranchise: form.preferredFranchise || undefined,
      consent: true,
    });
  };

  if (successId) {
    return <div className="page-frame"><section className="shell success-panel">
      <div className="success-icon"><CheckCircle2 /></div>
      <StatusPill tone="lime">Application received</StatusPill>
      <h1>আবেদন সফল হয়েছে।</h1>
      <p>আপনার আবেদনটি আমরা পেয়েছি। এই ID-টি সংরক্ষণ করুন—পরবর্তী যোগাযোগে এটি প্রয়োজন হতে পারে।</p>
      <div className="application-id"><span>Application ID</span><strong>{successId}</strong><button onClick={() => navigator.clipboard?.writeText(successId)} aria-label="Copy application ID"><Copy size={17} /></button></div>
      <div className="success-actions"><Link href="/" className="button button-blue">হোমপেজে ফিরুন <ArrowRight size={17} /></Link><button className="text-link" onClick={() => { setSuccessId(null); setMode(null); setForm(initialForm); }}>আরেকটি আবেদন <ArrowRight size={16} /></button></div>
    </section></div>;
  }

  return <div className="page-frame application-page">
    <div className="shell page-intro application-intro"><span className="eyebrow">The application desk</span><h1>GPL-2026-এ আপনার জায়গা নিন।</h1><p>একটি ফর্ম, দুইটি পথ। Player অথবা Franchise—আপনার পরিচয় বেছে নিয়ে আবেদন সম্পন্ন করুন।</p>{config.data?.isOpen && <div className="deadline-chip"><span className="live-dot" /> Open until 15 Dec 2026 · 11:59 PM</div>}</div>
    {!isOpen ? <ClosedPanel /> : !mode ? <ApplicationChooser chooseMode={chooseMode} /> : <section className="shell form-layout">
      <div className="form-main">
        <button className="back-button" onClick={() => { setMode(null); setLocation("/application"); }}><ArrowLeft size={16} /> আবেদন ধরণ বদলান</button>
        <div className="form-title"><span className="eyebrow">Step 02 · Details</span><h2>{mode === "player" ? "Player application" : "Franchise application"}</h2><p>{mode === "player" ? "নিজের ক্রিকেট প্রোফাইল ও যোগাযোগের তথ্য দিন।" : "আপনার প্রস্তাবিত ফ্রাঞ্চাইজির তথ্য দিন।"}</p></div>
        <form onSubmit={submitForm} className="application-form">
          <FormSection title="Basic details" number="01">
            <Field label="আপনার পূর্ণ নাম" required><input value={String(form.fullName)} onChange={event => setField("fullName", event.target.value)} required placeholder={mode === "player" ? "Player name" : "Owner / applicant name"} /></Field>
            <div className="field-row"><Field label="মোবাইল নম্বর" required><input value={String(form.phone)} onChange={event => setField("phone", event.target.value)} required placeholder="01XXXXXXXXX" /></Field><Field label="ইমেইল"><input type="email" value={String(form.email)} onChange={event => setField("email", event.target.value)} placeholder="your@email.com" /></Field></div>
            <Field label="ঠিকানা"><textarea value={String(form.address)} onChange={event => setField("address", event.target.value)} rows={2} placeholder="গ্রাম, ইউনিয়ন, উপজেলা, জেলা" /></Field>
          </FormSection>

          {mode === "player" ? <FormSection title="Player profile" number="02">
            <div className="field-row"><Field label="খেলোয়াড়ের ভূমিকা" required><select value={String(form.playerRole)} onChange={event => setField("playerRole", event.target.value)} required><option value="">নির্বাচন করুন</option><option>Batsman</option><option>Bowler</option><option>All-rounder</option><option>Wicketkeeper</option></select></Field><Field label="Jersey size"><select value={String(form.jerseySize)} onChange={event => setField("jerseySize", event.target.value)}><option value="">নির্বাচন করুন</option><option>S</option><option>M</option><option>L</option><option>XL</option><option>XXL</option></select></Field></div>
            <div className="field-row"><Field label="ব্যাটিং স্টাইল"><select value={String(form.battingStyle)} onChange={event => setField("battingStyle", event.target.value)}><option value="">নির্বাচন করুন</option><option>Right hand</option><option>Left hand</option></select></Field><Field label="বোলিং স্টাইল"><select value={String(form.bowlingStyle)} onChange={event => setField("bowlingStyle", event.target.value)}><option value="">নির্বাচন করুন</option><option>Right-arm fast</option><option>Left-arm fast</option><option>Right-arm spin</option><option>Left-arm spin</option><option>Not applicable</option></select></Field></div>
            <Field label="পছন্দের ফ্রাঞ্চাইজি"><select value={String(form.preferredFranchise)} onChange={event => setField("preferredFranchise", event.target.value as FormState["preferredFranchise"])}><option value="">যেকোনো / পরে নির্ধারিত</option>{franchises.map(name => <option key={name}>{name}</option>)}</select></Field>
            <Field label="আগের খেলার অভিজ্ঞতা"><textarea value={String(form.experience)} onChange={event => setField("experience", event.target.value)} rows={3} placeholder="ক্লাব, টুর্নামেন্ট বা স্থানীয় ক্রিকেটের অভিজ্ঞতা" /></Field>
            <Field label="Player photo (JPG, PNG বা WebP · সর্বোচ্চ 2MB)" required><input type="file" accept="image/jpeg,image/png,image/webp" required={!form.photoData} onChange={handlePhotoChange} />{form.photoData && <img className="photo-preview" src={form.photoData} alt="Player preview" />}</Field>
          </FormSection> : <FormSection title="Franchise profile" number="02">
            <Field label="প্রস্তাবিত ফ্রাঞ্চাইজি নির্বাচন করুন" required><select value={String(form.preferredFranchise)} onChange={event => setField("preferredFranchise", event.target.value as FormState["preferredFranchise"])} required><option value="">একটি ফ্রাঞ্চাইজি বেছে নিন</option>{franchises.map(name => <option key={name}>{name}</option>)}</select></Field>
            <div className="field-row"><Field label="মালিকের নাম" required><input value={String(form.ownerName)} onChange={event => setField("ownerName", event.target.value)} required placeholder="Owner name" /></Field><Field label="ম্যানেজারের নাম"><input value={String(form.managerName)} onChange={event => setField("managerName", event.target.value)} placeholder="Manager name" /></Field></div>
            <div className="field-row"><Field label="হোম গ্রাউন্ড"><input value={String(form.homeGround)} onChange={event => setField("homeGround", event.target.value)} placeholder="যদি থাকে" /></Field><Field label="দলের সম্ভাব্য রং"><input value={String(form.teamColor)} onChange={event => setField("teamColor", event.target.value)} placeholder="যেমন: Navy & Gold" /></Field></div>
            <Field label="ফ্রাঞ্চাইজির সংক্ষিপ্ত পরিচিতি"><textarea value={String(form.teamDescription)} onChange={event => setField("teamDescription", event.target.value)} rows={4} placeholder="আপনার দল, এলাকার পরিচয় ও পরিকল্পনা সম্পর্কে লিখুন" /></Field>
          </FormSection>}

          <FormSection title="Payment & final submit" number="03">
            <div className="payment-instruction"><CreditCard size={21} /><div><b>{fee}৳ Send Money করুন</b><span>bKash বা Nagad · 01613076654</span></div><StatusPill tone="gold">{mode === "player" ? "Player fee" : "Franchise fee"}</StatusPill></div>
            <div className="field-row"><Field label="Payment method" required><select value={String(form.paymentMethod)} onChange={event => setField("paymentMethod", event.target.value as FormState["paymentMethod"])} required><option value="bkash">bKash</option><option value="nagad">Nagad</option></select></Field><Field label="Transaction ID" required><input value={String(form.transactionId)} onChange={event => setField("transactionId", event.target.value)} required placeholder="আপনার Txn ID লিখুন" /></Field></div>
            <label className="consent-line"><input type="checkbox" checked={Boolean(form.consent)} onChange={event => setField("consent", event.target.checked)} required /><span>আমি নিশ্চিত করছি যে দেওয়া তথ্য সঠিক এবং GPL-2026-এর নিয়ম মেনে চলতে সম্মত।</span></label>
            {(clientError || submit.error) && <div className="form-error" role="alert"><AlertCircle size={17} /> {clientError || submit.error?.message}</div>}
            <button className="button button-blue submit-button" type="submit" disabled={submit.isPending}>{submit.isPending ? "Submitting…" : "Final submit"} <Send size={17} /></button>
            <p className="form-footnote"><ShieldCheck size={15} /> আপনার তথ্য শুধুমাত্র GPL-2026 আবেদন যাচাইয়ের জন্য ব্যবহার করা হবে। NID বা জন্মনিবন্ধন প্রয়োজন নেই।</p>
          </FormSection>
        </form>
      </div>
      <aside className="form-aside"><StatusPill tone="lime">{mode === "player" ? "PLAYER 01" : "FRANCHISE 01"}</StatusPill><h3>একবার দেখে নিন</h3><p>ফর্ম সাবমিটের আগে নিশ্চিত করুন:</p><ul><li>সঠিক মোবাইল নম্বর</li><li>পছন্দের ফ্রাঞ্চাইজি</li><li>সঠিক Transaction ID</li><li>সম্মতির checkbox</li></ul><div className="aside-rule" /><p className="aside-small">আবেদন ID স্ক্রিনে দেখানো হবে। সেটি সংরক্ষণ করে রাখুন।</p></aside>
    </section>}
  </div>;
}

function getModeFromUrl(): Mode {
  const value = new URLSearchParams(window.location.search).get("type");
  return value === "player" || value === "franchise" ? value : null;
}

function ClosedPanel() { return <section className="shell closed-panel"><LockKeyhole /><StatusPill tone="muted">Applications closed</StatusPill><h2>এই আসরের আবেদন বন্ধ হয়ে গেছে</h2><p>১৫ ডিসেম্বর ২০২৬ রাত ১১:৫৯ মিনিটের পর নতুন আবেদন গ্রহণ করা হচ্ছে না। GPL-এর খবর ও ফলাফলের জন্য সাইটে থাকুন।</p><Link href="/" className="button button-blue">হোমপেজে ফিরুন <ArrowRight size={17} /></Link></section>; }

function ApplicationChooser({ chooseMode }: { chooseMode: (mode: "player" | "franchise") => void }) { return <section className="shell chooser"><div className="chooser-label"><span className="eyebrow">Step 01 · Choose your entry</span><h2>আপনি কীভাবে GPL-এ আসছেন?</h2><p>আপনার পথ বেছে নিন। পরের ধাপে প্রয়োজনীয় তথ্য ও payment instructions দেওয়া থাকবে।</p></div><div className="chooser-grid"><button onClick={() => chooseMode("player")} className="chooser-card"><span className="chooser-no">01</span><span className="chooser-icon"><UsersRound /></span><h3>Apply as Player</h3><p>নিজের ক্রিকেট প্রোফাইল দিয়ে আবেদন করুন।</p><b>Fee · 20৳ <ArrowRight size={17} /></b></button><button onClick={() => chooseMode("franchise")} className="chooser-card franchise-choice"><span className="chooser-no">02</span><span className="chooser-icon"><Trophy /></span><h3>Apply as Franchise</h3><p>একটি নির্ধারিত ফ্রাঞ্চাইজি বেছে আবেদন করুন।</p><b>Fee · 500৳ <ArrowRight size={17} /></b></button></div><div className="chooser-note"><LockKeyhole size={17} /> ১৫ ডিসেম্বর ২০২৬ রাত ১১:৫৯-এর পর এই পেজ স্বয়ংক্রিয়ভাবে locked হবে।</div><Link className="status-check-link" href="/application/status">আগে আবেদন করেছেন? Application status দেখুন <ArrowRight size={16} /></Link></section>; }
function FormSection({ title, number, children }: { title: string; number: string; children: React.ReactNode }) { return <fieldset className="form-section"><legend><span>{number}</span>{title}</legend>{children}</fieldset>; }
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) { return <label className="field"><span>{label} {required && <i>*</i>}</span>{children}</label>; }
