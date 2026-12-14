import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../../../components/Sidebar/AdminSidebar/AdminSidebar.jsx";
import Navbar from "../../../components/Navbar/AdminNavbar/AdminNavbar.jsx";

export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

            <div className="main">
                <Navbar onMenuClick={() => setSidebarOpen(true)} />

                <div className="page-content">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}