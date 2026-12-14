import Sidebar from "../../../components/Sidebar/OwnerSidebar/Sidebar.jsx";
import {Outlet} from "react-router-dom";
import Navbar from "../../../components/Navbar/OwnerNavbar/Navbar.jsx";
import './Projects.css';
import {useEffect, useState} from "react";

function Projects() {

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    const [totalProjects, setTotalProjects] = useState({
        totalProjects: 0
    });

    const [project, setProject] = useState({
        name: "",
        status: "",
        clientId: "",
        timelineEnd: "",
        budget: "",
        employeeId: ""
    });

    const[editProject, setEditProject] = useState({
        id: "",
        name: "",
        status: "",
        clientId: "",
        timelineEnd: "",
        budget: "",
        employeeId: ""
    })

    const [clients, setClients] = useState([]);

    const [projects, setProjects] = useState([]);

    const [employee, setEmployee] = useState([]);

    const [projectInfo, setProjectInfo] = useState({
        activeProjects: 0,
        pendingProjects: 0,
        completedProjects: 0
    });

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;
    const totalPages = Math.ceil(totalProjects.totalProjects / pageSize);

    const showingFrom = (currentPage - 1) * pageSize + 1;
    const showingTo = Math.min(currentPage * pageSize, totalProjects.totalProjects);

    const paginatedProjects = projects.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const openEditModal = (pro) => {
        setEditProject({
            id: pro.id,
            name: pro.name,
            status: pro.status,
            clientId: pro.clientId,
            timelineEnd: pro.timelineEnd,
            budget: pro.budget,
            employeeId: pro.employeeId,
        });
        setShowEditModal(true);
    }

    const addProject = async () => {
        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const add = await fetch(`http://localhost:8080/api/projects/addProject/${businessId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(project)
            });

            if(add.ok) {
                setShowAddModal(false);
            }

        } catch (error) {
            console.log(error);
        }
    };

    const editProjectApi = async (employee) => {
        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const updateRes = await fetch(`http://localhost:8080/api/projects/editProject/${editProject.id}/${businessId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(editProject)
            });

            if(updateRes.ok) {
                const updated = await updateRes.json();

                setProjects(prev =>
                    prev.map(pro => pro.id === updated.id ? updated : pro)
                );

                setShowEditModal(false);
            }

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
                    "Authorization": `Bearer ${token}`,
                }
            });

            const data = await res.json();
            setClients(data);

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
                    "Authorization": `Bearer ${token}`,
                }
            });

            const data = await res.json();
            setEmployee(data);
        } catch (error) {
            console.log(error);
        }
    }

    const deleteProject = async (id) => {
        if (!window.confirm("Are you sure you want to delete this employee?")) return;

        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const deletePro = await fetch(`http://localhost:8080/api/projects/deleteProject/${id}/${businessId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if(deletePro.ok) {
                setProjects(prev => prev.filter(pro => pro.id !== id));

                setTotalProjects(prev => ({
                    totalProjects: prev.totalProjects - 1
                }));

                setProjectInfo(prev => {
                    const deleted = projects.find(pro => pro.id === id);
                    if (!deleted) return prev;

                    return {
                        activeProjects: prev.activeProjects - (deleted.status === "Active" ? 1 : 0),
                        pendingProjects: prev.pendingProjects - (deleted.status === "Pending" ? 1 : 0),
                        completedProjects: prev.completedProjects - (deleted.status === "Completed" ? 1 : 0),
                    };
                });
            }

        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        const fetchProjects = async () => {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            try {
                const [projectRes] = await Promise.all([fetch(`http://localhost:8080/api/projects/getProjects/${businessId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })]);

                const projectData = await projectRes.json();
                setProjects(projectData);

                const activeProjects = projectData.filter(e => e.status === "Active");
                const pendingProjects = projectData.filter(e => e.status === "Pending");
                const completedProjects = projectData.filter(e => e.status === "Completed");

                setTotalProjects({
                    totalProjects: projectData.length
                });

                setProjectInfo({
                    activeProjects: activeProjects.length,
                    pendingProjects: pendingProjects.length,
                    completedProjects: completedProjects.length
                });

            } catch(error) {
                console.error(error);
            }
        }
        fetchProjects();
        fetchClients();
        fetchEmployees();
    }, []);

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}/>
            <div className="main">
                <Navbar />
                <div className="page-content">
                    <Outlet />
                    <div className="page-content">
                        <div className="dashboardContent">

                            <div className="pageHeader">
                                <div>
                                    <h4 className="text-white">Projects</h4>
                                </div>
                                <button className="btn2" onClick={() => setShowAddModal(true)}>
                                    <span className="spn2"><i className="bi bi-plus"></i>Add Project</span>
                                </button>
                            </div>

                            <div className="dashboardRow1">
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Total Projects</p>
                                    <h2 className="kpi-value">{totalProjects.totalProjects}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Active</p>
                                    <h2 className="kpi-value" style={{color: "#1D9E75"}}>{projectInfo.activeProjects}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Pending</p>
                                    <h2 className="kpi-value"
                                        style={{color: "#FAC775"}}>{projectInfo.pendingProjects}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Completed</p>
                                    <h2 className="kpi-value"
                                        style={{color: "#378ADD"}}>{projectInfo.completedProjects}</h2>
                                </div>
                            </div>

                            <div className="projectsDiv">
                                {paginatedProjects.map((pro) => (<div key={pro.id}>
                                <div className="projectInfo">
                                    <div className="projectName">
                                        <div className="projectNameText">
                                            <p>{pro.name}</p>
                                            <p style={{color: "#CCCCC8"}}>Client: {pro.clientName}</p>
                                            <p style={{color: "#CCCCC8"}}>Budget: {pro.budget}</p>
                                        </div>

                                        <div className="projectStatus">
                                            <span className={`emp-badge ${pro.status === "Active" ? "badge-amber" : pro.status === "Pending" ? "badge-blue" : "badge-green"}`}>
                                                    {pro.status}
                                                </span>
                                        </div>
                                    </div>

                                    <div className="projectFooter">
                                        <div className="projectDeadline">
                                            <p><i className="bi bi-calendar-check"></i>Deadline: {pro.timelineEnd}</p>
                                        </div>
                                        <div className="projectEdit">
                                            <button className="emp-btn" onClick={() => openEditModal(pro)}>
                                                <i className="bi bi-pencil"></i>
                                            </button>
                                            <button className="emp-btn danger" onClick={() => deleteProject(pro.id)}>
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                </div>))}
                            </div>

                            {showAddModal && (<div className="emp-form-overlay" onClick={() => setShowAddModal(false)}>
                                <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                                    <div className="emp-form-header">
                                        <h3 className="emp-form-title">Add Project</h3>
                                        <button className="emp-form-close" onClick={() => setShowAddModal(false)}>
                                            <i className="bi bi-x-lg"></i>
                                        </button>
                                    </div>
                                    <div className="emp-form-body">
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Project name</label>
                                                <input name="projectName" type="text" placeholder="e.g. Villa Durres"
                                                       onChange={(e) => setProject({
                                                           ...project, name: e.target.value
                                                       })} required/>
                                            </div>
                                            <div className="emp-form-group">
                                                <label>Client</label>
                                                <select
                                                    name="clientId"
                                                    onChange={(e) => setProject({...project, clientId: e.target.value})}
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
                                        </div>
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Deadline</label>
                                                <input name="deadline" type="date"
                                                       onChange={(e) => setProject({...project, timelineEnd: e.target.value})}
                                                       required/>
                                            </div>
                                            <div className="emp-form-group">
                                                <label>Status</label>
                                                <select name="status"
                                                        onChange={(e) => setProject({...project, status: e.target.value})}
                                                        required>
                                                    <option value="">Select status</option>
                                                    <option value="Active">Active</option>
                                                    <option value="Pending">Pending</option>
                                                    <option value="Completed">Completed</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Budget</label>
                                                <input name="budget" type="number"
                                                       onChange={(e) => setProject({...project, budget: e.target.value})}
                                                       required/>
                                            </div>
                                            <div className="emp-form-group">
                                                <label>Employee</label>
                                                <select
                                                    name="employeeId"
                                                    onChange={(e) => setProject({...project, employeeId: e.target.value})}
                                                    required
                                                >
                                                    <option value="">Select employee</option>
                                                    {employee.map((e) => (
                                                        <option key={e.id} value={e.id}>
                                                            {e.firstName} {e.lastName}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="emp-form-footer">
                                        <button className="emp-cancel-btn" onClick={() => setShowAddModal(false)}>Cancel
                                        </button>
                                        <button className="emp-submit-btn" onClick={addProject}>Add Project</button>
                                    </div>
                                </div>
                            </div>)}

                            {showEditModal && (<div className="emp-form-overlay" onClick={() => setShowEditModal(false)}>
                                <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                                    <div className="emp-form-header">
                                        <h3 className="emp-form-title">Edit Project</h3>
                                        <button className="emp-form-close" onClick={() => setShowEditModal(false)}>
                                            <i className="bi bi-x-lg"></i>
                                        </button>
                                    </div>
                                    <div className="emp-form-body">
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Project name</label>
                                                <input type="text"
                                                       value={editProject.name} onChange={(e) => setEditProject({...editProject, name: e.target.value})}
                                                />
                                            </div>
                                            <div className="emp-form-group">
                                                <label>Client</label>
                                                <select
                                                    value={editProject.clientId}
                                                    onChange={(e) => setEditProject({...editProject, clientId: e.target.value})}
                                                >
                                                    <option value="">Select client</option>
                                                    {clients.map((c) => (
                                                        <option key={c.id} value={c.id}>
                                                            {c.firstName} {c.lastName}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Deadline</label>
                                                <input type="date" value={editProject.timelineEnd} onChange={(e) => setEditProject({...editProject, timelineEnd: e.target.value})}
                                                />
                                            </div>
                                            <div className="emp-form-group">
                                                <label>Status</label>
                                                <select
                                                    value={editProject.status}
                                                    onChange={(e) => setEditProject({...editProject, status: e.target.value})}
                                                >
                                                    <option value="">Select status</option>
                                                    <option value="Active">Active</option>
                                                    <option value="Pending">Pending</option>
                                                    <option value="Completed">Completed</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Budget</label>
                                                <input type="number" value={editProject.budget} onChange={(e) => setEditProject({...editProject, budget: e.target.value})} />
                                            </div>
                                            <div className="emp-form-group">
                                                <label>Employee</label>
                                                <select
                                                    value={editProject.employeeId}
                                                    onChange={(e) => setEditProject({...editProject, employeeId: e.target.value})}
                                                >
                                                    <option value="">Select employee</option>
                                                    {employee.map((e) => (
                                                        <option key={e.id} value={e.id}>
                                                            {e.firstName} {e.lastName}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="emp-form-footer">
                                        <button className="emp-cancel-btn" onClick={() => setShowEditModal(false)}>Cancel
                                        </button>
                                        <button className="emp-submit-btn" onClick={editProjectApi}>Save changes</button>                                </div>
                                </div>
                            </div>)}

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default Projects;