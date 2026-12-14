import "../../owner/Employees/Employees.css";
import { adminFetch, useAdminData, formatDate } from "../adminApi.jsx";
import Pager, { usePaged } from "../Pager.jsx";

const initials = (name = "") =>
    name.split(" ").map((w) => w[0]).join("").substring(0, 2).toUpperCase();

const badge = (s) => (s === "Active" ? "badge-green" : s === "Suspended" ? "badge-red" : "badge-amber");

export default function AdminBusinesses() {
    const [businesses, setBusinesses, error] = useAdminData("/api/admin/businesses");
    const paged = usePaged(businesses);

    const count = (s) => businesses.filter((b) => b.status === s).length;

    const setStatus = async (b) => {
        const status = b.status === "Active" ? "Suspended" : "Active";
        const res = await adminFetch(`/api/admin/businesses/${b.id}/status?status=${status}`, { method: "PUT" });
        if (res.ok) setBusinesses((prev) => prev.map((x) => (x.id === b.id ? { ...x, status } : x)));
        else alert("Could not change the status.");
    };

    const remove = async (b) => {
        if (!window.confirm(`Delete "${b.name}" and all its data? This cannot be undone.`)) return;
        const res = await adminFetch(`/api/admin/businesses/${b.id}`, { method: "DELETE" });
        if (res.ok) setBusinesses((prev) => prev.filter((x) => x.id !== b.id));
        else alert("Could not delete the business.");
    };

    return (
        <div className="dashboardContent">
            <div className="pageHeader">
                <div>
                    <h4 className="text-white">Businesses</h4>
                </div>
            </div>

            {error && <p style={{ color: "#E24B4A" }}>{error}</p>}

            <div className="dashboardRow1">
                <div className="dashboardInfo">
                    <p className="kpi-label">Total businesses</p>
                    <h2 className="kpi-value">{businesses.length}</h2>
                </div>
                <div className="dashboardInfo">
                    <p className="kpi-label">Active</p>
                    <h2 className="kpi-value" style={{ color: "#1D9E75" }}>{count("Active")}</h2>
                </div>
                <div className="dashboardInfo">
                    <p className="kpi-label">Inactive</p>
                    <h2 className="kpi-value" style={{ color: "#FAC775" }}>{count("Inactive")}</h2>
                </div>
                <div className="dashboardInfo">
                    <p className="kpi-label">Suspended</p>
                    <h2 className="kpi-value" style={{ color: "#E24B4A" }}>{count("Suspended")}</h2>
                </div>
            </div>

            <div className="employeeData">
                <div className="emp-table-card">
                    <table className="emp-table">
                        <thead>
                        <tr>
                            <th>Business</th>
                            <th>Owner</th>
                            <th>Employees</th>
                            <th>Status</th>
                            <th>Created</th>
                            <th style={{ textAlign: "right" }}>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {paged.items.map((b) => (
                            <tr key={b.id}>
                                <td>
                                    <div className="emp-cell">
                                        <div className="emp-avatar" style={{ background: "#2a2660", color: "#AFA9EC" }}>
                                            {initials(b.name)}
                                        </div>
                                        <div>
                                            <p className="emp-name">{b.name}</p>
                                        </div>
                                    </div>
                                </td>
                                <td>{b.ownerName}</td>
                                <td>{b.employeeCount}</td>
                                <td>
                                    <span className={`emp-badge ${badge(b.status)}`}>{b.status}</span>
                                </td>
                                <td>{formatDate(b.createdAt) || "-"}</td>
                                <td>
                                    <div className="emp-actions">
                                        <button className="emp-btn" onClick={() => setStatus(b)}
                                                title={b.status === "Active" ? "Suspend" : "Activate"}>
                                            <i className={`bi ${b.status === "Active" ? "bi-pause-circle" : "bi-play-circle"}`}></i>
                                        </button>
                                        <button className="emp-btn danger" onClick={() => remove(b)} title="Delete">
                                            <i className="bi bi-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    <Pager paged={paged} total={businesses.length} label="businesses" />
                </div>
            </div>
        </div>
    );
}