import {Link} from "react-router-dom";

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

                <ul className="nav" style={{flexDirection: "column"}}>

                    <div className="category">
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
                        <li className="nav-item">
                            <Link to="/worker/projects" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-kanban-fill"></i>
                                    {open && <span>My Projects</span>}
                                </div>
                            </Link>
                            <Link to="/worker/tasks" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-check2-square"></i>
                                    {open && <span>My Tasks</span>}
                                </div>
                            </Link>
                        </li>
                    </div>

                    <div className="category">
                        <li className="nav-item">
                            <Link to="/worker/messages" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-chat-dots-fill"></i>
                                    {open && <span>My Messages</span>}
                                </div>
                            </Link>
                            <Link to="/worker/profile" className="nav-link">
                                <div className="linkItem">
                                    <i className="bi bi-person-workspace"></i>
                                    {open && <span>Profile</span>}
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