import "../../owner/Employees/Employees.css";
import { adminFetch, useAdminData } from "../adminApi.jsx";
import Pager, { usePaged } from "../Pager.jsx";

const initials = (name = "") =>
    name.split(" ").map((w) => w[0]).join("").substring(0, 2).toUpperCase();

const roleBadge = { OWNER: "badge-blue", ADMIN: "badge-green", EMPLOYEE: "badge-amber" };

export default function AdminUsers() {
    const [users, setUsers, error] = useAdminData("/api/admin/users");
    const paged = usePaged(users);

    const toggleEnabled = async (u) => {
        const enabled = !u.enabled;
        const res = await adminFetch(`/api/admin/users/${u.id}/enabled?value=${enabled}`, { method: "PUT" });
        if (res.ok) setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, enabled } : x)));
        else alert("Could not update the user.");
    };

    const resetPassword = async (u) => {
        const newPassword = window.prompt(`New password for ${u.email}:`);
        if (!newPassword) return;
        const res = await adminFetch(`/api/admin/users/${u.id}/resetPassword`, {
            method: "POST",
            body: { newPassword },
        });
        alert(res.ok ? "Password updated." : "Could not reset the password.");
    };

    return (
        <div className="dashboardContent">
            <div className="pageHeader">
                <div>
                    <h4 className="text-white">Users</h4>
                </div>
            </div>

            {error && <p style={{ color: "#E24B4A" }}>{error}</p>}

            <div className="dashboardRow1">
                <div className="dashboardInfo">
                    <p className="kpi-label">Total users</p>
                    <h2 className="kpi-value">{users.length}</h2>
                </div>
                <div className="dashboardInfo">
                    <p className="kpi-label">Owners</p>
                    <h2 className="kpi-value" style={{ color: "#378ADD" }}>{users.filter((u) => u.role === "OWNER").length}</h2>
                </div>
                <div className="dashboardInfo">
                    <p className="kpi-label">Employees</p>
                    <h2 className="kpi-value" style={{ color: "#FAC775" }}>{users.filter((u) => u.role === "EMPLOYEE").length}</h2>
                </div>
                <div className="dashboardInfo">
                    <p className="kpi-label">Disabled</p>
                    <h2 className="kpi-value" style={{ color: "#E24B4A" }}>{users.filter((u) => !u.enabled).length}</h2>
                </div>
            </div>

            <div className="employeeData">
                <div className="emp-table-card">
                    <table className="emp-table">
                        <thead>
                        <tr>
                            <th>User</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Business</th>
                            <th>Status</th>
                            <th style={{ textAlign: "right" }}>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {paged.items.map((u) => (
                            <tr key={u.id}>
                                <td>
                                    <div className="emp-cell">
                                        <div className="emp-avatar" style={{ background: "#2a2660", color: "#AFA9EC" }}>
                                            {initials(`${u.firstName} ${u.lastName}`)}
                                        </div>
                                        <div>
                                            <p className="emp-name">{u.firstName} {u.lastName}</p>
                                        </div>
                                    </div>
                                </td>
                                <td>{u.email}</td>
                                <td>
                                    <span className={`emp-badge ${roleBadge[u.role] ?? "badge-blue"}`}>{u.role}</span>
                                </td>
                                <td>{u.businessName}</td>
                                <td>
                                    <span className={`emp-badge ${u.enabled ? "badge-green" : "badge-red"}`}>
                                        {u.enabled ? "Active" : "Disabled"}
                                    </span>
                                </td>
                                <td>
                                    <div className="emp-actions">
                                        <button className="emp-btn" onClick={() => resetPassword(u)} title="Reset password">
                                            <i className="bi bi-key"></i>
                                        </button>
                                        <button className="emp-btn danger" onClick={() => toggleEnabled(u)}
                                                title={u.enabled ? "Disable" : "Enable"}>
                                            <i className={`bi ${u.enabled ? "bi-person-slash" : "bi-person-check"}`}></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    <Pager paged={paged} total={users.length} label="users" />
                </div>
            </div>
        </div>
    );
}