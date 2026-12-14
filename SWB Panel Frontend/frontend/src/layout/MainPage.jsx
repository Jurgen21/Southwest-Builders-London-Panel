import Navbar from "../components/Navbar/OwnerNavbar/Navbar.jsx";
import Footer from "../components/Footer/Footer.jsx";
import Sidebar from "../components/Sidebar/OwnerSidebar/Sidebar.jsx";
import { Outlet } from "react-router-dom";

function MainPage() {
    return (
        <div>
            <Navbar />

            <div style={{ display: "flex" }}>
                <Sidebar />

                <div style={{ padding: "20px", flex: 1 }}>
                    <Outlet />
                </div>
            </div>

            <Footer />
        </div>
    );
}

export default MainPage;