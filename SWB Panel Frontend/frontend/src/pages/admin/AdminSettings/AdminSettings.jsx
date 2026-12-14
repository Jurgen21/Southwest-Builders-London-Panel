import { useEffect, useState } from "react";
import "../../owner/CompanySettings/CompanySettings.css";
import { adminFetch } from "../adminApi.jsx";

export default function AdminSettings() {
    const [email, setEmail] = useState("");
    const [originalEmail, setOriginalEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [message, setMessage] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        adminFetch("/api/user/me")
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
                if (!d) return;
                setEmail(d.email ?? "");
                setOriginalEmail(d.email ?? "");
            });
    }, []);

    const handleCancel = () => {
        setEmail(originalEmail);
        setNewPassword("");
        setMessage(null);
    };

    const saveAll = async () => {
        setSaving(true);
        setMessage(null);
        const emailChanged = email !== originalEmail;

        try {
            if (newPassword) {
                if (newPassword.length < 8) {
                    setMessage({ type: "err", text: "Password must be at least 8 characters." });
                    return;
                }
                const r = await adminFetch("/api/admin/changePassword", { method: "PUT", body: { newPassword } });
                if (!r.ok) throw new Error("password");
            }

            if (emailChanged) {
                const r = await adminFetch("/api/admin/profile", { method: "PUT", body: { email } });
                if (!r.ok) throw new Error("profile");
            }

            setOriginalEmail(email);
            setNewPassword("");
            setMessage({
                type: "ok",
                text: emailChanged ? "Saved. Log in again to use the new email." : "Saved.",
            });
        } catch (e) {
            setMessage({ type: "err", text: "Could not save the changes." });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="settingsPage">
            <h2>Settings</h2>

            <div className="businessInfo">
                <p className="intro">Account</p>

                <div className="introDiv">
                    <div className="inputInfo">
                        <label htmlFor="adminEmail">Email</label>
                        <input type="email" id="adminEmail" value={email}
                               onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="inputInfo">
                        <label htmlFor="adminRole">Role</label>
                        <input type="text" id="adminRole" value="ADMIN" disabled />
                    </div>
                    <div className="inputInfo">
                        <label htmlFor="adminPassword">New Password</label>
                        <input type="password" id="adminPassword" placeholder="Leave empty to keep current"
                               value={newPassword} autoComplete="new-password"
                               onChange={(e) => setNewPassword(e.target.value)} />
                    </div>
                </div>
            </div>

            {message && (
                <p style={{ color: message.type === "ok" ? "#4caf50" : "#f44336", fontSize: "13px" }}>
                    {message.text}
                </p>
            )}

            <div className="settingsButton">
                <button className="cancel" onClick={handleCancel} disabled={saving}>Cancel</button>
                <button className="saveChanges" onClick={saveAll} disabled={saving}>
                    {saving ? "Saving..." : "Save changes"} <i className="bi bi-arrow-right-circle"></i>
                </button>
            </div>
        </div>
    );
}