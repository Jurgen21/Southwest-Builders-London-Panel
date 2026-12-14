import { Link } from "react-router-dom";
import "../OwnerSidebar/Sidebar.css";

function AdminSidebar({ open, setOpen }) {

    const logout = () => localStorage.clear();

    return (
        <>
            {open && <div className="sidebar-overlay" onClick={() => setOpen(false)}></div>}

            <div className={open ? "sidebar open" : "sidebar closed"}>

                <button
                    className="toggle-btn"
                    onClick={() => setOpen(!open)}
                >
                    <i className="bi bi-chevron-right"></i>
                </button>

                <ul className="nav" style={{flexDirection: "column"}}>

                    <div className="category">
                        <li className="nav-item">
                            <Link to="/admin" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-house-door-fill"></i>
                                    {open && <span>Dashboard</span>}
                                </div>
                            </Link>
                        </li>
                    </div>

                    <div className="category">
                        <li className="nav-item">
                            <Link to="/admin/businesses" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-building-fill"></i>
                                    {open && <span>Businesses</span>}
                                </div>
                            </Link>
                            <Link to="/admin/users" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-people-fill"></i>
                                    {open && <span>Users</span>}
                                </div>
                            </Link>
                        </li>
                    </div>

                    <div className="category">
                        <li className="nav-item">
                            <Link to="/admin/activity" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-list-check"></i>
                                    {open && <span>Activity Log</span>}
                                </div>
                            </Link>
                            <Link to="/admin/settings" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-gear-fill"></i>
                                    {open && <span>Settings</span>}
                                </div>
                            </Link>
                        </li>
                    </div>

                    <div className="logout">
                        <li className="nav-item">
                            <Link to="/" className="nav-link" onClick={logout}>
                                <div className="linkItem">
                                    <i className="bi bi-box-arrow-right"></i>
                                    {open && <span>Logout</span>}
                                </div>
                            </Link>
                        </li>
                    </div>

                </ul>

            </div>
        </>
    );
}

export default AdminSidebar;