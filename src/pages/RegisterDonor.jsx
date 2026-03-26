import { useState } from "react";
import { registerDonor } from "../services/api";
import "./RegisterDonor.css";

const BLOOD_GROUPS = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];

const INITIAL = {
  name: "",
  age: "",
  gender: "",
  bloodGroup: "",
  phone: "",
  email: "",
  city: "",
  address: "",
  lastDonated: "",
  medicalConditions: "",
};

export default function RegisterDonor() {
  const [form, setForm]       = useState(INITIAL);
  const [status, setStatus]   = useState("idle"); // idle | loading | success | error
  const [error, setError]     = useState("");
  const [donorId, setDonorId] = useState(null);

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const res = await registerDonor(form);
      setDonorId(res.data?.donor?._id || res.data?._id || "—");
      setStatus("success");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <main className="page">
        <div className="reg-success card">
          <div className="reg-success__icon">✦</div>
          <p className="section-title">Registered</p>
          <h2 className="reg-success__title">You're a lifesaver.</h2>
          <p className="reg-success__sub text-muted">
            Your donor ID has been created. You may receive alerts when compatible
            requests appear in your city.
          </p>
          <div className="reg-success__id">
            <span className="section-title">Donor ID</span>
            <code>{donorId}</code>
          </div>
          <button
            className="btn btn-ghost mt-3"
            onClick={() => { setForm(INITIAL); setStatus("idle"); setDonorId(null); }}
          >
            Register another donor
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="reg-header">
        <p className="section-title">Donor Registration</p>
        <h1 className="reg-title">Give Blood.<br />Save Lives.</h1>
        <p className="reg-sub text-muted">
          One unit of blood can save up to three lives. Complete the form below
          to join our donor network.
        </p>
      </header>

      <form className="reg-form card" onSubmit={handleSubmit} noValidate>
        {/* Personal Info */}
        <fieldset className="form-section">
          <legend className="form-legend">Personal Information</legend>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="name">Full Name</label>
              <input id="name" value={form.name} onChange={set("name")}
                placeholder="Arjun Sharma" required />
            </div>
            <div className="field">
              <label htmlFor="age">Age</label>
              <input id="age" type="number" min="18" max="65"
                value={form.age} onChange={set("age")} placeholder="25" required />
            </div>
            <div className="field">
              <label htmlFor="gender">Gender</label>
              <select id="gender" value={form.gender} onChange={set("gender")} required>
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
                <option>Prefer not to say</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="bloodGroup">Blood Group</label>
              <select id="bloodGroup" value={form.bloodGroup} onChange={set("bloodGroup")} required>
                <option value="">Select</option>
                {BLOOD_GROUPS.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>
        </fieldset>

        {/* Contact */}
        <fieldset className="form-section">
          <legend className="form-legend">Contact Details</legend>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input id="phone" type="tel" value={form.phone} onChange={set("phone")}
                placeholder="+91 98765 43210" required />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={form.email} onChange={set("email")}
                placeholder="arjun@email.com" />
            </div>
            <div className="field">
              <label htmlFor="city">City</label>
              <input id="city" value={form.city} onChange={set("city")}
                placeholder="Hyderabad" required />
            </div>
            <div className="field">
              <label htmlFor="address">Address</label>
              <input id="address" value={form.address} onChange={set("address")}
                placeholder="Banjara Hills, Hyderabad" />
            </div>
          </div>
        </fieldset>

        {/* Medical */}
        <fieldset className="form-section">
          <legend className="form-legend">Medical History</legend>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="lastDonated">Last Donation Date</label>
              <input id="lastDonated" type="date" value={form.lastDonated}
                onChange={set("lastDonated")} />
            </div>
          </div>
          <div className="field mt-2">
            <label htmlFor="medicalConditions">Known Medical Conditions</label>
            <textarea id="medicalConditions" rows={3}
              value={form.medicalConditions}
              onChange={set("medicalConditions")}
              placeholder="None / Hypertension / Diabetes …" />
          </div>
        </fieldset>

        {error && (
          <div className="form-error" role="alert">
            ⚠ {error}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary reg-submit"
          disabled={status === "loading"}
        >
          {status === "loading" ? (
            <><span className="spinner" aria-hidden="true" /> Registering…</>
          ) : (
            "Register as Donor →"
          )}
        </button>
      </form>
    </main>
  );
}
