import Sidebar from "../../../components/Sidebar/OwnerSidebar/Sidebar.jsx";
import {Outlet} from "react-router-dom";
import Navbar from "../../../components/Navbar/OwnerNavbar/Navbar.jsx";
import './Invoices.css';
import {useEffect, useState} from "react";

function Invoices() {

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    const [invoices, setInvoices] = useState([]);

    const [clients, setClients] = useState([]);
    const [projects, setProjects] = useState([]);

    const capitalize = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';

    const [invoice, setInvoice] = useState({
        name: "",
        clientId: "",
        projectId: "",
        status: "",
        amount: "",
        file: "",
        dueDate: ""
    });

    const [totalInvoices, setTotalInvoices] = useState({
        totalInvoices: 0
    });

    const [invoicesInfo, setInvoicesInfo] = useState({
        paid: 0,
        pending: 0,
        overdue: 0
    });

    const [editInvoice, setEditInvoice] = useState({
        id: "",
        name: "",
        clientId: "",
        projectId: "",
        status: "",
        amount: "",
        file: "",
        dueDate: ""
    });

    const openEditModal = (inv) => {
        setEditInvoice({
            id: inv.id,
            name: inv.name ?? "",
            clientId: inv.clientId ?? "",
            projectId: inv.projectId ?? "",
            status: inv.status ?? "",
            amount: inv.amount ?? "",
            file: inv.file ?? "",
            dueDate: inv.dueDate ?? ""
        })
    }

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;
    const totalPages = Math.ceil(totalInvoices.totalInvoices / pageSize);

    const showingFrom = (currentPage - 1) * pageSize + 1;
    const showingTo = Math.min(currentPage * pageSize, totalInvoices.totalInvoices);

    const paginatedTasks = invoices.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const fetchClients = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const res = await fetch(`http://localhost:8080/api/clients/getClient/${businessId}`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                },
            });

            const data = await res.json();
            setClients(data);

        } catch (error) {
            console.log(error);
        }
    }

    const fetchProjects = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const res = await fetch(`http://localhost:8080/api/projects/getProjects/${businessId}`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await res.json();
            setProjects(data);

        } catch (error) {
            console.log(error);
        }
    }

    const addInvoice = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        const formData = new FormData();
        formData.append("name", invoice.name);
        formData.append("clientId", invoice.clientId);
        formData.append("projectId", invoice.projectId);
        formData.append("status", invoice.status);
        formData.append("amount", invoice.amount);
        formData.append("dueDate", invoice.dueDate);
        formData.append("file", invoice.file);


        try {
            const add = await fetch(`http://localhost:8080/api/invoices/createInvoice/${businessId}`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });

            if(add.ok) {
                setShowAddModal(false);
            }

        } catch (error) {
            console.log(error);
        }
    }

    const editInvoiceApi = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        const formData = new FormData();
        formData.append("name", editInvoice.name);
        formData.append("clientId", editInvoice.clientId);
        formData.append("projectId", editInvoice.projectId);
        formData.append("status", editInvoice.status);
        formData.append("amount", editInvoice.amount);
        formData.append("dueDate", editInvoice.dueDate);

        if (editInvoice.file) {
            formData.append("file", editInvoice.file);
        }

        try {
            const edit = await fetch(`http://localhost:8080/api/invoices/editInvoice/${editInvoice.id}/${businessId}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });

            if (edit.ok) {
                setShowEditModal(false);
            }
        } catch (error) {
            console.log(error);
        }
    }

    const deleteInvoiceApi = async (id) => {
        if(!window.confirm("Are you sure you want to delete this invoice?")) return;

        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const deleteInvoice = await fetch(`http://localhost:8080/api/invoices/deleteInvoice/${id}/${businessId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if(deleteInvoice.ok) {
                setInvoices(prev => prev.filter(i => i.id !== invoice.id));

                setTotalInvoices(prev => ({
                  totalInvoices: prev.totalInvoices - 1,
                }));

                setInvoicesInfo(prev => {
                    const deleted = invoices.find(inv => inv.id === id);
                    if(!deleted) return prev;

                    return {
                        paid: prev.paid - 1,
                        pending: prev.pending - 1,
                        overdue: prev.overdue - 1
                    }
                });
            }

        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            try {
                const invoicesRes = await fetch(`http://localhost:8080/api/invoices/getInvoices/${businessId}`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const invoicesData = await invoicesRes.json();
                setInvoices(invoicesData);

                const paidInvoice = invoicesData.filter(i => i.status?.toUpperCase() === "PAID");
                const pendingInvoice = invoicesData.filter(i => i.status?.toUpperCase() === "PENDING");
                const overdueInvoice = invoicesData.filter(i => i.status?.toUpperCase() === "OVERDUE");

                setTotalInvoices({
                    totalInvoices: invoicesData.length
                });

                setInvoicesInfo({
                    paid: paidInvoice.reduce((sum, i) => sum + i.amount, 0),
                    pending: pendingInvoice.reduce((sum, i) => sum + i.amount, 0),
                    overdue: overdueInvoice.reduce((sum, i) => sum + i.amount, 0)
                });

            } catch (error) {
                console.log(error);
            }
        }
        fetchData();
        fetchProjects();
        fetchClients();
    }, []);

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}/>
            <div className="main">
                <Navbar />
                <div className="page-content">
                    <Outlet />

                    <div className="page-content">
                        <div className="dashboardContent">

                            <div className="pageHeader">
                                <div>
                                    <h4 className="text-white">Invoices</h4>
                                </div>
                                <button className="btn2" onClick={() => setShowAddModal(true)}>
                                    <span className="spn2"><i className="bi bi-plus"></i>Add Invoice</span>
                                </button>
                            </div>

                            <div className="dashboardRow1">
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Total Invoices</p>
                                    <h2 className="kpi-value">{totalInvoices.totalInvoices}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Paid</p>
                                    <h2 className="kpi-value" style={{color: "#1D9E75"}}>€{invoicesInfo.paid.toLocaleString()}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Pending</p>
                                    <h2 className="kpi-value"
                                        style={{color: "#FAC775"}}>€{invoicesInfo.pending.toLocaleString()}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Overdue</p>
                                    <h2 className="kpi-value"
                                        style={{color: "#E24B4A"}}>€{invoicesInfo.overdue.toLocaleString()}</h2>
                                </div>
                            </div>

                            <div className="employeeData">
                                <div className="emp-table-card">
                                    <table className="emp-table">
                                        <thead>
                                        <tr>
                                            <th>Invoice</th>
                                            <th>Client</th>
                                            <th>Project</th>
                                            <th>Amount</th>
                                            <th>Due Date</th>
                                            <th>Status</th>
                                            <th style={{textAlign: "right"}}>Actions</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {paginatedTasks.map((inv) => (
                                            <tr key={inv.id}>
                                                <td>{inv.name}</td>
                                                <td>{inv.clientName}</td>
                                                <td>{inv.projectName}</td>
                                                <td>€{inv.amount.toLocaleString()}</td>
                                                <td>{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString("en-US", {
                                                    day: "2-digit", month: "short", year: "numeric"
                                                }) : "-"}</td>
                                                <td className="status">
                                                    <div className="statusWrapper">
                                                        <span className={`status-${inv.status}`}>{capitalize(inv.status)}</span>
                                                    </div>
                                                    </td>
                                                <td>
                                                    <div className="emp-actions">
                                                        <button className="emp-btn" onClick={() => { openEditModal(inv); setShowEditModal(true); }}>
                                                            <i className="bi bi-pencil"></i>
                                                        </button>
                                                        <button className="emp-btn danger" onClick={() => deleteInvoiceApi(inv.id)}>
                                                            <i className="bi bi-trash"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>


                                    <div className="emp-footer">
                                        <span className="emp-footer-info">
                                            Showing {showingFrom}-{showingTo} of {totalInvoices.totalInvoices} invoices
                                        </span>

                                        <div className="emp-pagination">
                                            <button
                                                className="emp-page-btn"
                                                disabled={currentPage === 1}
                                                onClick={() => setCurrentPage((p) => p - 1)}
                                            >
                                                Previous
                                            </button>

                                            {Array.from({length: totalPages}, (_, i) => i + 1).map((page) => (
                                                <button
                                                    key={page}
                                                    className={`emp-page-btn ${currentPage === page ? "active" : ""}`}
                                                    onClick={() => setCurrentPage(page)}
                                                >
                                                    {page}
                                                </button>
                                            ))}

                                            <button
                                                className="emp-page-btn"
                                                disabled={currentPage === totalPages}
                                                onClick={() => setCurrentPage((p) => p + 1)}
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>

                                    {showAddModal && (<div className="emp-form-overlay" onClick={() => setShowAddModal(false)}>
                                        <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                                            <div className="emp-form-header">
                                                <h3 className="emp-form-title">Add Invoice</h3>
                                                <button className="emp-form-close" onClick={() => setShowAddModal(false)}>
                                                    <i className="bi bi-x-lg"></i>
                                                </button>
                                            </div>
                                            <div className="emp-form-body">
                                                <div className="emp-form">
                                                    <div className="emp-form-group">
                                                        <label>Invoice name</label>
                                                        <input name="name" type="text" placeholder="e.g. INV-2026-014"
                                                               onChange={(e) => setInvoice({
                                                                   ...invoice, name: e.target.value
                                                               })} required/>
                                                    </div>
                                                </div>
                                                <div className="emp-form-row">
                                                    <div className="emp-form-group">
                                                        <label>Client</label>
                                                        <select
                                                            name="clientId"
                                                            onChange={(e) => setInvoice({...invoice, clientId: e.target.value})}
                                                            required
                                                        >
                                                            <option value="">Select client</option>
                                                            {clients.map((c) => (
                                                                <option key={c.id} value={c.id}>
                                                                    {c.firstName} {c.lastName}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="emp-form-group">
                                                        <label>Project</label>
                                                        <select
                                                            name="projectId"
                                                            onChange={(e) => setInvoice({...invoice, projectId: e.target.value})}
                                                            required
                                                        >
                                                            <option value="">Select Project</option>
                                                            {projects.map((p) => (
                                                                <option key={p.id} value={p.id}>
                                                                    {p.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                                <div className="emp-form-row">
                                                    <div className="emp-form-group">
                                                        <label>Amount</label>
                                                        <input name="amount" type="text" placeholder="e.g. 12000€"
                                                               onChange={(e) => setInvoice({
                                                                   ...invoice, amount: e.target.value
                                                               })} required/>
                                                    </div>
                                                    <div className="emp-form-group">
                                                        <label>Due Date</label>
                                                        <input name="deadline" type="date"
                                                               onChange={(e) => setInvoice({...invoice, dueDate: e.target.value})}
                                                               required/>
                                                    </div>
                                                </div>
                                                <div className="emp-form-row">
                                                    <div className="emp-form-group">
                                                        <label>Status</label>
                                                        <select name="status"
                                                                onChange={(e) => setInvoice({...invoice, status: e.target.value})}
                                                                required>
                                                            <option value="">Select status</option>
                                                            <option value="PAID">Paid</option>
                                                            <option value="UNPAID">Unpaid</option>
                                                        </select>
                                                    </div>
                                                    <div className="emp-form-group">
                                                        <label>File</label>
                                                        <input name="file"
                                                               onChange={(e) => setInvoice({...invoice, file: e.target.files[0]})}
                                                               type="file"
                                                               required
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="emp-form-footer">
                                                <button className="emp-cancel-btn" onClick={() => setShowAddModal(false)}>Cancel
                                                </button>
                                                <button className="emp-submit-btn" onClick={addInvoice}>Add Invoice</button>
                                            </div>
                                        </div>
                                    </div>)}

                                    {showEditModal && (<div className="emp-form-overlay" onClick={() => setShowEditModal(false)}>
                                        <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                                            <div className="emp-form-header">
                                                <h3 className="emp-form-title">Edit Invoice</h3>
                                                <button
                                                    className="emp-form-close"
                                                    onClick={() => setShowEditModal(false)}
                                                >
                                                    <i className="bi bi-x-lg"></i>
                                                </button>
                                            </div>

                                            <div className="emp-form-body">
                                                <div className="emp-form">
                                                    <div className="emp-form-group">
                                                        <label>Invoice Name</label>
                                                        <input
                                                            type="text"
                                                            value={editInvoice.name}
                                                            onChange={(e) =>
                                                                setEditInvoice({
                                                                    ...editInvoice,
                                                                    name: e.target.value,
                                                                })
                                                            }
                                                        />
                                                    </div>
                                                </div>

                                                <div className="emp-form-row">
                                                    <div className="emp-form-group">
                                                        <label>Client</label>
                                                        <select
                                                            value={editInvoice.clientId}
                                                            onChange={(e) =>
                                                                setEditInvoice({
                                                                    ...editInvoice,
                                                                    clientId: e.target.value,
                                                                })
                                                            }
                                                        >
                                                            <option value="">Select client</option>
                                                            {clients.map((c) => (
                                                                <option key={c.id} value={c.id}>
                                                                    {c.firstName} {c.lastName}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    <div className="emp-form-group">
                                                        <label>Project</label>
                                                        <select
                                                            value={editInvoice.projectId}
                                                            onChange={(e) =>
                                                                setEditInvoice({
                                                                    ...editInvoice,
                                                                    projectId: e.target.value,
                                                                })
                                                            }
                                                        >
                                                            <option value="">Select Project</option>
                                                            {projects.map((p) => (
                                                                <option key={p.id} value={p.id}>
                                                                    {p.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="emp-form-row">
                                                    <div className="emp-form-group">
                                                        <label>Amount</label>
                                                        <input
                                                            type="number"
                                                            value={editInvoice.amount}
                                                            onChange={(e) =>
                                                                setEditInvoice({
                                                                    ...editInvoice,
                                                                    amount: e.target.value,
                                                                })
                                                            }
                                                        />
                                                    </div>

                                                    <div className="emp-form-group">
                                                        <label>Due Date</label>
                                                        <input name="deadline" type="date"
                                                               value={editInvoice.dueDate}
                                                               onChange={(e) => setEditInvoice({...editInvoice, dueDate: e.target.value})}
                                                               required/>
                                                    </div>
                                                </div>

                                                <div className="emp-form-row">
                                                    <div className="emp-form-group">
                                                        <label>Status</label>
                                                        <select
                                                            value={editInvoice.status}
                                                            onChange={(e) =>
                                                                setEditInvoice({
                                                                    ...editInvoice,
                                                                    status: e.target.value,
                                                                })
                                                            }
                                                        >
                                                            <option value="">Select status</option>
                                                            <option value="PAID">Paid</option>
                                                            <option value="UNPAID">Unpaid</option>
                                                        </select>
                                                    </div>
                                                    <div className="emp-form-group">
                                                        <label>File</label>

                                                        <input name="file"
                                                               onChange={(e) => setEditInvoice({...editInvoice, file: e.target.files[0]})}
                                                               type="file"
                                                        />
                                                </div>
                                            </div>

                                            <div className="emp-form-footer">
                                                <button
                                                    className="emp-cancel-btn"
                                                    onClick={() => setShowEditModal(false)}
                                                >
                                                    Cancel
                                                </button>

                                                <button
                                                    className="emp-submit-btn"
                                                    onClick={editInvoiceApi}
                                                >
                                                    Update Invoice
                                                </button>
                                            </div>
                                            </div>
                                        </div>
                                    </div>)}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
export default Invoices;