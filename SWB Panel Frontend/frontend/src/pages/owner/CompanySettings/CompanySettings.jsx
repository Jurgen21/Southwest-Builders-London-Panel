import Sidebar from "../../../components/Sidebar/OwnerSidebar/Sidebar.jsx";
import {Outlet} from "react-router-dom";
import Navbar from "../../../components/Navbar/OwnerNavbar/Navbar.jsx";
import './CompanySettings.css';
import businessLogo from "../../../assets/images/swbLogo.png";
import {useEffect, useState, useRef} from "react";

function CompanySettings() {

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const fileInputRef = useRef(null);

    const [editCompanySettings, setEditCompanySettings] = useState({
        id: "",
        businessName: "",
        registrationNumber: "",
        email: "",
        number: "",
        logoPath: "",
        address: ""
    });
    const [originalSettings, setOriginalSettings] = useState(null);

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            const file = e.target.files[0];
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    useEffect(() => {
        const fetchCompanySettings = async () => {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            try {
                const res = await fetch(`http://localhost:8080/api/companySettings/getCompanySettings/${businessId}`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });

                const companySettingsData = await res.json();
                if (companySettingsData.length > 0) {
                    const cs = companySettingsData[0];
                    const loaded = {
                        id: cs.id,
                        businessName: cs.businessName,
                        registrationNumber: cs.registrationNumber,
                        email: cs.email,
                        number: cs.number,
                        logoPath: cs.logoPath,
                        address: cs.address
                    };
                    setEditCompanySettings(loaded);
                    setOriginalSettings(loaded);
                }
            } catch (error) {
                console.log(error)
            }
        }
        fetchCompanySettings();
    }, []);

    const handleCancel = () => {
        if (originalSettings) {
            setEditCompanySettings(originalSettings);
        }
        setSelectedFile(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(null);
    };

    const editCompanySettingsApi = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        const formData = new FormData();
        formData.append("companyName", editCompanySettings.businessName);
        formData.append("registrationNumber", editCompanySettings.registrationNumber);
        formData.append("email", editCompanySettings.email);
        formData.append("number", editCompanySettings.number);
        formData.append("address", editCompanySettings.address);

        if (selectedFile) {
            formData.append("file", selectedFile);
        }

        try {
            const update = await fetch(`http://localhost:8080/api/companySettings/updateCompanySettings/${editCompanySettings.id}/${businessId}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });

            if (update.ok) {
                const updated = await update.json();
                setEditCompanySettings(prev => ({ ...prev, ...updated }));
                setOriginalSettings(prev => ({ ...prev, ...updated }));
                setSelectedFile(null);
                setPreviewUrl(null);
            }
        } catch (error) {
            console.log(error)
        }
    }

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}/>
            <div className="main">
                <Navbar />
                <div className="page-content">

                    <div className="settingsPage">
                        <h2>Company Settings</h2>

                        <div className="businessInfo">
                            <p className="intro">Business Info</p>

                            <div className="introDiv">
                                <div className="inputInfo">
                                    <label htmlFor="businessName">Business Name</label>
                                    <input
                                        type="text"
                                        id="businessName"
                                        name="businessName"
                                        value={editCompanySettings.businessName}
                                        onChange={(e) =>
                                            setEditCompanySettings({
                                                ...editCompanySettings,
                                                businessName: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                                <div className="inputInfo">
                                    <label htmlFor="registrationNumber">Registration Number</label>
                                    <input type="text"
                                           id="registrationNumber"
                                           name="registrationNumber"
                                           value={editCompanySettings.registrationNumber}
                                           onChange={(e) =>
                                               setEditCompanySettings({
                                                   ...editCompanySettings,
                                                   registrationNumber: e.target.value,
                                               })
                                           }
                                    />
                                </div>
                                <div className="inputInfo">
                                    <label htmlFor="contactEmail">Contact Email</label>
                                    <input
                                        type="email"
                                        id="contactEmail"
                                        name="contactEmail"
                                        value={editCompanySettings.email}
                                        onChange={(e) =>
                                            setEditCompanySettings({
                                                ...editCompanySettings,
                                                email: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                                <div className="inputInfo">
                                    <label htmlFor="businessNumber">Number</label>
                                    <input type="tel"
                                           id="businessNumber"
                                           name="businessNumber"
                                           value={editCompanySettings.number}
                                           onChange={(e) =>
                                               setEditCompanySettings({
                                                   ...editCompanySettings,
                                                   number: e.target.value,
                                               })
                                           } />
                                </div>
                                <div className="inputInfoAddress">
                                    <label htmlFor="businessAddress">Address</label>
                                    <input type="text"
                                           id="businessAddress"
                                           name="businessAddress"
                                           value={editCompanySettings.address}
                                           onChange={(e) =>
                                               setEditCompanySettings({
                                                   ...editCompanySettings,
                                                   address: e.target.value,
                                               })
                                           }
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="businessInfo">
                            <p className="intro">Branding</p>

                            <div className="brandingDiv">
                                <div className="brandLogo">
                                    <img
                                        src={
                                            previewUrl
                                                ? previewUrl
                                                : editCompanySettings.logoPath
                                                    ? `http://localhost:8080/${editCompanySettings.logoPath}`
                                                    : businessLogo
                                        }
                                        alt="Company logo"
                                        className="miniLogo"
                                    />
                                </div>

                                <div className="logoInput">
                                    <p>Logo</p>

                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        style={{ display: "none" }}
                                        onChange={handleFileChange}
                                        accept="image/*"
                                    />

                                    <button
                                        onClick={() => fileInputRef.current.click()}
                                        style={{
                                            border: "1px solid #3a3a3a",
                                            background: "transparent",
                                            color: "#fff",
                                            padding: "8px 14px",
                                            borderRadius: "6px",
                                            fontSize: "13px",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "6px",
                                            cursor: "pointer"
                                        }}
                                    >
                                        <i
                                            className="bi bi-file-earmark-arrow-up"
                                            aria-hidden="true"
                                            style={{ fontSize: "16px" }}
                                        ></i>
                                        <span>{selectedFile ? selectedFile.name : "Upload new logo"}</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="settingsButton">
                            <button className="cancel" onClick={handleCancel}>Cancel</button>
                            <button className="saveChanges" onClick={editCompanySettingsApi}>
                                Save changes <i className="bi bi-arrow-right-circle"></i>
                            </button>
                        </div>

                        <Outlet />
                    </div>
                </div>
            </div>
        </div>
    );
}
export default CompanySettings;