import {useEffect, useState} from "react";
import Sidebar from "../../../components/Sidebar/WorkerSidebar/WorkerSidebar.jsx";
import Navbar from "../../../components/Navbar/WorkerNavbar/WorkerNavbar.jsx";
import { Outlet } from "react-router-dom";
import "../../owner/Projects/Projects.css";

function WorkerProjects() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [projects, setProjects] = useState([]);

    const [totalProjects, setTotalProjects] = useState({
        totalProjects: 0
    });

    const [projectsInfo, setProjectsInfo] = useState({
        activeProjects: 0,
        pendingProjects: 0,
        completedProjects: 0
    });

    const [clients, setClients] = useState([]);

    const fetchClients = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const res = await fetch(`http://localhost:8080/api/clients/getClients/${businessId}`, {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = await res.json();
            setClients(data);
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            try {
                const res = await fetch(`http://localhost:8080/api/projects/getProjects/${businessId}`, {
                    method: "GET",
                    headers: { Authorization: `Bearer ${token}` }
                });

                const data = await res.json();
                setProjects(data);

                const activeProjects = data.filter(p => p.status === "Active");
                const pendingProjects = data.filter(p => p.status === "Pending");
                const completedProjects = data.filter(p => p.status === "Completed");

                setTotalProjects({
                    totalProjects: data.length
                });

                setProjectsInfo({
                    activeProjects: activeProjects.length,
                    pendingProjects: pendingProjects.length,
                    completedProjects: completedProjects.length
                });

            } catch (error) {
                console.log(error);
            }
        }

        fetchClients();
        fetchData();
    }, []);

    const badgeClass = (status) =>
        status === "Active" ? "badge-amber" : status === "Pending" ? "badge-blue" : "badge-green";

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
                                    <h4 className="text-white">My Projects</h4>
                                </div>
                            </div>

                            <div className="dashboardRow1">
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Total Projects</p>
                                    <h2 className="kpi-value">{totalProjects.totalProjects}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Active</p>
                                    <h2 className="kpi-value" style={{color: "#1D9E75"}}>{projectsInfo.activeProjects}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Pending</p>
                                    <h2 className="kpi-value" style={{color: "#FAC775"}}>{projectsInfo.pendingProjects}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Completed</p>
                                    <h2 className="kpi-value" style={{color: "#378ADD"}}>{projectsInfo.completedProjects}</h2>
                                </div>
                            </div>

                            <div className="projectsDiv">
                                {projects.map((pro) => (
                                    <div key={pro.id}>
                                        <div className="projectInfo">
                                            <div className="projectName">
                                                <div className="projectNameText">
                                                    <p>{pro.name}</p>
                                                    <p style={{color: "#CCCCC8"}}>Client: {pro.clientName}</p>
                                                </div>
                                                <div className="projectStatus">
                                                    <span className={`emp-badge ${badgeClass(pro.status)}`}>{pro.status}</span>
                                                </div>
                                            </div>

                                            <div className="projectFooter">
                                                <div className="projectDeadline">
                                                    <p><i className="bi bi-calendar-check"></i>Deadline: {pro.timelineEnd}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default WorkerProjects;