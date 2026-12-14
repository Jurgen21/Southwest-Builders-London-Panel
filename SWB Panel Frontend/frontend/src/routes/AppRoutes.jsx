import {BrowserRouter, Routes, Route, Navigate} from "react-router-dom";
import Auth from "../pages/Auth/Login";
import Dashboard from "../pages/owner/Dashboard/Dashboard.jsx";
import Employees from "../pages/owner/Employees/Employees.jsx";
import Tasks from "../pages/owner/Tasks/Tasks.jsx";
import Attendance from "../pages/owner/Attendance/Attendance.jsx";
import CompanySettings from "../pages/owner/CompanySettings/CompanySettings.jsx";
import Expenses from "../pages/owner/Expenses/Expenses.jsx";
import Invoices from "../pages/owner/Invoices/Invoices.jsx";
import Materials from "../pages/owner/Materials/Materials.jsx";
import Projects from "../pages/owner/Projects/Projects.jsx";
import Clients from "../pages/owner/Clients/Clients.jsx";
import Messages from "../pages/owner/Messages/Messages.jsx";
import WorkerDashboard from "../pages/worker/WorkerDashboard/WorkerDashboard.jsx";
import WorkerProjects from "../pages/worker/My Projects/WorkersProjects.jsx";
import WorkerProfile from "../pages/worker/Profile/WorkerProfile.jsx";
import WorkerMessages from "../pages/worker/Worker Messages/WorkerMessages.jsx";
import WorkerTasks from "../pages/worker/My Tasks/WorkersTasks.jsx";
import AdminDashboard from "../pages/admin/AdminDashboard/AdminDashboard.jsx";
import AdminBusinesses from "../pages/admin/AdminBusinesses/AdminBusinesses.jsx";
import AdminUsers from "../pages/admin/AdminUsers/AdminUsers.jsx";
import AdminSettings from "../pages/admin/AdminSettings/AdminSettings.jsx";
import ActivityLog from "../pages/admin/ActivityLog/ActivityLog.jsx";
import AdminLayout from "../pages/admin/AdminLayout/AdminLayout.jsx";

const homeFor = (role) => {
    if (role === "EMPLOYEE") return "/worker/dashboard";
    if (role === "ADMIN") return "/admin";
    return "/dashboard";
};

function ProtectedRoute({children, allowedRoles}) {
    const token = localStorage.getItem("token");

    if (!token) return <Navigate to="/" replace/>;

    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.exp * 1000 < Date.now()) {
            localStorage.clear();
            return <Navigate to="/" replace/>;
        }
    } catch (e) {
        localStorage.clear();
        return <Navigate to="/" replace/>;
    }

    const role = localStorage.getItem("role");

    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to={homeFor(role)} replace/>;
    }

    return children;
}

const owner = (page) => (
    <ProtectedRoute allowedRoles={["OWNER"]}>{page}</ProtectedRoute>
);

const worker = (page) => (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>{page}</ProtectedRoute>
);

const admin = (page) => (
    <ProtectedRoute allowedRoles={["ADMIN"]}>{page}</ProtectedRoute>
);

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Auth/>}/>

                {/* Owner side */}
                <Route path="/dashboard" element={owner(<Dashboard/>)}/>
                <Route path="/employees" element={owner(<Employees/>)}/>
                <Route path="/tasks" element={owner(<Tasks/>)}/>
                <Route path="/attendance" element={owner(<Attendance/>)}/>
                <Route path="/clients" element={owner(<Clients/>)}/>
                <Route path="/companySettings" element={owner(<CompanySettings/>)}/>
                <Route path="/expenses" element={owner(<Expenses/>)}/>
                <Route path="/invoices" element={owner(<Invoices/>)}/>
                <Route path="/materials" element={owner(<Materials/>)}/>
                <Route path="/projects" element={owner(<Projects/>)}/>
                <Route path="/messages" element={owner(<Messages/>)}/>

                {/* Worker side */}
                <Route path="/worker/dashboard" element={worker(<WorkerDashboard/>)}/>
                <Route path="/worker/projects" element={worker(<WorkerProjects/>)}/>
                <Route path="/worker/tasks" element={worker(<WorkerTasks/>)}/>
                <Route path="/worker/messages" element={worker(<WorkerMessages/>)}/>
                <Route path="/worker/profile" element={worker(<WorkerProfile/>)}/>

                {/* Admin side */}
                <Route path="/admin" element={admin(<AdminLayout />)}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="businesses" element={<AdminBusinesses />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="activity" element={<ActivityLog />} />
                    <Route path="settings" element={<AdminSettings />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;