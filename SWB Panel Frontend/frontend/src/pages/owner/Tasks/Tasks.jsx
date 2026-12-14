import Sidebar from "../../../components/Sidebar/OwnerSidebar/Sidebar.jsx";
import {Outlet} from "react-router-dom";
import Navbar from "../../../components/Navbar/OwnerNavbar/Navbar.jsx";
import './Tasks.css';
import {useEffect, useState} from "react";

function Tasks() {

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    const [tasks, setTasks] = useState([]);

    const [clients, setClients] = useState([]);

    const [projects, setProjects] = useState([]);

    const [employees, setEmployees] = useState([]);

    const [taskInfo, setTaskInfo] = useState({
        toDo: 0,
        inProgress: 0,
        completed: 0
    });

    const [totalTasks, setTotalTasks] = useState({
        totalTasks: 0
    });

    const [task, setTask] = useState({
        taskName: "",
        description: "",
        projectId: "",
        clientId: "",
        employeeId: "",
        priority: "",
        dueDate: "",
        status: ""
    });

    const [editTask, setEditTask] = useState({
        id: "",
        taskName: "",
        description: "",
        projectId: "",
        clientId: "",
        employeeId: "",
        priority: "",
        dueDate: "",
        status: ""
    });

    const openEditModal = (tsk) => {
        setEditTask({
            id: tsk.id,
            taskName: tsk.taskName ?? "",
            description: tsk.description ?? "",
            projectId: tsk.projectId ?? "",
            clientId: tsk.clientId ?? "",
            employeeId: tsk.employeeId ?? "",
            priority: tsk.priority ?? "",
            dueDate: tsk.dueDate ? tsk.dueDate.split("T")[0] : "",
            status: tsk.status ?? ""
        })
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

    const fetchProjects = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const res = await fetch(`http://localhost:8080/api/projects/getProjects/${businessId}`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                },
            });

            const data = await res.json();
            setProjects(data);

        } catch (error) {
            console.log(error);
        }
    }

    const fetchEmployees = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const res = await fetch(`http://localhost:8080/api/employee/allEmployees/${businessId}`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await res.json();
            setEmployees(data);

        } catch (error) {
            console.log(error);
        }
    }

    const fetchClients = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const res = await fetch(`http://localhost:8080/api/clients/getClient/${businessId}`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                },
            });

            const data = await res.json();
            setClients(data);

        } catch (error) {
            console.log(error);
        }
    }

    const addTask = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const add = await fetch(`http://localhost:8080/api/tasks/createTask/${businessId}`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(task)
            });

            if (add.ok) {
                setShowAddModal(false);
            }

        } catch (error) {
            console.log(error);
        }
    }

    const editTaskApi = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const edit = await fetch(`http://localhost:8080/api/tasks/editTask/${editTask.id}/${businessId}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(editTask)
            });

            if (edit.ok) {
                const update = await edit.json();

                setTasks(prev =>
                    prev.map(t => t.id === update.id ? update : t)
                );

                setShowEditModal(false);
            }

        } catch (error) {
            console.log(error);
        }
    }

    const deleteTaskApi = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) return;

        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const deleteTask = await fetch(`http://localhost:8080/api/tasks/deleteTask/${id}/${businessId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (deleteTask.ok) {
                setTasks(prev => prev.filter(t => t.id !== task.id));

                setTotalTasks(prev => ({
                    totalTasks: prev.totalTasks - 1
                }));

                setTaskInfo(prev => {
                    const deleted = tasks.find(tsk => tsk.id === id);
                    if (!deleted) return prev;

                    return {
                        toDo: prev.toDo - 1,
                        inProgress: prev.inProgress - 1,
                        completed: prev.completed - 1
                    }
                });
            }

        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            try {
                const tasksRes = await fetch(`http://localhost:8080/api/tasks/getTasks/${businessId}`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const tasksData = await tasksRes.json();
                setTasks(tasksData);

                const toDoTask = tasksData.filter(t => t.status === "toDo");
                const inProgressTask = tasksData.filter(t => t.status === "inProgress");
                const completedTask = tasksData.filter(t => t.status === "Completed");

                setTotalTasks({
                    totalTasks: tasksData.length
                });

                setTaskInfo({
                    toDo: toDoTask.length,
                    inProgress: inProgressTask.length,
                    completed: completedTask.length
                })

            } catch (error) {
                console.log(error);
            }
        }
        fetchData();
        fetchProjects();
        fetchClients();
        fetchEmployees();
    }, []);


    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}/>
            <div className="main">
                <Navbar/>
                <div className="page-content">
                    <Outlet/>

                    <div className="page-content">
                        <div className="dashboardContent">

                            <div className="pageHeader">
                                <div>
                                    <h4 className="text-white">Tasks</h4>
                                </div>
                                <button className="btn2" onClick={() => setShowAddModal(true)}>
                                    <span className="spn2"><i className="bi bi-plus"></i>Add Task</span>
                                </button>
                            </div>

                            <div className="dashboardRow1">
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Total Tasks</p>
                                    <h2 className="kpi-value">{totalTasks.totalTasks}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">To Do</p>
                                    <h2 className="kpi-value" style={{color: "#1D9E75"}}>{taskInfo.toDo}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">In Progress</p>
                                    <h2 className="kpi-value"
                                        style={{color: "#FAC775"}}>{taskInfo.inProgress}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Completed</p>
                                    <h2 className="kpi-value"
                                        style={{color: "#378ADD"}}>{taskInfo.completed}</h2>
                                </div>
                            </div>

                            <div className="employeeData">
                                <div className="emp-table-card">

                                    <table className="emp-table">
                                        <thead>
                                        <tr>
                                            <th>Task</th>
                                            <th>Description</th>
                                            <th>Project</th>
                                            <th>Assignee</th>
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
                                                <td>{tsk.description}</td>
                                                <td>{tsk.projectName}</td>
                                                <td>{tsk.clientName}</td>
                                                <td className="priorityLevel">
                                                    <div className="priorityWrapper">
                                                        <span
                                                            className={tsk.priority?.toLowerCase()}>{tsk.priority}</span>
                                                    </div>
                                                </td>
                                                <td>{tsk.dueDate ? new Date(tsk.dueDate).toLocaleDateString("en-US", {
                                                    day: "2-digit", month: "short", year: "numeric"
                                                }) : "-"}</td>
                                                <td className="status">
                                                    <div className="statusWrapper">
                                                        <span className={tsk.status}>{tsk.status}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="emp-actions">
                                                        <button className="emp-btn" onClick={() => {
                                                            openEditModal(tsk);
                                                            setShowEditModal(true);
                                                        }}><i className="bi bi-pencil"></i>
                                                        </button>
                                                        <button className="emp-btn danger"
                                                                onClick={() => deleteTaskApi(tsk.id)}>
                                                            <i className="bi bi-trash"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>))}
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

                            {showAddModal && (<div className="emp-form-overlay" onClick={() => setShowAddModal(false)}>
                                <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                                    <div className="emp-form-header">
                                        <h3 className="emp-form-title">Add Task</h3>
                                        <button className="emp-form-close" onClick={() => setShowAddModal(false)}>
                                            <i className="bi bi-x-lg"></i>
                                        </button>
                                    </div>
                                    <div className="emp-form-body">
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Project name</label>
                                                <input name="projectName" type="text" placeholder="e.g. Villa Durres"
                                                       onChange={(e) => setTask({
                                                           ...task, taskName: e.target.value
                                                       })} required/>
                                            </div>
                                            <div className="emp-form-group">
                                                <label>Description</label>
                                                <input name="description" type="text"
                                                       placeholder="e.g. Bathroom Renovation..."
                                                       onChange={(e) => setTask({
                                                           ...description, description: e.target.value
                                                       })} required/>
                                            </div>
                                        </div>
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Client</label>
                                                <select
                                                    name="clientId"
                                                    onChange={(e) => setTask({...task, clientId: e.target.value})}
                                                    required
                                                >
                                                    <option value="">Select client</option>
                                                    {clients.map((c) => (
                                                        <option key={c.id} value={c.id}>
                                                            {c.firstName} {c.lastName}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="emp-form-group">
                                                <label>Project</label>
                                                <select
                                                    name="projectId"
                                                    onChange={(e) => setTask({...task, projectId: e.target.value})}
                                                    required
                                                >
                                                    <option value="">Select Project</option>
                                                    {projects.map((p) => (
                                                        <option key={p.id} value={p.id}>
                                                            {p.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Employee</label>
                                                <select
                                                    name="employeeId"
                                                    onChange={(e) => setTask({...task, employeeId: e.target.value})}
                                                    required
                                                >
                                                    <option value="">Select Employee</option>
                                                    {employees.map((p) => (
                                                        <option key={p.id} value={p.id}>
                                                            {p.firstName} {p.lastName}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="emp-form-group">
                                                <label>Priority</label>
                                                <select name="priority"
                                                        onChange={(e) => setTask({...task, priority: e.target.value})}
                                                        required>
                                                    <option value="">Select priority</option>
                                                    <option value="Low">Low</option>
                                                    <option value="Medium">Medium</option>
                                                    <option value="High">High</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Due Date</label>
                                                <input name="deadline" type="date"
                                                       onChange={(e) => setTask({...task, dueDate: e.target.value})}
                                                       required/>
                                            </div>
                                            <div className="emp-form-group">
                                                <label>Status</label>
                                                <select name="status"
                                                        onChange={(e) => setTask({...task, status: e.target.value})}
                                                        required>
                                                    <option value="">Select status</option>
                                                    <option value="toDo">To Do</option>
                                                    <option value="inProgress">In Progress</option>
                                                    <option value="Completed">Completed</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="emp-form-footer">
                                        <button className="emp-cancel-btn" onClick={() => setShowAddModal(false)}>Cancel
                                        </button>
                                        <button className="emp-submit-btn" onClick={addTask}>Add Task</button>
                                    </div>
                                </div>
                            </div>)}

                            {showEditModal && (
                                <div className="emp-form-overlay" onClick={() => setShowEditModal(false)}>
                                    <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                                        <div className="emp-form-header">
                                            <h3 className="emp-form-title">Edit Task</h3>
                                            <button
                                                className="emp-form-close"
                                                onClick={() => setShowEditModal(false)}
                                            >
                                                <i className="bi bi-x-lg"></i>
                                            </button>
                                        </div>

                                        <div className="emp-form-body">
                                            <div className="emp-form-row">
                                                <div className="emp-form-group">
                                                    <label>Task Name</label>
                                                    <input
                                                        type="text"
                                                        value={editTask.taskName}
                                                        onChange={(e) =>
                                                            setEditTask({
                                                                ...editTask,
                                                                taskName: e.target.value,
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <div className="emp-form-group">
                                                    <label>Description</label>
                                                    <input
                                                            type="text"
                                                            value={editTask.description}
                                                            onChange={(e) =>
                                                                setEditTask({
                                                                    ...editTask,
                                                                    description: e.target.value,
                                                                })
                                                            }
                                                        />
                                                </div>
                                            </div>

                                            <div className="emp-form-row">
                                                <div className="emp-form-group">
                                                    <label>Client</label>
                                                    <select
                                                        value={editTask.clientId}
                                                        onChange={(e) =>
                                                            setEditTask({
                                                                ...editTask,
                                                                clientId: e.target.value,
                                                            })
                                                        }
                                                    >
                                                        <option value="">Select client</option>
                                                        {clients.map((c) => (
                                                            <option key={c.id} value={c.id}>
                                                                {c.firstName} {c.lastName}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="emp-form-group">
                                                    <label>Project</label>
                                                    <select
                                                        value={editTask.projectId}
                                                        onChange={(e) =>
                                                            setEditTask({
                                                                ...editTask,
                                                                projectId: e.target.value,
                                                            })
                                                        }
                                                    >
                                                        <option value="">Select Project</option>
                                                        {projects.map((p) => (
                                                            <option key={p.id} value={p.id}>
                                                                {p.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="emp-form-row">
                                                <div className="emp-form-group">
                                                    <label>Employee</label>
                                                    <select
                                                        value={editTask.employeeId}
                                                        onChange={(e) =>
                                                            setEditTask({
                                                                ...editTask,
                                                                employeeId: e.target.value,
                                                            })
                                                        }
                                                    >
                                                        <option value="">Select Employee</option>
                                                        {employees.map((emp) => (
                                                            <option key={emp.id} value={emp.id}>
                                                                {emp.firstName} {emp.lastName}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="emp-form-group">
                                                    <label>Priority</label>
                                                    <select
                                                        value={editTask.priority}
                                                        onChange={(e) =>
                                                            setEditTask({
                                                                ...editTask,
                                                                priority: e.target.value,
                                                            })
                                                        }
                                                    >
                                                        <option value="">Select priority</option>
                                                        <option value="Low">Low</option>
                                                        <option value="Medium">Medium</option>
                                                        <option value="High">High</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="emp-form-row">
                                                <div className="emp-form-group">
                                                    <label>Due Date</label>
                                                    <input
                                                        type="date"
                                                        value={editTask.dueDate}
                                                        onChange={(e) =>
                                                            setEditTask({
                                                                ...editTask,
                                                                dueDate: e.target.value,
                                                            })
                                                        }
                                                    />
                                                </div>

                                                <div className="emp-form-group">
                                                    <label>Status</label>
                                                    <select
                                                        value={editTask.status}
                                                        onChange={(e) =>
                                                            setEditTask({
                                                                ...editTask,
                                                                status: e.target.value,
                                                            })
                                                        }
                                                    >
                                                        <option value="">Select status</option>
                                                        <option value="toDo">To Do</option>
                                                        <option value="inProgress">In Progress</option>
                                                        <option value="Completed">Completed</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="emp-form-footer">
                                            <button
                                                className="emp-cancel-btn"
                                                onClick={() => setShowEditModal(false)}
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                className="emp-submit-btn"
                                                onClick={editTaskApi}
                                            >
                                                Update Task
                                            </button>
                                        </div>
                                    </div>
                                </div>)}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default Tasks;