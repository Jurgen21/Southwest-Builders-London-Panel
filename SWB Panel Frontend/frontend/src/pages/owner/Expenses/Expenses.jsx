import Sidebar from "../../../components/Sidebar/OwnerSidebar/Sidebar.jsx";
import {Outlet} from "react-router-dom";
import Navbar from "../../../components/Navbar/OwnerNavbar/Navbar.jsx";
import {useEffect, useState} from "react";

function Expenses() {

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    const [totalExpenses, setTotalExpenses] = useState({
        totalExpenses: 0
    });

    const [expensesInfo, setExpensesInfo] = useState({
        materials: 0,
        labor: 0,
        other: 0
    });

    const [expenses, setExpenses] = useState([]);

    const [expense, setExpense] = useState({
        title: "",
        category: "",
        projectId: "",
        amount: 0,
        dueDate: "",
        receiptPath: ""
    });

    const [editExpense, setEditExpense] = useState({
        id: "",
        title: "",
        category: "",
        projectId: "",
        amount: 0,
        dueDate: "",
        receiptPath: ""
    });

    const openEditModal = (exp) => {
        setEditExpense({
            id: exp.id,
            title: exp.title ?? "",
            category: exp.category ?? "",
            projectId: exp.projectId ?? "",
            amount: exp.amount ?? "",
            dueDate: exp.dueDate ?? "",
            receiptPath: exp.receiptPath ?? ""
        })
    }

    const [projects, setProjects] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;
    const totalPages = Math.ceil(expenses.length / pageSize);

    const showingFrom = expenses.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const showingTo = Math.min(currentPage * pageSize, expenses.length);

    const paginatedExpenses = expenses.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const fetchProjects = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const response = await fetch(`http://localhost:8080/api/projects/getProjects/${businessId}`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();
            setProjects(data);

        } catch (error) {
            console.log(error);
        }
    }

    const addExpense = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        const formData = new FormData();
        formData.append("title", expense.title);
        formData.append("category", expense.category);
        formData.append("projectId", expense.projectId);
        formData.append("amount", expense.amount);
        formData.append("dueDate", expense.dueDate);
        formData.append("file", expense.receiptPath);

        try {
            const add = await fetch(`http://localhost:8080/api/expenses/createExpense/${businessId}`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });

            if (add.ok) {
                setShowAddModal(false);
            }

        } catch (error) {
            console.log(error);
        }
    }

    const editExpenseApi = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        const formData = new FormData();
        formData.append("title", editExpense.title);
        formData.append("category", editExpense.category);
        formData.append("projectId", editExpense.projectId);
        formData.append("amount", editExpense.amount);
        formData.append("dueDate", editExpense.dueDate);

        if (editExpense.receiptPath instanceof File) {
            formData.append("file", editExpense.receiptPath);
        }

        try {
            const updateExpense = await fetch(`http://localhost:8080/api/expenses/editExpenses/${editExpense.id}/${businessId}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });

            if (updateExpense.ok) {
                setShowEditModal(false);
            }

        } catch (error) {
            console.log(error);
        }
    }

    const deleteExpense = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) return;

        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const deleteExp = await fetch(`http://localhost:8080/api/expenses/deleteExpense/${id}/${businessId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (deleteExp.ok) {
                const deleted = expenses.find(exp => exp.id === id);

                setExpenses(prev => prev.filter(e => e.id !== id));

                setTotalExpenses(prev => ({
                    totalExpenses: prev.totalExpenses - (deleted ? deleted.amount : 0),
                }));

                if (deleted) {
                    const otherStatuses = ["EquipmentRental", "Subcontractors", "PermitsAndLicenses", "FuelAndTransport", "Insurance", "Utilities", "LegalFees", "Miscellaneous"];

                    setExpensesInfo(prev => ({
                        materials: prev.materials - (deleted.category === "Materials" ? deleted.amount : 0),
                        labor: prev.labor - (deleted.category === "Labor" ? deleted.amount : 0),
                        other: prev.other - (otherStatuses.includes(deleted.category) ? deleted.amount : 0)
                    }));
                }
            }

        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const expensesRes = await fetch(`http://localhost:8080/api/expenses/getExpenses/${businessId}`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const expensesData = await expensesRes.json();
            setExpenses(expensesData);

            const materialsExpense = expensesData.filter(e => e.category === "Materials");
            const laborExpense = expensesData.filter(e => e.category === "Labor");

            const otherStatuses = ["EquipmentRental", "Subcontractors", "PermitsAndLicenses", "FuelAndTransport", "Insurance", "Utilities", "LegalFees", "Miscellaneous"];
            const otherExpense = expensesData.filter(e => otherStatuses.includes(e.category));

            setTotalExpenses({
                totalExpenses: expensesData.reduce((sum, i) => sum + i.amount, 0)
            });

            setExpensesInfo({
                materials: materialsExpense.reduce((sum, i) => sum + i.amount, 0),
                labor: laborExpense.reduce((sum, i) => sum + i.amount, 0),
                other: otherExpense.reduce((sum, i) => sum + i.amount, 0)
            });
        }
        fetchData();
        fetchProjects();
    }, []);

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}/>
            <div className="main">
                <Navbar/>
                <div className="page-content">
                    <Outlet/>

                    <div className="page-content">
                        <div className="dashboardContent">

                            <div className="pageHeader">
                                <div>
                                    <h4 className="text-white">Expenses</h4>
                                </div>
                                <button className="btn2" onClick={() => setShowAddModal(true)}>
                                    <span className="spn2"><i className="bi bi-plus"></i>Add Expense</span>
                                </button>
                            </div>

                            <div className="dashboardRow1">
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Total Expenses</p>
                                    <h2 className="kpi-value">€{totalExpenses.totalExpenses.toLocaleString()}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Materials</p>
                                    <h2 className="kpi-value"
                                        style={{color: "#1D9E75"}}>€{expensesInfo.materials.toLocaleString()}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Labor</p>
                                    <h2 className="kpi-value"
                                        style={{color: "#FAC775"}}>€{expensesInfo.labor.toLocaleString()}</h2>
                                </div>
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Other</p>
                                    <h2 className="kpi-value"
                                        style={{color: "#E24B4A"}}>€{expensesInfo.other.toLocaleString()}</h2>
                                </div>
                            </div>

                            <div className="employeeData">
                                <div className="emp-table-card">

                                    <table className="emp-table">
                                        <thead>
                                        <tr>
                                            <th>Description</th>
                                            <th>Category</th>
                                            <th>Project</th>
                                            <th>Amount</th>
                                            <th>Due Date</th>
                                            <th style={{textAlign: "right"}}>Actions</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {paginatedExpenses.map((exp) => (
                                            <tr key={exp.id}>
                                                <td>{exp.title}</td>
                                                <td>{exp.category}</td>
                                                <td>{exp.projectName}</td>
                                                <td>€{exp.amount.toLocaleString()}</td>
                                                <td>{exp.dueDate ? new Date(exp.dueDate).toLocaleDateString("en-US", {
                                                    day: "2-digit", month: "short", year: "numeric"
                                                }) : "-"}</td>
                                                <td>
                                                    <div className="emp-actions">
                                                        <button className="emp-btn" onClick={() => { openEditModal(exp); setShowEditModal(true); }}>
                                                            <i className="bi bi-pencil"></i>
                                                        </button>
                                                        <button className="emp-btn danger" onClick={() => deleteExpense(exp.id)}>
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
                                            Showing {showingFrom}-{showingTo} of {expenses.length} expenses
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

                                    {showAddModal && (
                                        <div className="emp-form-overlay" onClick={() => setShowAddModal(false)}>
                                            <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                                                <div className="emp-form-header">
                                                    <h3 className="emp-form-title">Add Expense</h3>
                                                    <button className="emp-form-close"
                                                            onClick={() => setShowAddModal(false)}>
                                                        <i className="bi bi-x-lg"></i>
                                                    </button>
                                                </div>
                                                <div className="emp-form-body">
                                                    <div className="emp-form-row">
                                                        <div className="emp-form-group">
                                                            <label>Expense name</label>
                                                            <input name="name" type="text" placeholder="Cement delivery"
                                                                   onChange={(e) => setExpense({
                                                                       ...expense, title: e.target.value
                                                                   })} required/>
                                                        </div>
                                                        <div className="emp-form-group">
                                                            <label>Category</label>
                                                            <select name="category"
                                                                    onChange={(e) => setExpense({
                                                                        ...expense,
                                                                        category: e.target.value
                                                                    })}
                                                                    required>
                                                                <option value="">Select category</option>
                                                                <option value="Materials">Materials</option>
                                                                <option value="Labor">Labor</option>
                                                                <option value="EquipmentRental">Equipment Rental
                                                                </option>
                                                                <option value="Subcontractors">Subcontractors</option>
                                                                <option value="PermitsAndLicenses">Permits and
                                                                    Licenses
                                                                </option>
                                                                <option value="FuelAndTransport">Fuel and Transport
                                                                </option>
                                                                <option value="Insurance">Insurance</option>
                                                                <option value="Utilities">Utilities</option>
                                                                <option value="LegalFees">LegalFees</option>
                                                                <option value="Miscellaneous">Miscellaneous</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <div className="emp-form-row">
                                                        <div className="emp-form-group">
                                                            <label>Project</label>
                                                            <select
                                                                name="projectId"
                                                                onChange={(e) => setExpense({
                                                                    ...expense,
                                                                    projectId: e.target.value
                                                                })}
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
                                                        <div className="emp-form-group">
                                                            <label>Amount</label>
                                                            <input name="amount" type="text" placeholder="e.g. 12000€"
                                                                   onChange={(e) => setExpense({
                                                                       ...expense, amount: e.target.value
                                                                   })} required/>
                                                        </div>
                                                        <div className="emp-form-group">
                                                            <label>Due Date</label>
                                                            <input name="deadline" type="date"
                                                                   onChange={(e) => setExpense({
                                                                       ...expense,
                                                                       dueDate: e.target.value
                                                                   })}
                                                                   required/>
                                                        </div>
                                                        <div className="emp-form-group">
                                                            <label>File</label>
                                                            <input name="receiptPath"
                                                                   onChange={(e) => setExpense({
                                                                       ...expense,
                                                                       receiptPath: e.target.files[0]
                                                                   })}
                                                                   type="file"
                                                                   required
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="emp-form-row">

                                                    </div>
                                                </div>
                                                <div className="emp-form-footer">
                                                    <button className="emp-cancel-btn"
                                                            onClick={() => setShowAddModal(false)}>Cancel
                                                    </button>
                                                    <button className="emp-submit-btn" onClick={addExpense}>Add
                                                        Expense
                                                    </button>
                                                </div>
                                            </div>
                                        </div>)}

                                    {showEditModal && (<div className="emp-form-overlay" onClick={() => setShowEditModal(false)}>
                                        <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                                            <div className="emp-form-header">
                                                <h3 className="emp-form-title">Edit Expense</h3>
                                                <button className="emp-form-close" onClick={() => setShowEditModal(false)}>
                                                    <i className="bi bi-x-lg"></i>
                                                </button>
                                            </div>
                                            <div className="emp-form-body">
                                                <div className="emp-form-row">
                                                    <div className="emp-form-group">
                                                        <label>Expense name</label>
                                                        <input name="name" type="text" placeholder="Cement delivery"
                                                               value={editExpense.title}
                                                               onChange={(e) => setEditExpense({
                                                                   ...editExpense, title: e.target.value
                                                               })} required/>
                                                    </div>
                                                    <div className="emp-form-group">
                                                        <label>Category</label>
                                                        <select name="category"
                                                                value={editExpense.category}
                                                                onChange={(e) => setEditExpense({...editExpense, category: e.target.value})}
                                                                required>
                                                            <option value="">Select category</option>
                                                            <option value="Materials">Materials</option>
                                                            <option value="Labor">Labor</option>
                                                            <option value="EquipmentRental">Equipment Rental</option>
                                                            <option value="Subcontractors">Subcontractors</option>
                                                            <option value="PermitsAndLicenses">Permits and Licenses</option>
                                                            <option value="FuelAndTransport">Fuel and Transport</option>
                                                            <option value="Insurance">Insurance</option>
                                                            <option value="Utilities">Utilities</option>
                                                            <option value="LegalFees">LegalFees</option>
                                                            <option value="Miscellaneous">Miscellaneous</option>
                                                        </select>
                                                    </div>
                                                </div>
                                                <div className="emp-form-row">
                                                    <div className="emp-form-group">
                                                        <label>Project</label>
                                                        <select
                                                            name="projectId"
                                                            value={editExpense.projectId}
                                                            onChange={(e) => setEditExpense({...editExpense, projectId: e.target.value})}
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
                                                    <div className="emp-form-group">
                                                        <label>Amount</label>
                                                        <input name="amount" type="text" placeholder="e.g. 12000€"
                                                               value={editExpense.amount}
                                                               onChange={(e) => setEditExpense({
                                                                   ...editExpense, amount: e.target.value
                                                               })} required/>
                                                    </div>
                                                    <div className="emp-form-group">
                                                        <label>Due Date</label>
                                                        <input name="deadline" type="date"
                                                               value={editExpense.dueDate}
                                                               onChange={(e) => setEditExpense({...editExpense, dueDate: e.target.value})}
                                                               required/>
                                                    </div>
                                                    <div className="emp-form-group">
                                                        <label>File</label>
                                                        <input name="receiptPath"
                                                               onChange={(e) => setEditExpense({...editExpense, receiptPath: e.target.files[0]})}
                                                               type="file"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="emp-form-footer">
                                                <button className="emp-cancel-btn" onClick={() => setShowEditModal(false)}>Cancel
                                                </button>
                                                <button className="emp-submit-btn" onClick={editExpenseApi}>Update Expense</button>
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

export default Expenses;