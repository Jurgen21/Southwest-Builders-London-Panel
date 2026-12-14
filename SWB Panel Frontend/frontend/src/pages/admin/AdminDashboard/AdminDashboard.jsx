import "../../owner/Dashboard/Dashboard.css";
import { useAdminData, formatDateTime } from "../adminApi.jsx";

export default function AdminDashboard() {
    const [stats, , error] = useAdminData("/api/admin/stats", {
        businesses: 0, users: 0, activeToday: 0, suspended: 0,
        recentBusinesses: [], recentActivity: [],
    });

    const cards = [
        { icon: "bi-building", title: "Businesses", value: stats.businesses, sub: `${stats.businesses - stats.suspended} active` },
        { icon: "bi-people", title: "Users", value: stats.users, sub: "registered accounts" },
        { icon: "bi-box-arrow-in-right", title: "Active today", value: stats.activeToday, sub: "logged in today" },
        { icon: "bi-slash-circle", title: "Suspended", value: stats.suspended, sub: "businesses" },
    ];

    return (
        <div className="dashboardContent">
            {error && <p style={{ color: "#E24B4A" }}>{error}</p>}

            <div className="dashboardRow1">
                {cards.map((c) => (
                    <div key={c.title} className="dashboardInfo">
                        <p><i className={`bi ${c.icon}`}></i>{c.title}</p>
                        <h2>{c.value}</h2>
                        <p>{c.sub}</p>
                    </div>
                ))}
            </div>

            <div className="dashboardRow2">
                <div className="dashboardCol1">
                    <p className="cardTitle"><i className="bi bi-building" style={{ paddingRight: 8 }}></i>Recent businesses</p>
                    {stats.recentBusinesses.map((b) => (
                        <div key={b.id} className="task-row">
                            <p className="task-name">{b.name}</p>
                            <span className={`pill ${b.status === "Active" ? "pill-green" : "pill-red"}`}>{b.status}</span>
                        </div>
                    ))}
                </div>

                <div className="dashboardCol2">
                    <div className="dashboardCol1">
                        <p className="cardTitle"><i className="bi bi-list-check" style={{ paddingRight: 8 }}></i>Latest activity</p>
                        {stats.recentActivity.map((a) => (
                            <div key={a.id} className="task-row">
                                <p className="task-name">{a.action}</p>
                                <span className="msg-time">{formatDateTime(a.createdAt)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}