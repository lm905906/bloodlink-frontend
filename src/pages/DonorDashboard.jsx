import { useState, useEffect, useCallback } from "react";
import {
  getDonorProfile,
  getDonorDonationHistory,
  updateDonorAvailability,
} from "../services/api";
import { connectSocket, offEvent, emitDonorResponse } from "../services/socket";
import "./DonorDashboard.css";

// Demo donor ID — in a real app pull this from auth context / localStorage
const DEMO_DONOR_ID = localStorage.getItem("donorId") || "demo-donor-001";

export default function DonorDashboard() {
  const [donor, setDonor]         = useState(null);
  const [history, setHistory]     = useState([]);
  const [requests, setRequests]   = useState([]); // live incoming requests
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [toggling, setToggling]   = useState(false);

  // ── Fetch donor data ───────────────────────────────────────────────────────
  const loadDonor = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [profileRes, historyRes] = await Promise.all([
        getDonorProfile(DEMO_DONOR_ID),
        getDonorDonationHistory(DEMO_DONOR_ID),
      ]);
      setDonor(profileRes.data?.donor || profileRes.data);
      setHistory(historyRes.data?.donations || historyRes.data || []);
    } catch (err) {
      setError(err.message);
      // Use mock data so the UI is still visible during development
      setDonor({
        _id: DEMO_DONOR_ID,
        name: "Arjun Sharma",
        bloodGroup: "O+",
        city: "Hyderabad",
        phone: "+91 98765 43210",
        available: true,
        totalDonations: 4,
        lastDonated: "2024-11-15",
      });
      setHistory([
        { _id: "d1", date: "2024-11-15", hospital: "AIIMS Hyderabad", units: 1 },
        { _id: "d2", date: "2024-08-02", hospital: "Care Hospital",    units: 1 },
        { _id: "d3", date: "2024-04-20", hospital: "Yashoda Hospital", units: 1 },
        { _id: "d4", date: "2023-12-10", hospital: "KIMS Hospital",    units: 1 },
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDonor(); }, [loadDonor]);

  // ── Live socket for incoming requests ─────────────────────────────────────
  useEffect(() => {
    const socket = connectSocket(DEMO_DONOR_ID);

    const handleRequest = (data) => {
      setRequests((prev) => [{ ...data, id: Date.now() }, ...prev].slice(0, 10));
    };

    socket.on("blood_request", handleRequest);
    return () => offEvent("blood_request", handleRequest);
  }, []);

  // ── Toggle availability ────────────────────────────────────────────────────
  const toggleAvailability = async () => {
    if (!donor) return;
    setToggling(true);
    try {
      await updateDonorAvailability(donor._id, !donor.available);
      setDonor((d) => ({ ...d, available: !d.available }));
    } catch {
      /* silent fail in demo */
    } finally {
      setToggling(false);
    }
  };

  // ── Respond to request ─────────────────────────────────────────────────────
  const respondToRequest = (reqId, accept) => {
    emitDonorResponse({ requestId: reqId, donorId: DEMO_DONOR_ID, accept });
    setRequests((prev) => prev.filter((r) => r.id !== reqId));
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <main className="page">
        <div className="dash-loading">
          <span className="spinner-lg" aria-label="Loading" />
          <p className="text-muted">Loading dashboard…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page-wide">
      <header className="dash-header">
        <p className="section-title">Donor Dashboard</p>
        <div className="dash-header__row">
          <h1 className="dash-title">
            Welcome,<br />
            <span className="dash-name">{donor?.name ?? "—"}</span>
          </h1>
          <div className="dash-badge">
            <span className="dash-blood-group">{donor?.bloodGroup}</span>
          </div>
        </div>
      </header>

      {error && (
        <div className="dash-notice">
          ⚠ Could not reach server — showing cached data.
        </div>
      )}

      {/* Stats row */}
      <div className="dash-stats">
        {[
          { label: "Total Donations",  value: donor?.totalDonations ?? 0 },
          { label: "Lives Impacted",   value: (donor?.totalDonations ?? 0) * 3 },
          { label: "City",             value: donor?.city ?? "—" },
          { label: "Last Donated",     value: donor?.lastDonated ? new Date(donor.lastDonated).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—" },
        ].map(({ label, value }) => (
          <div key={label} className="stat-card card">
            <p className="stat-label section-title">{label}</p>
            <p className="stat-value">{value}</p>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        {/* Left column */}
        <div className="dash-col">
          {/* Availability toggle */}
          <div className="card avail-card">
            <p className="section-title">Availability</p>
            <div className="avail-row">
              <div>
                <p className="avail-status">
                  {donor?.available ? (
                    <><span className="dot dot--green" /> Available to donate</>
                  ) : (
                    <><span className="dot dot--red" /> Currently unavailable</>
                  )}
                </p>
                <p className="text-muted avail-hint" style={{ fontSize: "0.78rem", marginTop: 4 }}>
                  Toggle to let requesters know if you can donate.
                </p>
              </div>
              <button
                className={`toggle-btn ${donor?.available ? "toggle-btn--on" : ""}`}
                onClick={toggleAvailability}
                disabled={toggling}
                aria-label="Toggle availability"
              >
                <span className="toggle-knob" />
              </button>
            </div>
          </div>

          {/* Donation history */}
          <div className="card mt-3">
            <p className="section-title">Donation History</p>
            {history.length === 0 ? (
              <p className="text-muted" style={{ fontSize: "0.85rem", marginTop: "0.8rem" }}>
                No donations recorded yet.
              </p>
            ) : (
              <ul className="history-list">
                {history.map((d) => (
                  <li key={d._id} className="history-item">
                    <div className="history-date">
                      {new Date(d.date).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </div>
                    <div className="history-info">
                      <span className="history-hospital">{d.hospital}</span>
                      <span className="history-units text-muted">
                        {d.units} unit{d.units > 1 ? "s" : ""}
                      </span>
                    </div>
                    <span className="history-tag">Donated</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right column — live requests */}
        <div className="dash-col">
          <div className="card live-card">
            <div className="live-header">
              <p className="section-title">Live Requests</p>
              {requests.length > 0 && (
                <span className="live-badge">{requests.length}</span>
              )}
            </div>
            <p className="text-muted live-sub">
              Incoming requests compatible with your blood group.
            </p>
            {requests.length === 0 ? (
              <div className="live-empty">
                <span className="live-pulse" aria-hidden="true" />
                <p>Listening for requests…</p>
              </div>
            ) : (
              <ul className="live-list">
                {requests.map((req) => (
                  <li key={req.id} className="live-item">
                    <div className="live-item__top">
                      <span className="live-item__group">{req.bloodGroup}</span>
                      <span className="live-item__urgency live-item__urgency--urgent">
                        {req.urgency ?? "urgent"}
                      </span>
                    </div>
                    <p className="live-item__hospital">
                      {req.hospital}, {req.city}
                    </p>
                    {req.notes && (
                      <p className="live-item__notes text-muted">{req.notes}</p>
                    )}
                    <div className="live-item__actions">
                      <button
                        className="btn btn-primary"
                        onClick={() => respondToRequest(req.id, true)}
                      >
                        I can donate
                      </button>
                      <button
                        className="btn btn-ghost"
                        onClick={() => respondToRequest(req.id, false)}
                      >
                        Skip
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
