import {useEffect, useState} from "react";
import Sidebar from "../../../components/Sidebar/WorkerSidebar/WorkerSidebar.jsx";
import Navbar from "../../../components/Navbar/WorkerNavbar/WorkerNavbar.jsx";
import { Outlet } from "react-router-dom";
import "../../owner/Tasks/Tasks.css";

function WorkerTasks() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [tasks, setTasks] = useState([]);

    const [clients, setClients] = useState([]);

    const [projects, setProjects] = useState([]);

    const [totalTasks, setTotalTasks] = useState({
        totalTasks: 0
    });

    const [tasksInfo, setTasksInfo] = useState({
        toDo: 0,
        completed: 0,
        inProgress: 0
    });

    const capitalize = (str) =>
        str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

    const fetchClients = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const res = await fetch(`http://localhost:8080/api/clients/getClient/${businessId}`, {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = await res.json();
            setClients(data);
        } catch (error) {
            console.log(error);
        }
    }

    const fetchProjects = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const res = await fetch(`http://localhost:8080/api/projects/getProjects/${businessId}`, {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = await res.json();
            setProjects(data);
        } catch (error) {
            console.log(error);
        }
    }

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;
    const totalPages = Math.ceil(totalTasks.totalTasks / pageSize);

    const showingFrom = (currentPage - 1) * pageSize + 1;
    const showingTo = Math.min(currentPage * pageSize, totalTasks.totalTasks);

    const paginatedTasks = tasks.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const markAsDone = async (task) => {

        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const res = await fetch(
                `http://localhost:8080/api/tasks/editTask/${task.id}/${businessId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        ...task,
                        status: "completed"
                    })
                }
            );

            if (!res.ok) {
                throw new Error(await res.text());
            }

            const updatedTask = await res.json();

            const updatedTasks = tasks.map(t =>
                t.id === task.id ? updatedTask : t
            );

            setTasks(updatedTasks);

            setTasksInfo({
                toDo: updatedTasks.filter(t => t.status === "toDo").length,
                inProgress: updatedTasks.filter(t => t.status === "inProgress").length,
                completed: updatedTasks.filter(t => t.status === "completed").length
            });

        } catch (error) {
            console.error("Error marking task as done:", error);
        }
    };

    useEffect(() => {
        const data = async () => {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            try {
                const res = await fetch(`http://localhost:8080/api/tasks/getTasks/${businessId}`, {
                    method: "GET",
                    headers: { Authorization: `Bearer ${token}` }
                });

                const data = await res.json();
                setTasks(data);

                const toDoTasks = data.filter(t => t.status === "toDo");
                const inProgressTasks = data.filter(t => t.status === "inProgress");
                const completedTasks = data.filter(t => t.status === "completed");

                setTotalTasks({
                    totalTasks: data.length
                });

                setTasksInfo({
                    toDo: toDoTasks.length,
                    completed: completedTasks.length,
                    inProgress: inProgressTasks.length
                })
            } catch (error) {
                console.log(error);
            }
        }
        fetchProjects();
        fetchClients();
        data();
    }, []);

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
            <div className="main">
                <Navbar onMenuClick={() => setSidebarOpen(true)} />
                <div className="page-content">
                    <Outlet />
                    <div className="page-content">
                        <div className="dashboardContent">

                            <div className="pageHeader">
                                <div>
                                    <h4 className="text-white">My Tasks</h4>
                                </div>
                            </div>

                            <div className="dashboardRow1">
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Total Tasks</p>
                                    <h2 className="kpi-value">{totalTasks.totalTasks}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">To Do</p>
                                    <h2 className="kpi-value" style={{color: "#1D9E75"}}>{tasksInfo.toDo}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">In Progress</p>
                                    <h2 className="kpi-value" style={{color: "#FAC775"}}>{tasksInfo.inProgress}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Completed</p>
                                    <h2 className="kpi-value" style={{color: "#378ADD"}}>{tasksInfo.completed}</h2>
                                </div>
                            </div>

                            <div className="employeeData">
                                <div className="emp-table-card">

                                    <table className="emp-table">
                                        <thead>
                                        <tr>
                                            <th>Task</th>
                                            <th>Project</th>
                                            <th>Client</th>
                                            <th>Priority</th>
                                            <th>Due Date</th>
                                            <th>Status</th>
                                            <th style={{textAlign: "right"}}>Actions</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {paginatedTasks.map((tsk) => (
                                            <tr key={tsk.id}>
                                                <td>{tsk.taskName}</td>
                                                <td>{tsk.projectName}</td>
                                                <td>{tsk.clientName}</td>
                                                <td className="priorityLevel">
                                                    <div className="priorityWrapper">
                                                        <span className={tsk.priority.toLowerCase()}>{tsk.priority}</span>
                                                    </div>
                                                </td>
                                                <td>{tsk.dueDate ? new Date(tsk.dueDate).toLocaleDateString("en-US", {
                                                    day: "2-digit", month: "short", year: "numeric"
                                                }) : "-"}</td>
                                                <td className="status">
                                                    <div className="statusWrapper">
                                                        <span className={tsk.status.toLowerCase()}>{capitalize(tsk.status)}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="emp-actions">
                                                        <button
                                                            className="emp-btn"
                                                            title="Mark as done"
                                                            onClick={() => markAsDone(tsk)}
                                                            disabled={tsk.status === "completed"}
                                                        >
                                                            <i className="bi bi-check2"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>

                                    <div className="emp-footer">
                                        <span className="emp-footer-info">
                                            Showing {showingFrom}-{showingTo} of {totalTasks.totalTasks} tasks
                                        </span>

                                        <div className="emp-pagination">
                                            <button
                                                className="emp-page-btn"
                                                disabled={currentPage === 1}
                                                onClick={() => setCurrentPage((p) => p - 1)}
                                            >
                                                Previous
                                            </button>

                                            {Array.from({length: totalPages}, (_, i) => i + 1).map((page) => (
                                                <button
                                                    key={page}
                                                    className={`emp-page-btn ${currentPage === page ? "active" : ""}`}
                                                    onClick={() => setCurrentPage(page)}
                                                >
                                                    {page}
                                                </button>
                                            ))}

                                            <button
                                                className="emp-page-btn"
                                                disabled={currentPage === totalPages}
                                                onClick={() => setCurrentPage((p) => p + 1)}
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>

                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default WorkerTasks;