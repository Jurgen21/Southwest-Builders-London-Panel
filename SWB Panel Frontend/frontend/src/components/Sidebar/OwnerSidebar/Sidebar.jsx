import {Link} from "react-router-dom";
import "./Sidebar.css";

function Sidebar({ open, setOpen }) {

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

                <ul className="nav">

                    <div className="category">
                        {open &&<p>Main</p>}
                        <li className="nav-item">
                            <Link to="/dashboard" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-house-door-fill"></i>
                                    {open && <span>Dashboard</span>}
                                </div>
                            </Link>
                        </li>
                    </div>

                    <div className="category">
                        {open &&<p>People</p>}
                        <li className="nav-item">
                            <Link to="/employees" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-people-fill"></i>
                                    {open && <span>Employees</span>}
                                </div>
                            </Link>
                            <Link to="/clients" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-person-badge-fill"></i>
                                    {open && <span>Clients</span>}
                                </div>
                            </Link>
                        </li>
                    </div>

                    <div className="category">
                        {open &&<p>Projects</p>}
                        <li className="nav-item">
                            <Link to="/projects" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-kanban-fill"></i>
                                    {open && <span>Projects</span>}
                                </div>
                            </Link>
                            <Link to="/tasks" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-check2-square"></i>
                                    {open && <span>Tasks</span>}
                                </div>
                            </Link>
                        </li>
                    </div>

                    <div className="category">
                        {open &&<p>Finance</p>}
                        <li className="nav-item">
                            <Link to="/invoices" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-receipt"></i>
                                    {open && <span>Invoices</span>}
                                </div>
                            </Link>
                            <Link to="/expenses" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-credit-card-fill"></i>
                                    {open && <span>Expenses</span>}
                                </div>
                            </Link>
                            <Link to="/materials" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-box-fill"></i>
                                    {open && <span>Materials</span>}
                                </div>
                            </Link>
                        </li>
                    </div>

                    <div className="category">
                        {open &&<p>Communication</p>}
                        <li className="nav-item">
                            <Link to="/messages" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-chat-dots-fill"></i>
                                    {open && <span>Messages</span>}
                                </div>
                            </Link>
                        </li>
                    </div>

                    <div className="category">
                        {open &&<p>Settings</p>}
                        <li className="nav-item">
                            <Link to="/companySettings" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-gear-fill"></i>
                                    {open && <span>Company Settings</span>}
                                </div>
                            </Link>
                            <Link to="/attendance" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-person-workspace"></i>
                                    {open && <span>Attendance</span>}
                                </div>
                            </Link>
                        </li>
                    </div>

                    <div className="logout">
                        <li className="nav-item">
                            <Link to="/" className="nav-link">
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

export default Sidebar;