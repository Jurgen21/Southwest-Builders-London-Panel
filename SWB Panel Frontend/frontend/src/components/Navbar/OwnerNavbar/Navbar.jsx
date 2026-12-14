import './Navbar.css';
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:8080";

function Navbar({ onMenuClick }) {

    const [business, setBusiness] = useState(null);
    const [logoPath, setLogoPath] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");
        const headers = { Authorization: `Bearer ${token}` };

        const fetchBusiness = async () => {
            try {
                const response = await fetch(`${API}/api/business/${businessId}`, { headers });
                setBusiness(await response.json());
            } catch (error) {
                console.error(error);
            }
        };

        const fetchLogo = async () => {
            try {
                const response = await fetch(
                    `${API}/api/companySettings/getCompanySettings/${businessId}`,
                    { headers }
                );
                if (!response.ok) return;
                const data = await response.json();
                setLogoPath(Array.isArray(data) ? data[0]?.logoPath ?? "" : data?.logoPath ?? "");
            } catch (error) {
                console.error(error);
            }
        };

        fetchBusiness();
        fetchLogo();

        window.addEventListener("company-updated", fetchLogo);
        return () => window.removeEventListener("company-updated", fetchLogo);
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
                <p className="businessName"> {business?.name} </p>
                <Link to="/companySettings">
                    <div className="userIcon">
                        {logoPath ? (
                            <img
                                src={`${API}/${logoPath}`}
                                alt="Company logo"
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    borderRadius: "50%",
                                    objectFit: "cover"
                                }}
                            />
                        ) : (
                            <p>{getInitials(business?.name)}</p>
                        )}
                    </div>
                </Link>
            </div>
        </div>
    );
}

export default Navbar;