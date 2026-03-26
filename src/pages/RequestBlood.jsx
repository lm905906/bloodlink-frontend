import { useState } from "react";
import { createBloodRequest, findCompatibleDonors } from "../services/api";
import "./RequestBlood.css";

const BLOOD_GROUPS = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];
const URGENCY_LEVELS = [
  { value: "critical", label: "Critical — within hours" },
  { value: "urgent",   label: "Urgent — within 24 hrs" },
  { value: "normal",   label: "Normal — within a week" },
];

const INITIAL = {
  patientName: "",
  bloodGroup: "",
  units: "1",
  hospital: "",
  city: "",
  contactName: "",
  contactPhone: "",
  urgency: "urgent",
  notes: "",
};

export default function RequestBlood() {
  const [form, setForm]         = useState(INITIAL);
  const [status, setStatus]     = useState("idle");
  const [error, setError]       = useState("");
  const [donors, setDonors]     = useState(null);
  const [requestId, setReqId]   = useState(null);

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setError("");
    setDonors(null);

    try {
      const res = await createBloodRequest(form);
      const id  = res.data?.request?._id || res.data?._id;
      setReqId(id);

      // Also fetch compatible donors in the same city
      const donorRes = await findCompatibleDonors(form.bloodGroup, form.city);
      setDonors(donorRes.data?.donors || donorRes.data || []);

      setStatus("success");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  };

  return (
    <main className="page">
      <header className="req-header">
        <p className="section-title">Blood Request</p>
        <h1 className="req-title">Request<br />Blood Now.</h1>
        <p className="req-sub text-muted">
          Fill in the details below. Nearby compatible donors will be notified
          instantly via the real-time alert system.
        </p>
      </header>

      <form className="req-form card" onSubmit={handleSubmit} noValidate>
        <fieldset className="form-section">
          <legend className="form-legend">Patient Details</legend>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="patientName">Patient Name</label>
              <input id="patientName" value={form.patientName}
                onChange={set("patientName")} placeholder="Priya Reddy" required />
            </div>
            <div className="field">
              <label htmlFor="bloodGroup">Blood Group Required</label>
              <select id="bloodGroup" value={form.bloodGroup}
                onChange={set("bloodGroup")} required>
                <option value="">Select</option>
                {BLOOD_GROUPS.map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="units">Units Required</label>
              <input id="units" type="number" min="1" max="10"
                value={form.units} onChange={set("units")} required />
            </div>
            <div className="field">
              <label htmlFor="urgency">Urgency Level</label>
              <select id="urgency" value={form.urgency} onChange={set("urgency")}>
                {URGENCY_LEVELS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend className="form-legend">Hospital / Location</legend>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="hospital">Hospital Name</label>
              <input id="hospital" value={form.hospital}
                onChange={set("hospital")} placeholder="AIIMS Hyderabad" required />
            </div>
            <div className="field">
              <label htmlFor="city">City</label>
              <input id="city" value={form.city} onChange={set("city")}
                placeholder="Hyderabad" required />
            </div>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend className="form-legend">Contact Person</legend>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="contactName">Name</label>
              <input id="contactName" value={form.contactName}
                onChange={set("contactName")} placeholder="Rahul Reddy" required />
            </div>
            <div className="field">
              <label htmlFor="contactPhone">Phone</label>
              <input id="contactPhone" type="tel" value={form.contactPhone}
                onChange={set("contactPhone")} placeholder="+91 99887 76655" required />
            </div>
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor="notes">Additional Notes</label>
          <textarea id="notes" rows={2} value={form.notes}
            onChange={set("notes")} placeholder="Thalassemia patient, O+ preferred …" />
        </div>

        {error && (
          <div className="form-error" role="alert">⚠ {error}</div>
        )}

        <button type="submit" className="btn btn-primary req-submit"
          disabled={status === "loading"}>
          {status === "loading"
            ? <><span className="spinner" aria-hidden="true" /> Sending alert…</>
            : "Send Blood Request →"}
        </button>
      </form>

      {/* Matched donors */}
      {status === "success" && (
        <section className="req-donors mt-4" aria-live="polite">
          <div className="req-donors__header">
            <p className="section-title">Request Sent</p>
            <h2 className="req-donors__title">
              {donors && donors.length > 0
                ? `${donors.length} compatible donor${donors.length > 1 ? "s" : ""} found nearby`
                : "No donors found in this city right now"}
            </h2>
            {requestId && (
              <p className="req-donors__id text-muted">
                Request ID: <code>{requestId}</code>
              </p>
            )}
          </div>

          {donors && donors.length > 0 && (
            <ul className="donors-list">
              {donors.map((d) => (
                <li key={d._id} className="donor-card card">
                  <div className="donor-card__group">{d.bloodGroup}</div>
                  <div className="donor-card__info">
                    <span className="donor-card__name">{d.name}</span>
                    <span className="donor-card__city text-muted">{d.city}</span>
                  </div>
                  <a href={`tel:${d.phone}`} className="btn btn-ghost donor-card__call">
                    Call
                  </a>
                </li>
              ))}
            </ul>
          )}

          <button className="btn btn-ghost mt-3"
            onClick={() => { setForm(INITIAL); setStatus("idle"); setDonors(null); }}>
            New Request
          </button>
        </section>
      )}
    </main>
  );
}
