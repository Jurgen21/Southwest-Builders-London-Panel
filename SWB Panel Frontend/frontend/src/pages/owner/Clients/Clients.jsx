import Sidebar from "../../../components/Sidebar/OwnerSidebar/Sidebar.jsx";
import {Outlet} from "react-router-dom";
import Navbar from "../../../components/Navbar/OwnerNavbar/Navbar.jsx";
import {useEffect, useState} from "react";

function Clients() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    const [client, setClient] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        createdAt: ""
    });

    const [editClient, setEditClient] = useState({
        id: "",
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        createdAt: ""
    });

    const openEditModal = (cli) => {
        setEditClient({
            id: cli.id,
            firstName: cli.firstName,
            lastName: cli.lastName,
            createdAt: cli.createdAt,
            email: cli.email,
            phone: cli.phone,
            address: cli.address
        });
        setShowEditModal(true);
    }

    const [clients, setClients] = useState([]);

    const [totalClients, setTotalClients] = useState({
        totalClients: 0
    });

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            try {
                const [clientRes] = await Promise.all([fetch(`http://localhost:8080/api/clients/getClient/${businessId}`, {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                })]);

                const clientData = await clientRes.json();
                setClients(clientData);

                setTotalClients({
                    totalClients: clientData.length
                });

            } catch (error) {
                console.log(error);
            }
        }

        fetchData();
    }, []);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;
    const totalPages = Math.ceil(totalClients.totalClients / pageSize);

    const showingFrom = (currentPage - 1) * pageSize + 1;
    const showingTo = Math.min(currentPage * pageSize, totalClients.totalClients);

    const paginatedClients = clients.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const addClient = async () => {
        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const add = await fetch(`http://localhost:8080/api/clients/createClient/${businessId}`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(client)
            });

            if (add.ok) {
                setShowAddModal(false);
            }

        } catch (error) {
            console.log(error);
        }
    }

    const editClientApi = async (client) => {
        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const edit = await fetch(`http://localhost:8080/api/clients/editClient/${editClient.id}/${businessId}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(editClient)
            });

            if(edit.ok) {
                const update = await edit.json();

                setClients(prev =>
                    prev.map(c => c.id === update.id ? update : c)
                );

                setShowEditModal(false);
            }

        } catch (error) {
            console.log(error);
        }

    }

    const deleteClientApi = async (client) => {
        if (!window.confirm("Are you sure you want to delete this client?")) return;

        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const deleteClient = await fetch(`http://localhost:8080/api/clients/deleteClient/${client.id}/${businessId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if(deleteClient.ok) {
                setClients(prev => prev.filter(c => c.id !== client.id));

                setTotalClients(prev => ({
                    totalClients: prev.totalClients - 1
                }));

            }

        } catch (error) {
            console.log(error);
        }
    }

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}/>
            <div className="main">
                <Navbar/>
                <div className="page-content">
                    <div className="dashboardContent">

                        <div className="pageHeader">
                            <div>
                                <h4 className="text-white">Clients</h4>
                            </div>
                            <button className="btn2" onClick={() => setShowAddModal(true)}>
                                <span className="spn2"><i className="bi bi-plus"></i>Add Client</span>
                            </button>
                        </div>

                        <div className="dashboardRow1">
                            <div className="dashboardInfo">
                                <p className="kpi-label">Total Clients</p>
                                <h2 className="kpi-value">{totalClients.totalClients}</h2>
                            </div>
                        </div>

                        <div className="employeeData">
                            <div className="emp-table-card">

                                <table className="emp-table">
                                    <thead>
                                    <tr>
                                        <th>Client</th>
                                        <th>Address</th>
                                        <th>Phone</th>
                                        <th>Email</th>
                                        <th>Joined</th>
                                        <th style={{textAlign: "right"}}>Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {paginatedClients.map((cli) => (<tr key={cli.id}>
                                        <td>
                                            <div className="emp-cell">
                                                <div className="emp-avatar"
                                                     style={{background: "#2a2660", color: "#AFA9EC"}}>
                                                    {cli.firstName[0]}{cli.lastName[0]}
                                                </div>
                                                <div>
                                                    <p className="emp-name">{cli.firstName} {cli.lastName}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{cli.address}</td>
                                        <td>+355{cli.phone}</td>
                                        <td>{cli.email}</td>
                                        <td>{cli.createdAt ? new Date(cli.createdAt).toLocaleDateString("en-US", {
                                            day: "2-digit", month: "short", year: "numeric"
                                        }) : "-"}</td>
                                        <td>
                                            <div className="emp-actions">
                                                <button className="emp-btn" onClick={() => openEditModal(cli)}>
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button className="emp-btn danger" onClick={() => deleteClientApi(cli)}>
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>))}
                                    </tbody>
                                </table>


                                <div className="emp-footer">
                                    <span className="emp-footer-info">Showing {showingFrom}-{showingTo} of {totalClients.totalClients} clients</span>

                                    <div className="emp-pagination">
                                        <button
                                            className="emp-page-btn"
                                            disabled={currentPage === 1}
                                            onClick={() => setCurrentPage(p => p - 1)}
                                        >
                                            Previous
                                        </button>

                                        {[...Array(totalPages)].map((_, i) => (
                                            <button
                                                key={i}
                                                className={`emp-page-btn ${currentPage === i + 1 ? "active" : ""}`}
                                                onClick={() => setCurrentPage(i + 1)}
                                            >
                                                {i + 1}
                                            </button>
                                        ))}

                                        <button
                                            className="emp-page-btn"
                                            disabled={currentPage === totalPages}
                                            onClick={() => setCurrentPage(p => p + 1)}
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {showAddModal && (<div className="emp-form-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                        <div className="emp-form-header">
                            <h3 className="emp-form-title">Add Client</h3>
                            <button className="emp-form-close" onClick={() => setShowAddModal(false)}>
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>
                        <div className="emp-form-body">
                            <div className="emp-form-row">
                                <div className="emp-form-group">
                                    <label>First name</label>
                                    <input name="firstName" type="text" placeholder="e.g. Arben"
                                           onChange={(c) => setClient({
                                               ...client, firstName: c.target.value
                                           })} required/>
                                </div>
                                <div className="emp-form-group">
                                    <label>Last name</label>
                                    <input name="lastName" type="text" placeholder="e.g. Koci"
                                           onChange={(c) => setClient({
                                               ...client, lastName: c.target.value
                                           })} required/>
                                </div>
                            </div>
                            <div className="emp-form-row">
                                <div className="emp-form-group">
                                    <label>Email</label>
                                    <input name="email" type="email" placeholder="arben@company.com" required
                                           onChange={(c) => setClient({...client, email: c.target.value})}/>
                                </div>
                                <div className="emp-form-group">
                                    <label>Phone</label>
                                    <input name="phone" type="tel" placeholder="355691234567"
                                           onChange={(c) => setClient({...client, phone: c.target.value})}
                                           required/>
                                </div>
                            </div>
                            <div className="emp-form-row">
                                <div className="emp-form-group">
                                    <label>Address</label>
                                    <input name="address" type="text" placeholder="Your address"
                                           onChange={(c) => setClient({...client, address: c.target.value})}
                                           required/>
                                </div>
                            </div>
                        </div>
                        <div className="emp-form-footer">
                            <button className="emp-cancel-btn" onClick={() => setShowAddModal(false)}>Cancel
                            </button>
                            <button className="emp-submit-btn" onClick={addClient}>Add Client</button>
                        </div>
                    </div>
                </div>)}

                {showEditModal && (<div className="emp-form-overlay" onClick={() => setShowEditModal(false)}>
                    <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                        <div className="emp-form-header">
                            <h3 className="emp-form-title">Edit Client</h3>
                            <button className="emp-form-close" onClick={() => setShowEditModal(false)}>
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>
                        <div className="emp-form-body">
                            <div className="emp-form-row">
                                <div className="emp-form-group">
                                    <label>First name</label>
                                    <input type="text" placeholder="e.g. Arben"
                                           value={editClient.firstName} onChange={(c) => setEditClient({...editClient, firstName: c.target.value})}
                                    />
                                </div>
                                <div className="emp-form-group">
                                    <label>Last name</label>
                                    <input type="text" placeholder="e.g. Koci"
                                           value={editClient.lastName} onChange={(c) => setEditClient({...editClient, lastName: c.target.value})}
                                    />
                                </div>
                            </div>
                            <div className="emp-form-row">
                                <div className="emp-form-group">
                                    <label>Email</label>
                                    <input type="email" placeholder="arben@company.com"
                                           value={editClient.email} onChange={(c) => setEditClient({...editClient, email: c.target.value})}
                                    />
                                </div>
                                <div className="emp-form-group">
                                    <label>Phone</label>
                                    <input type="tel" placeholder="355691234567"
                                           value={editClient.phone} onChange={(c) => setEditClient({...editClient, phone: c.target.value})}
                                    />
                                </div>
                            </div>
                            <div className="emp-form-row">
                                <div className="emp-form-group">
                                    <label>Address</label>
                                    <input type="text" placeholder="Your address"
                                           value={editClient.address} onChange={(c) => setEditClient({...editClient, address: c.target.value})}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="emp-form-footer">
                            <button className="emp-cancel-btn" onClick={() => setShowEditModal(false)}>Cancel
                            </button>
                            <button className="emp-submit-btn" onClick={editClientApi}>Save changes</button>
                        </div>
                    </div>
                </div>)}

                <Outlet/>
            </div>
        </div>
    );
}

export default Clients;