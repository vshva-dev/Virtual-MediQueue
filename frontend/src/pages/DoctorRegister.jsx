import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Stethoscope } from "lucide-react";

import { api, errorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { AvailabilityFields } from "../components/AvailabilityFields.jsx";

export default function DoctorRegister() {
    const { refreshUser } = useAuth();
    const navigate = useNavigate();
    const [busy, setBusy] = useState(false);
    const [form, setForm] = useState({
        fullname: "",
        hospitalname: "",
        email: "",
        phone: "",
        address: "",
        gender: "Male",
        specializations: "",
        qualifications: "",
        bio: "",
        availability: [{ day: "Monday", start: "09:00", end: "17:00" }],
    });

    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

    const submit = async (e) => {
        e.preventDefault();

        // Validate slots
        for (const s of form.availability) {
            if (s.start >= s.end) {
                toast.error(`On ${s.day}, end time must be after start time`);
                return;
            }
        }

        setBusy(true);
        try {
            await api.post("/doctors/register", form);
            await refreshUser();
            toast.success("Doctor profile created!");
            navigate("/doctors");
        } catch (err) {
            toast.error(errorMessage(err, "Could not register"));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
            <header className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                    Doctor onboarding
                </p>
                <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
                    Register your practice with MediQueue.
                </h1>
                <p className="mt-3 max-w-2xl text-ink-600">
                    Add your hospital, contact details, and weekly availability. Patients
                    will be able to book and join your live queue immediately.
                </p>
            </header>

            <form onSubmit={submit} className="space-y-8">
                <div className="card">
                    <h2 className="font-display text-lg font-semibold text-ink-900">
                        Basic information
                    </h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="field-label">Full name</label>
                            <input
                                required
                                value={form.fullname}
                                onChange={set("fullname")}
                                className="field-input"
                            />
                        </div>
                        <div>
                            <label className="field-label">Hospital / Clinic</label>
                            <input
                                required
                                value={form.hospitalname}
                                onChange={set("hospitalname")}
                                className="field-input"
                            />
                        </div>
                        <div>
                            <label className="field-label">Email</label>
                            <input
                                required
                                type="email"
                                value={form.email}
                                onChange={set("email")}
                                className="field-input"
                            />
                        </div>
                        <div>
                            <label className="field-label">Phone (10 digits)</label>
                            <input
                                required
                                value={form.phone}
                                onChange={set("phone")}
                                className="field-input"
                                placeholder="9876543210"
                                pattern="\d{10}"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="field-label">Address</label>
                            <input
                                required
                                value={form.address}
                                onChange={set("address")}
                                className="field-input"
                            />
                        </div>
                        <div>
                            <label className="field-label">Gender</label>
                            <select
                                value={form.gender}
                                onChange={set("gender")}
                                className="field-input"
                            >
                                <option>Male</option>
                                <option>Female</option>
                                <option>Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="field-label">Specialization</label>
                            <input
                                required
                                value={form.specializations}
                                onChange={set("specializations")}
                                className="field-input"
                                placeholder="Cardiology"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="field-label">Qualifications</label>
                            <input
                                required
                                value={form.qualifications}
                                onChange={set("qualifications")}
                                className="field-input"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="field-label">
                                Short bio <span className="text-ink-400">(optional)</span>
                            </label>
                            <textarea
                                rows={3}
                                value={form.bio}
                                onChange={set("bio")}
                                className="field-input resize-none"
                                placeholder="A brief introduction patients will see on your profile."
                                maxLength={1000}
                            />
                        </div>
                    </div>
                </div>

                <div className="card">
                    <h2 className="font-display text-lg font-semibold text-ink-900">
                        Weekly availability
                    </h2>
                    <p className="mt-1 text-sm text-ink-500">
                        Patients can only book during these windows.
                    </p>
                    <div className="mt-5">
                        <AvailabilityFields
                            value={form.availability}
                            onChange={(availability) => setForm((previous) => ({ ...previous, availability }))}
                            disabled={busy}
                            maxWindows={7}
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="btn-ghost"
                    >
                        Cancel
                    </button>
                    <button type="submit" disabled={busy} className="btn-primary">
                        <Stethoscope size={16} />
                        {busy ? "Submitting…" : "Register profile"}
                    </button>
                </div>
            </form>
        </section>
    );
}
