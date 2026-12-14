import '../OwnerNavbar/Navbar.css';
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:8080";

function Navbar({ onMenuClick }) {

    const [employee, setEmployee] = useState(null);

    useEffect(() => {
        const fetchEmployee = async () => {
            const token = localStorage.getItem("token");

            try {
                const response = await fetch(`${API}/api/employee/me`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }

                setEmployee(await response.json());
            } catch (error) {
                console.error("Error fetching employee:", error);
            }
        };

        fetchEmployee();

        // reload when the profile page saves changes
        window.addEventListener("profile-updated", fetchEmployee);
        return () => window.removeEventListener("profile-updated", fetchEmployee);
    }, []);

    const getInitials = (name) => {
        if (!name) return "";

        return name
            .split(" ")
            .map(word => word[0])
            .join("")
            .substring(0, 2)
            .toUpperCase();
    };

    const currentDate = new Date();

    return (
        <div className="navbar">
            <button className="menu-btn" onClick={onMenuClick}>
                <i className="bi bi-chevron-right"></i>
            </button>
            <p className="date">{currentDate.toDateString()}</p>
            <div className="userName">
                <p className="businessName"> {employee?.firstName} {employee?.lastName} </p>
                <Link to="/companySettings">
                    <div className="userIcon">
                        {employee?.photoPath ? (
                            <img
                                src={`${API}/${employee.photoPath}`}
                                alt="Profile"
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    borderRadius: "50%",
                                    objectFit: "cover"
                                }}
                            />
                        ) : (
                            <p>{getInitials(employee?.firstName)}{getInitials(employee?.lastName)}</p>
                        )}
                    </div>
                </Link>
            </div>
        </div>
    );
}

export default Navbar;