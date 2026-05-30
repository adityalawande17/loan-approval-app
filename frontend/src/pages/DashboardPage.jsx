import { useState, useEffect, useCallback } from "react";
import { api } from "../api";
import styles from "./DashboardPage.module.css";

const STATUS_COLORS = {
  pending: {
    bg: "rgba(245,158,11,0.12)",
    border: "rgba(245,158,11,0.35)",
    text: "#f59e0b",
  },
  approved: {
    bg: "rgba(16,185,129,0.12)",
    border: "rgba(16,185,129,0.35)",
    text: "#10b981",
  },
  rejected: {
    bg: "rgba(239,68,68,0.12)",
    border: "rgba(239,68,68,0.35)",
    text: "#ef4444",
  },
};

const LANG_COLORS = {
  Hindi: "#f97316",
  Tamil: "#ec4899",
  Telugu: "#06b6d4",
  Marathi: "#8b5cf6",
  English: "#10b981",
};

function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS.pending;
  return (
    <span
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        color: c.text,
        padding: "3px 10px",
        borderRadius: 20,
        fontSize: 12,
        fontWeight: 500,
        textTransform: "capitalize",
        whiteSpace: "nowrap",
      }}
    >
      {status}
    </span>
  );
}

function LangBadge({ lang }) {
  const color = LANG_COLORS[lang] || "#8a8a9a";
  return (
    <span
      style={{
        background: `color-mix(in srgb, ${color} 14%, transparent)`,
        border: `1px solid color-mix(in srgb, ${color} 35%, transparent)`,
        color,
        padding: "3px 10px",
        borderRadius: 20,
        fontSize: 12,
        fontWeight: 500,
        whiteSpace: "nowrap",
      }}
    >
      {lang}
    </span>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statLabel}>{label}</div>
      <div className={styles.statValue} style={accent ? { color: accent } : {}}>
        {value}
      </div>
    </div>
  );
}

export default function DashboardPage({ onGoToApply }) {
  const [apps, setApps] = useState([]);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(null); // id being updated

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [appData, sumData] = await Promise.all([
        api.getApplications(status, search),
        api.getSummary(),
      ]);
      setApps(appData.applications);
      setSummary(sumData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => fetchAll(), 350);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line

  async function handleStatusUpdate(id, newStatus) {
    setUpdating(id);
    try {
      await api.updateStatus(id, newStatus);
      // Update in local state without reload
      setApps((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a)),
      );
      // Refresh summary counts
      const sumData = await api.getSummary();
      setSummary(sumData);
    } catch (err) {
      alert("Failed to update: " + err.message);
    } finally {
      setUpdating(null);
    }
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function formatAmount(n) {
    return "₹" + Number(n).toLocaleString("en-IN");
  }

  return (
    <div className={styles.wrap}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <div className={styles.headerAccent}>AGENT DASHBOARD</div>
          <h1 className={styles.title}>Loan Applications</h1>
        </div>
      </div>

      {/* Stats bar */}
      {summary && (
        <div className={styles.statsBar + " fade-up"}>
          <StatCard label="Total Applications" value={summary.total} />
          <StatCard
            label="Total Amount Requested"
            value={formatAmount(summary.total_amount)}
            accent="var(--accent2)"
          />
          <StatCard
            label="Pending"
            value={summary.pending}
            accent="var(--amber)"
          />
          <StatCard
            label="Approved"
            value={summary.approved}
            accent="var(--green)"
          />
          <StatCard
            label="Rejected"
            value={summary.rejected}
            accent="var(--red)"
          />
        </div>
      )}

      {/* Filters */}
      <div className={styles.filters}>
        <input
          className={styles.searchInput}
          placeholder="Search by name or mobile…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className={styles.statusSelect}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
          }}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Table */}
      {error && <div className={styles.errorBox}>{error}</div>}

      {loading ? (
        <div className={styles.loading}>
          <div
            className="spin"
            style={{
              width: 32,
              height: 32,
              border: "3px solid var(--border2)",
              borderTopColor: "var(--accent)",
              borderRadius: "50%",
            }}
          />
        </div>
      ) : apps.length === 0 ? (
        <div className={styles.empty}>
          <p>No applications found</p>
          <span>Try adjusting your filters or submit a new application.</span>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Mobile</th>
                <th>Amount</th>
                <th>Purpose</th>
                <th>Language</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((app, i) => (
                <tr
                  key={app.id}
                  style={{ animationDelay: `${i * 30}ms` }}
                  className={styles.tableRow}
                >
                  <td className={styles.nameCell}>
                    <div className={styles.avatar}>
                      {app.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className={styles.name}>{app.name}</div>
                      <div className={styles.idSmall}>
                        {app.id.split("-")[0]}…
                      </div>
                    </div>
                  </td>
                  <td className={styles.mono}>{app.mobile}</td>
                  <td className={styles.amount}>{formatAmount(app.amount)}</td>
                  <td>{app.purpose}</td>
                  <td>
                    <LangBadge lang={app.language} />
                  </td>
                  <td className={styles.date}>{formatDate(app.created_at)}</td>
                  <td>
                    <StatusBadge status={app.status} />
                  </td>
                  <td>
                    {app.status === "pending" ? (
                      <div className={styles.actionBtns}>
                        <button
                          className={styles.approveBtn}
                          disabled={updating === app.id}
                          onClick={() => handleStatusUpdate(app.id, "approved")}
                        >
                          {updating === app.id ? "…" : "✓"}
                        </button>
                        <button
                          className={styles.rejectBtn}
                          disabled={updating === app.id}
                          onClick={() => handleStatusUpdate(app.id, "rejected")}
                        >
                          {updating === app.id ? "…" : "✗"}
                        </button>
                      </div>
                    ) : (
                      <span className={styles.noAction}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
