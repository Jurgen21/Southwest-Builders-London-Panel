import { useEffect, useRef, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../../../components/Sidebar/WorkerSidebar/WorkerSidebar.jsx";
import Navbar from "../../../components/Navbar/WorkerNavbar/WorkerNavbar.jsx";
import "../../owner/CompanySettings/CompanySettings.css";

const API = "http://localhost:8080";

const initials = (u) =>
    `${u.firstName?.[0] ?? ""}${u.lastName?.[0] ?? ""}`.toUpperCase();
const formatDate = (iso) =>
    iso
        ? new Date(iso).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        })
        : "";

function WorkerProfile() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);
    const fileInputRef = useRef(null);

    const [employee, setEmployee] = useState({
        id: "",
        firstName: "",
        lastName: "",
        role: "",
        createdAt: "",
        phone: "",
        photoPath: "",
    });
    const [originalEmployee, setOriginalEmployee] = useState(null);
    const [newPassword, setNewPassword] = useState("");

    const token = localStorage.getItem("token");
    const authHeaders = { Authorization: `Bearer ${token}` };

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            const file = e.target.files[0];
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    useEffect(() => {
        const fetchEmployee = async () => {
            try {
                const res = await fetch(`${API}/api/employee/me`, { headers: authHeaders });
                if (!res.ok) return;
                const e = await res.json();
                const loaded = {
                    id: e.id,
                    firstName: e.firstName ?? "",
                    lastName: e.lastName ?? "",
                    role: e.role ?? "",
                    createdAt: e.createdAt ?? "",
                    phone: e.phone != null ? String(e.phone) : "",
                    photoPath: e.photoPath ?? "",
                };
                setEmployee(loaded);
                setOriginalEmployee(loaded);
            } catch (error) {
                console.log(error);
            }
        };
        fetchEmployee();
    }, []);

    const resetPhoto = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleCancel = () => {
        if (originalEmployee) setEmployee(originalEmployee);
        setNewPassword("");
        setMessage(null);
        resetPhoto();
    };

    const saveProfile = async () => {
        setSaving(true);
        setMessage(null);

        const formData = new FormData();
        formData.append("phone", employee.phone.replace(/\D/g, ""));
        if (newPassword.trim()) formData.append("newPassword", newPassword);
        if (selectedFile) formData.append("file", selectedFile);

        try {
            const res = await fetch(`${API}/api/employee/updateProfile`, {                method: "PUT",
                headers: authHeaders,
                body: formData,
            });

            if (res.ok) {
                const e = await res.json();
                const updated = {
                    ...employee,
                    phone: e.phone != null ? String(e.phone) : employee.phone,
                    photoPath: e.photoPath ?? employee.photoPath,
                };
                setEmployee(updated);
                setOriginalEmployee(updated);
                setNewPassword("");
                resetPhoto();
                setMessage({ type: "ok", text: "Profile updated." });
            } else {
                setMessage({ type: "error", text: "Could not update the profile." });
            }
        } catch (error) {
            console.log(error);
            setMessage({ type: "error", text: "Server not reachable." });
        } finally {
            setSaving(false);
        }
    };

    const photoSrc = previewUrl
        ? previewUrl
        : employee.photoPath
            ? `${API}/${employee.photoPath}`
            : null;

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
            <div className="main">
                <Navbar onMenuClick={() => setSidebarOpen(true)} />
                <div className="page-content">
                    <div className="settingsPage">
                        <h2>Profile</h2>

                        <div className="businessInfo">
                            <p className="intro">Personal Info</p>

                            <div className="introDiv">
                                <div className="inputInfo">
                                    <label htmlFor="firstName">First Name</label>
                                    <input type="text" id="firstName" value={employee.firstName} disabled />
                                </div>
                                <div className="inputInfo">
                                    <label htmlFor="lastName">Last Name</label>
                                    <input type="text" id="lastName" value={employee.lastName} disabled />
                                </div>
                                <div className="inputInfo">
                                    <label htmlFor="role">Role</label>
                                    <input type="text" id="role" value={employee.role} disabled />
                                </div>
                                <div className="inputInfo">
                                    <label htmlFor="joined">Joined</label>
                                    <input type="text" id="joined" value={formatDate(employee.createdAt)} disabled />
                                </div>
                                <div className="inputInfo">
                                    <label htmlFor="phone">Phone</label>
                                    <input
                                        type="tel"
                                        id="phone"
                                        value={employee.phone}
                                        onChange={(e) => setEmployee({ ...employee, phone: e.target.value })}
                                    />
                                </div>
                                <div className="inputInfo">
                                    <label htmlFor="newPassword">New Password</label>
                                    <input
                                        type="password"
                                        id="newPassword"
                                        placeholder="Leave empty to keep current"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        autoComplete="new-password"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="businessInfo">
                            <p className="intro">Photo</p>

                            <div className="brandingDiv">
                                <div className="brandLogo">
                                    {photoSrc ? (
                                        <img
                                            src={photoSrc}
                                            alt="Profile"
                                            style={{
                                                width: "64px",
                                                height: "64px",
                                                borderRadius: "50%",
                                                objectFit: "cover",
                                            }}
                                        />
                                    ) : (
                                        <div
                                            className="emp-avatar av-purple"
                                            style={{ width: "64px", height: "64px", fontSize: "20px" }}
                                        >
                                            {initials(employee)}
                                        </div>
                                    )}
                                </div>

                                <div className="logoInput">
                                    <p>Profile photo</p>

                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        style={{ display: "none" }}
                                        onChange={handleFileChange}
                                        accept="image/*"
                                    />

                                    <button
                                        onClick={() => fileInputRef.current.click()}
                                        style={{
                                            border: "1px solid #3a3a3a",
                                            background: "transparent",
                                            color: "#fff",
                                            padding: "8px 14px",
                                            borderRadius: "6px",
                                            fontSize: "13px",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "6px",
                                            cursor: "pointer",
                                        }}
                                    >
                                        <i
                                            className="bi bi-file-earmark-arrow-up"
                                            aria-hidden="true"
                                            style={{ fontSize: "16px" }}
                                        ></i>
                                        <span>{selectedFile ? selectedFile.name : "Upload new photo"}</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {message && (
                            <p style={{ color: message.type === "ok" ? "#4caf50" : "#f44336", fontSize: "13px" }}>
                                {message.text}
                            </p>
                        )}

                        <div className="settingsButton">
                            <button className="cancel" onClick={handleCancel} disabled={saving}>
                                Cancel
                            </button>
                            <button className="saveChanges" onClick={saveProfile} disabled={saving}>
                                {saving ? "Saving..." : "Save changes"} <i className="bi bi-arrow-right-circle"></i>
                            </button>
                        </div>

                        <Outlet />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default WorkerProfile;