import "../OwnerNavbar/Navbar.css";
import { Link } from "react-router-dom";

function AdminNavbar({ onMenuClick }) {
    const currentDate = new Date();

    return (
        <div className="navbar">
            <button className="menu-btn" onClick={onMenuClick}>
                <i className="bi bi-chevron-right"></i>
            </button>
            <p className="date">{currentDate.toDateString()}</p>
            <div className="userName" style={{ marginLeft: "auto" }}>
                <p className="businessName">Admin</p>
                <Link to="/admin/settings">
                    <div className="userIcon">
                        <p>AD</p>
                    </div>
                </Link>
            </div>
        </div>
    );
}

export default AdminNavbar;