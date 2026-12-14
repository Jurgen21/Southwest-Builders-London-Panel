import "../../owner/Employees/Employees.css";
import { useAdminData, formatDateTime } from "../adminApi.jsx";
import Pager, { usePaged } from "../Pager.jsx";

const initials = (name = "") =>
    name.split(" ").map((w) => w[0]).join("").substring(0, 2).toUpperCase();

export default function ActivityLog() {
    const [logs, , error] = useAdminData("/api/admin/activity");
    const paged = usePaged(logs);

    return (
        <div className="dashboardContent">
            <div className="pageHeader">
                <div>
                    <h4 className="text-white">Activity log</h4>
                </div>
            </div>

            {error && <p style={{ color: "#E24B4A" }}>{error}</p>}

            <div className="employeeData">
                <div className="emp-table-card">
                    <table className="emp-table">
                        <thead>
                        <tr>
                            <th>User</th>
                            <th>Business</th>
                            <th>Action</th>
                            <th>Time</th>
                        </tr>
                        </thead>
                        <tbody>
                        {paged.items.map((l) => (
                            <tr key={l.id}>
                                <td>
                                    <div className="emp-cell">
                                        <div className="emp-avatar" style={{ background: "#2a2660", color: "#AFA9EC" }}>
                                            {initials(l.userName)}
                                        </div>
                                        <div>
                                            <p className="emp-name">{l.userName}</p>
                                        </div>
                                    </div>
                                </td>
                                <td>{l.businessName}</td>
                                <td>{l.action}</td>
                                <td>{formatDateTime(l.createdAt)}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    <Pager paged={paged} total={logs.length} label="entries" />
                </div>
            </div>
        </div>
    );
}