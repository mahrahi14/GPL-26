import { useMemo, useState } from "react";
import { AlertCircle, ArrowRight, LockKeyhole, RefreshCcw, Search, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import { StatusPill } from "@/components/SiteShell";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

const ADMIN_EMAIL = "mahrahi774@gmail.com";
const statusLabels: Record<string, string> = {
  pending: "Pending",
  under_review: "Under review",
  approved: "Approved",
  rejected: "Rejected",
};

type ApplicationStatus = "pending" | "under_review" | "approved" | "rejected";

export default function Admin() {
  const auth = useAuth();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const isOrganizer = auth.user?.email?.toLowerCase() === ADMIN_EMAIL;
  const apps = trpc.admin.applications.useQuery(undefined, {
    enabled: isOrganizer,
    retry: false,
  });
  const update = trpc.admin.updateStatus.useMutation({
    onMutate: ({ applicationId }) => {
      setUpdatingId(applicationId);
      setUpdateError(null);
    },
    onSuccess: async () => {
      await apps.refetch();
      setUpdatingId(null);
    },
    onError: error => {
      setUpdateError(error.message || "Status update করা যায়নি।");
      setUpdatingId(null);
    },
  });
  const filtered = useMemo(
    () =>
      (apps.data ?? []).filter(
        app =>
          (filter === "all" || app.applicationType === filter || app.status === filter) &&
          [app.applicationId, app.fullName, app.phone, app.transactionId]
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [apps.data, filter, search],
  );

  const handleLogin = () => {
    try {
      setLoginError(null);
      startLogin("/admin");
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "Login শুরু করা যায়নি।");
    }
  };

  if (auth.loading) {
    return (
      <div className="page-frame">
        <div className="shell admin-loading">Loading admin desk…</div>
      </div>
    );
  }

  if (!auth.user) {
    return (
      <div className="page-frame">
        <section className="shell admin-gate">
          <LockKeyhole />
          <StatusPill tone="muted">Protected desk</StatusPill>
          <h1>Admin sign-in required</h1>
          <p>GPL-2026 applications are private. Sign in with the organizer account to continue.</p>
          {loginError && (
            <div className="form-error" role="alert">
              <AlertCircle size={17} /> {loginError}
            </div>
          )}
          <button type="button" onClick={handleLogin} className="button button-blue">
            Sign in <ArrowRight size={17} />
          </button>
        </section>
      </div>
    );
  }

  if (!isOrganizer) {
    return (
      <div className="page-frame">
        <section className="shell admin-gate">
          <ShieldCheck />
          <StatusPill tone="muted">Access restricted</StatusPill>
          <h1>This desk is for the organizer.</h1>
          <p>Signed in as {auth.user.email || auth.user.name}. Use the configured admin email to review applications.</p>
          <Link href="/" className="button button-blue">
            Back to site <ArrowRight size={17} />
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="page-frame admin-page">
      <div className="shell admin-header">
        <div>
          <span className="eyebrow">Organizer desk</span>
          <h1>Applications, in one view.</h1>
          <p>Player ও Franchise আবেদন যাচাই করে status আপডেট করুন।</p>
        </div>
        <div className="admin-user">
          <span>Signed in</span>
          <b>{auth.user.name || auth.user.email}</b>
          <button type="button" onClick={() => auth.logout()}>Log out</button>
        </div>
      </div>

      <section className="shell admin-toolbar">
        <div className="search-box">
          <Search size={17} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ID, নাম, ফোন বা Txn ID" />
        </div>
        <div className="filter-tabs">
          {[["all", "All"], ["player", "Players"], ["franchise", "Franchises"], ["pending", "Pending"]].map(([value, label]) => (
            <button type="button" key={value} className={filter === value ? "selected" : ""} onClick={() => setFilter(value)}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="refresh-button" onClick={() => apps.refetch()} disabled={apps.isFetching}>
          <RefreshCcw size={16} /> {apps.isFetching ? "Refreshing…" : "Refresh"}
        </button>
      </section>

      {apps.error && (
        <section className="shell form-error admin-error" role="alert">
          <AlertCircle size={17} /> {apps.error.message || "Applications load করা যায়নি।"}
        </section>
      )}
      {updateError && (
        <section className="shell form-error admin-error" role="alert">
          <AlertCircle size={17} /> {updateError}
        </section>
      )}

      <section className="shell admin-stats">
        <div><span>Total applications</span><strong>{apps.data?.length ?? 0}</strong></div>
        <div><span>Players</span><strong>{apps.data?.filter(a => a.applicationType === "player").length ?? 0}</strong></div>
        <div><span>Franchises</span><strong>{apps.data?.filter(a => a.applicationType === "franchise").length ?? 0}</strong></div>
        <div><span>Pending review</span><strong>{apps.data?.filter(a => a.status === "pending").length ?? 0}</strong></div>
      </section>

      <section className="shell admin-table-wrap">
        {apps.isLoading ? (
          <div className="empty-admin">Loading applications…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-admin">কোনো আবেদন পাওয়া যায়নি।</div>
        ) : (
          <div className="admin-table">
            {filtered.map(app => (
              <article className="admin-row" key={app.applicationId}>
                <div className="admin-main">
                  <span className="admin-id">{app.applicationId}</span>
                  <h3>{app.fullName}</h3>
                  <p>{app.applicationType === "player" ? "Player" : "Franchise"} · {app.phone} · {app.preferredFranchise || "No franchise selected"}</p>
                </div>
                <div className="admin-payment">
                  <span>Txn ID</span>
                  <b>{app.transactionId}</b>
                  <small>{app.paymentMethod.toUpperCase()} · {app.applicationType === "player" ? "20৳" : "500৳"}</small>
                </div>
                <div className="admin-status">
                  <StatusPill tone={app.status === "approved" ? "lime" : app.status === "rejected" ? "muted" : app.status === "under_review" ? "gold" : "blue"}>
                    {statusLabels[app.status]}
                  </StatusPill>
                  <select
                    value={app.status}
                    disabled={updatingId === app.applicationId}
                    onChange={e => update.mutate({ applicationId: app.applicationId, status: e.target.value as ApplicationStatus })}
                  >
                    <option value="pending">Pending</option>
                    <option value="under_review">Under review</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  {updatingId === app.applicationId && <small>Saving…</small>}
                </div>
                <details className="admin-details">
                  <summary>View details <ArrowRight size={15} /></summary>
                  <div className="detail-grid">
                    <p><span>Email</span>{app.email || "—"}</p>
                    <p><span>Address</span>{app.address || "—"}</p>
                    <p><span>Player role</span>{app.playerRole || "—"}</p>
                    <p><span>Owner / manager</span>{[app.ownerName, app.managerName].filter(Boolean).join(" / ") || "—"}</p>
                    <p><span>Team profile</span>{app.teamDescription || "—"}</p>
                    <p><span>Submitted</span>{new Date(app.createdAt).toLocaleString("en-BD")}</p>
                  </div>
                </details>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
