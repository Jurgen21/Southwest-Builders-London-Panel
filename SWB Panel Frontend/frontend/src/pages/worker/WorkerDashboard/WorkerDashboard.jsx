import { useEffect, useState } from "react";
import Sidebar from "../../../components/Sidebar/WorkerSidebar/WorkerSidebar.jsx";
import Navbar from "../../../components/Navbar/WorkerNavbar/WorkerNavbar.jsx";
import { Outlet } from "react-router-dom";
import "../../owner/Dashboard/Dashboard.css";

const styles = {
    sectionTitle: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        margin: "0 0 12px",
    },
    section: {
        marginTop: 24,
    },
    empty: {
        color: "#888780",
        fontSize: 14,
        margin: "4px 0 0",
    },
    taskRow: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
        padding: "10px 0",
    },
    projectList: {
        display: "flex",
        flexWrap: "wrap",
        gap: 8,
    },
    projectChip: {
        display: "inline-flex",
        color: "#fff",
        alignItems: "center",
        gap: 8,
        padding: "6px 14px",
        border: "1px solid #333",
        borderRadius: 999,
        fontSize: 14,
    },
    projectDot: {
        width: 8,
        height: 8,
        borderRadius: "50%",
        background: "#7F77DD",
        flexShrink: 0,
    },
    msgRow: {
        display: "flex",
        alignItems: "flex-start",
        gap: 12,
        padding: "12px 0",
    },
    msgBody: {
        flex: 1,
        minWidth: 0,
    },
    msgName: {
        margin: 0,
        fontWeight: 600,
        fontSize: 14,
    },
    msgText: {
        margin: "2px 0 0",
        color: "#b5b4ae",
        fontSize: 14,
        wordBreak: "break-word",
    },
    msgTime: {
        fontSize: 12,
        color: "#888780",
        whiteSpace: "nowrap",
        flexShrink: 0,
    },
};

const rowDivider = (isLast) => (isLast ? {} : { borderBottom: "1px solid #2e2e2e" });

function WorkerDashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [todayTasks, setTodayTasks] = useState([]);
    const [project, setProject] = useState([]);
    const [messages, setMessages] = useState([]);
    const [user, setUser] = useState([]);

    const [totalInfo, setTotalInfo] = useState({
        totalProjects: 0,
        totalTasks: 0,
        totalHoursToday: 0,
        unreadMessages: 0,
    });

    function calculateHours(checkIn, checkOut) {
        if (!checkIn || !checkOut) return 0;
        const [inH, inM] = checkIn.split(":").map(Number);
        const [outH, outM] = checkOut.split(":").map(Number);
        const minutes = outH * 60 + outM - (inH * 60 + inM);
        return Math.max(0, minutes / 60);
    }

    function getPriorityClass(priority) {
        if (priority === "High") return "finance-red";
        if (priority === "Medium") return "finance-amber";
        return "finance-green";
    }

    function getLocalDateString() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    const formatDateTime = (iso) =>
        iso
            ? new Date(iso).toLocaleString([], {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
            })
            : "";

    const getSenderName = (senderId) => {
        const u = user.find((u) => Number(u.id) === Number(senderId));
        return u ? `${u.firstName} ${u.lastName}`.trim() : "Unknown";
    };

    const fetchUser = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const res = await fetch(`http://localhost:8080/api/user/contacts/${businessId}`, {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` },
            });

            const data = await res.json();
            setUser(Array.isArray(data) ? data : []);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");
            const headers = { Authorization: `Bearer ${token}` };

            const date = getLocalDateString();

            try {
                const [projectRes, tasksRes, attendanceRes, messageRes] = await Promise.all([
                    fetch(`http://localhost:8080/api/projects/getProjects/${businessId}`, {
                        method: "GET",
                        headers,
                    }),
                    fetch(`http://localhost:8080/api/tasks/getTasks/${businessId}`, {
                        method: "GET",
                        headers,
                    }),
                    fetch(
                        `http://localhost:8080/api/attendances/getAttendanceByDate/${businessId}/${date}`,
                        { method: "GET", headers }
                    ),
                    fetch(`http://localhost:8080/api/messages/getMessages/${businessId}`, {
                        method: "GET",
                        headers,
                    }),
                ]);

                const projectsData = await projectRes.json();
                const tasksData = await tasksRes.json();
                const attendanceData = await attendanceRes.json();
                const messageData = await messageRes.json();

                console.log("today:", date, "sentAt values:", messageData.map((m) => m.sentAt));

                const employeeId = localStorage.getItem("employeeId");

                const todayMessages = messageData.filter(
                    (m) => m.sentAt && m.sentAt.slice(0, 10) === date
                );

                setProject(projectsData);
                setMessages(todayMessages);

                const myAttendance = attendanceData.filter(
                    (a) => String(a.employeeId) === String(employeeId)
                );

                const hoursToday = myAttendance.reduce(
                    (sum, a) => sum + calculateHours(a.checkIn, a.checkOut),
                    0
                );

                const filteredTasks = tasksData.filter(
                    (t) => t.taskDate && t.taskDate.slice(0, 10) === date
                );
                setTodayTasks(filteredTasks);

                setTotalInfo({
                    totalProjects: projectsData.length,
                    totalTasks: filteredTasks.length,
                    totalHoursToday: hoursToday,
                    unreadMessages: todayMessages.length,
                });
            } catch (error) {
                console.log(error);
            }
        };
        fetchData();
        fetchUser();
    }, []);

    const highPriorityCount = todayTasks.filter((t) => t.priority === "High").length;

    const recentMessages = [...messages]
        .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt))
        .slice(0, 5);

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
            <div className="main">
                <Navbar onMenuClick={() => setSidebarOpen(true)} />
                <div className="page-content">
                    <div className="dashboardContent">
                        <div className="dashboardRow1">
                            <div className="dashboardInfo">
                                <p className="kpi-label">
                                    <i className="bi bi-folder" style={{ color: "#7F77DD" }}></i> My projects
                                </p>
                                <h2 className="kpi-value">{totalInfo.totalProjects}</h2>
                                <p className="kpi-sub">Active</p>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label">
                                    <i className="bi bi-check2-square" style={{ color: "#1D9E75" }}></i> Tasks due today
                                </p>
                                <h2 className="kpi-value">{totalInfo.totalTasks}</h2>
                                <p className="kpi-sub">{highPriorityCount} high priority</p>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label">
                                    <i className="bi bi-clock" style={{ color: "#378ADD" }}></i> Hours today
                                </p>
                                <h2 className="kpi-value">{totalInfo.totalHoursToday.toFixed(2)}</h2>
                                <p className="kpi-sub">of 8 h</p>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label">
                                    <i className="bi bi-chat-dots" style={{ color: "#D85A30" }}></i> Unread messages
                                </p>
                                <h2 className="kpi-value">{totalInfo.unreadMessages}</h2>
                                <p className="kpi-sub">from owner</p>
                            </div>
                        </div>

                        <div className="dashboardRow2">
                            <div className="dashboardCol1">
                                <p className="cardTitle" style={styles.sectionTitle}>
                                    <i className="bi bi-list-task" style={{ color: "#888780" }}></i> Today's tasks
                                </p>
                                <div className="tasks-container">
                                    {todayTasks.length === 0 ? (
                                        <p style={styles.empty}>No tasks due today</p>
                                    ) : (
                                        todayTasks.map((task, i) => (
                                            <div
                                                className="task-row"
                                                key={task.id}
                                                style={{
                                                    ...styles.taskRow,
                                                    ...rowDivider(i === todayTasks.length - 1),
                                                }}
                                            >
                                                <div>
                                                    <p className="task-name" style={{ margin: 0 }}>
                                                        {task.projectName}
                                                    </p>
                                                    <p className="task-meta" style={{ margin: "2px 0 0" }}>
                                                        {task.description}
                                                    </p>
                                                </div>
                                                <span className={getPriorityClass(task.priority)}>
                                                    {task.priority}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <div style={styles.section}>
                                    <p className="cardTitle" style={styles.sectionTitle}>
                                        <i className="bi bi-bar-chart" style={{ color: "#888780" }}></i> My projects
                                    </p>
                                    {project.length === 0 ? (
                                        <p style={styles.empty}>No projects available</p>
                                    ) : (
                                        <div style={styles.projectList}>
                                            {project.map((p) => (
                                                <span key={p.id} style={styles.projectChip}>
                                                    <span style={styles.projectDot}></span>
                                                    {p.name}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <div className="dashboardInfo">
                                    <p className="cardTitle" style={styles.sectionTitle}>
                                        <i className="bi bi-chat-dots" style={{ color: "#888780" }}></i> Recent messages
                                    </p>
                                    {recentMessages.length === 0 ? (
                                        <p style={styles.empty}>No messages today</p>
                                    ) : (
                                        recentMessages.map((m, i) => {
                                            const name = getSenderName(m.senderId);
                                            return (
                                                <div
                                                    key={m.id}
                                                    style={{
                                                        ...styles.msgRow,
                                                        ...rowDivider(i === recentMessages.length - 1),
                                                    }}
                                                >
                                                    <div style={styles.msgBody}>
                                                        <p style={styles.msgName}>{name}</p>
                                                        <p style={styles.msgText}>{m.text}</p>
                                                    </div>
                                                    <span style={styles.msgTime}>{formatDateTime(m.sentAt)}</span>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <Outlet />
                </div>
            </div>
        </div>
    );
}

export default WorkerDashboard;