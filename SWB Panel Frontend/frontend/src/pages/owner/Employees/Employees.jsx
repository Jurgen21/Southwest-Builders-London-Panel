import {useEffect, useState} from "react";
import Sidebar from "../../../components/Sidebar/OwnerSidebar/Sidebar.jsx";
import {Outlet} from "react-router-dom";
import Navbar from "../../../components/Navbar/OwnerNavbar/Navbar.jsx";
import './Employees.css';

function Employees() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    const [employee, setEmployee] = useState({
        firstName: "", lastName: "", createdAt: "", email: "", phone: "", role: "", status: "", password: ""
    });

    const [editEmployee, setEditEmployee] = useState({
        id: "", firstName: "", lastName: "", createdAt: "", email: "", phone: "", role: "", status: ""
    });

    const [totalEmployees, setTotalEmployees] = useState({
        totalEmployees: 0
    });

    const [employeeInfo, setEmployeeInfo] = useState({
        activeEmployees: 0, suspendedEmployees: 0, onLeaveEmployees: 0,
    });

    const [employees, setEmployees] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;
    const totalPages = Math.ceil(totalEmployees.totalEmployees / pageSize);

    const showingFrom = (currentPage - 1) * pageSize + 1;
    const showingTo = Math.min(currentPage * pageSize, totalEmployees.totalEmployees);

    const paginatedEmployees = employees.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const openEditModal = (emp) => {
        setEditEmployee({
            id: emp.id,
            firstName: emp.firstName,
            lastName: emp.lastName,
            createdAt: emp.createdAt,
            email: emp.email,
            phone: emp.phone,
            role: emp.role,
            status: emp.status
        });
        setShowEditModal(true);
    }

    const addEmployee = async () => {
        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const add = await fetch(`http://localhost:8080/api/employee/createEmployee/${businessId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(employee)
            });

            if (add.ok) {
                setEmployee({
                    firstName: "", lastName: "", createdAt: "", email: "", phone: "", role: "", status: "", password: ""
                });
                setShowAddModal(false);
                window.location.reload();
            } else {
                alert("Could not add the employee. The email may already be used, or the password is too weak.");
            }
        } catch (error) {
            console.log(error);
        }
    };

    const editEmployeeApi = async (employee) => {
        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const edit = await fetch(`http://localhost:8080/api/employee/editEmployee/${editEmployee.id}/${businessId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(editEmployee)
            });

            if (edit.ok) {
                const updated = await edit.json();

                setEmployees(prev =>
                    prev.map(emp => emp.id === updated.id ? updated : emp)
                );

                setShowEditModal(false);
            }

        } catch(error) {
            console.log(error);
        }
    }

    const deleteEmployee = async (id) => {
        if (!window.confirm("Are you sure you want to delete this employee?")) return;

        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const deleteEmp = await fetch(`http://localhost:8080/api/employee/deleteEmployee/${id}/${businessId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (deleteEmp.ok) {
                setEmployees(prev => prev.filter(emp => emp.id !== id));

                setTotalEmployees(prev => ({
                    totalEmployees: prev.totalEmployees - 1
                }));

                setEmployeeInfo(prev => {
                    const deleted = employees.find(emp => emp.id === id);
                    if (!deleted) return prev;

                    return {
                        activeEmployees: prev.activeEmployees - (deleted.status === "Active" ? 1 : 0),
                        suspendedEmployees: prev.suspendedEmployees - (deleted.status === "Suspended" ? 1 : 0),
                        onLeaveEmployees: prev.onLeaveEmployees - (deleted.status === "Holiday" ? 1 : 0),
                    };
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
                const [employeeRes] = await Promise.all([fetch(`http://localhost:8080/api/employee/allEmployees/${businessId}`, {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                })]);

                const employeeData = await employeeRes.json();
                setEmployees(employeeData);

                const activeEmployee = employeeData.filter(e => e.status === "Active");
                const suspendedEmployee = employeeData.filter(e => e.status === "Suspended");
                const onLeaveEmployee = employeeData.filter(e => e.status === "Holiday");

                setTotalEmployees({
                    totalEmployees: employeeData.length
                });

                setEmployeeInfo({
                    activeEmployees: activeEmployee.length,
                    suspendedEmployees: suspendedEmployee.length,
                    onLeaveEmployees: onLeaveEmployee.length,
                });

            } catch (error) {
                console.log(error);
            }
        }
        fetchData();
    }, []);

    return (<div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}/>
            <div className="main">
                <Navbar onMenuClick={() => setSidebarOpen(true)}/>
                <div className="page-content">
                    <div className="dashboardContent">

                        <div className="pageHeader">
                            <div>
                                <h4 className="text-white">Employees</h4>
                            </div>
                            <button className="btn2" onClick={() => setShowAddModal(true)}>
                                <span className="spn2"><i className="bi bi-plus"></i> Add Employee</span>
                            </button>
                        </div>

                        <div className="dashboardRow1">
                            <div className="dashboardInfo">
                                <p className="kpi-label">Total employees</p>
                                <h2 className="kpi-value">{totalEmployees.totalEmployees}</h2>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label">Active</p>
                                <h2 className="kpi-value" style={{color: "#1D9E75"}}>{employeeInfo.activeEmployees}</h2>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label">On Leave</p>
                                <h2 className="kpi-value"
                                    style={{color: "#FAC775"}}>{employeeInfo.onLeaveEmployees}</h2>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label">Suspended</p>
                                <h2 className="kpi-value"
                                    style={{color: "#E24B4A"}}>{employeeInfo.suspendedEmployees}</h2>
                            </div>
                        </div>

                        <div className="employeeData">
                            <div className="emp-table-card">

                                <table className="emp-table">
                                    <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Role</th>
                                        <th>Phone</th>
                                        <th>Status</th>
                                        <th>Joined</th>
                                        <th style={{textAlign: "right"}}>Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {paginatedEmployees.map((emp) => (<tr key={emp.id}>
                                            <td>
                                                <div className="emp-cell">
                                                    <div className="emp-avatar"
                                                         style={{background: "#2a2660", color: "#AFA9EC"}}>
                                                        {emp.firstName[0]}{emp.lastName[0]}
                                                    </div>
                                                    <div>
                                                        <p className="emp-name">{emp.firstName} {emp.lastName}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{emp.role}</td>
                                            <td>+355{emp.phone}</td>
                                            <td>
                                                <span className={`emp-badge ${emp.status === "Active" ? "badge-green" : emp.status === "Suspended" ? "badge-red" : "badge-amber"}`}>
                                                    {emp.status}
                                                </span>
                                            </td>
                                            <td>{emp.createdAt ? new Date(emp.createdAt).toLocaleDateString("en-US", {
                                                day: "2-digit", month: "short", year: "numeric"
                                            }) : "-"}</td>
                                            <td>
                                                <div className="emp-actions">
                                                    <button className="emp-btn" onClick={() => openEditModal(emp)}>
                                                        <i className="bi bi-pencil"></i>
                                                    </button>
                                                    <button className="emp-btn danger" onClick={() => deleteEmployee(emp.id)}>
                                                        <i className="bi bi-trash"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>))}
                                    </tbody>
                                </table>

                                <div className="emp-footer">
                                    <span className="emp-footer-info">Showing {showingFrom}-{showingTo} of {totalEmployees.totalEmployees} employees</span>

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

                    {showAddModal && (<div className="emp-form-overlay" onClick={() => setShowAddModal(false)}>
                            <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                                <div className="emp-form-header">
                                    <h3 className="emp-form-title">Add Employee</h3>
                                    <button className="emp-form-close" onClick={() => setShowAddModal(false)}>
                                        <i className="bi bi-x-lg"></i>
                                    </button>
                                </div>
                                <div className="emp-form-body">
                                    <div className="emp-form-row">
                                        <div className="emp-form-group">
                                            <label>First name</label>
                                            <input name="firstName" type="text" placeholder="e.g. Arben"
                                                   onChange={(e) => setEmployee({
                                                       ...employee, firstName: e.target.value
                                                   })} required/>
                                        </div>
                                        <div className="emp-form-group">
                                            <label>Last name</label>
                                            <input name="lastName" type="text" placeholder="e.g. Koci"
                                                   onChange={(e) => setEmployee({
                                                       ...employee, lastName: e.target.value
                                                   })} required/>
                                        </div>
                                    </div>
                                    <div className="emp-form-row">
                                        <div className="emp-form-group">
                                            <label>Email</label>
                                            <input name="email" type="email" placeholder="arben@company.com" required
                                                   onChange={(e) => setEmployee({...employee, email: e.target.value})}/>
                                        </div>
                                        <div className="emp-form-group">
                                            <label>Phone</label>
                                            <input name="phone" type="tel" placeholder="355691234567"
                                                   onChange={(e) => setEmployee({...employee, phone: e.target.value})}
                                                   required/>
                                        </div>
                                    </div>
                                    <div className="emp-form-row">
                                        <div className="emp-form-group">
                                            <label>Role</label>
                                            <select name="role"
                                                    onChange={(e) => setEmployee({...employee, role: e.target.value})}
                                                    required>
                                                <option value="">Select role</option>
                                                <option value="Builder">Builder</option>
                                                <option value="Architect">Architect</option>
                                                <option value="Engineer">Engineer</option>
                                                <option value="Plumber">Plumber</option>
                                                <option value="Electrician">Electrician</option>
                                            </select>
                                        </div>
                                        <div className="emp-form-group">
                                            <label>Status</label>
                                            <select name="status"
                                                    onChange={(e) => setEmployee({...employee, status: e.target.value})}
                                                    required>
                                                <option value="">Select status</option>
                                                <option value="Active">Active</option>
                                                <option value="Suspended">Suspended</option>
                                                <option value="Holiday">Holiday</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="emp-form">
                                        <div className="emp-form-group">
                                            <label>Password</label>
                                            <input name="password" type="password" placeholder="8+ characters, a letter and a number" required
                                                   value={employee.password}
                                                   onChange={(e) => setEmployee({...employee, password: e.target.value})}/>
                                        </div>
                                    </div>
                                </div>
                                <div className="emp-form-footer">
                                    <button className="emp-cancel-btn" onClick={() => setShowAddModal(false)}>Cancel
                                    </button>
                                    <button className="emp-submit-btn" onClick={addEmployee}>Add Employee</button>
                                </div>
                            </div>
                        </div>)}

                    {showEditModal && (<div className="emp-form-overlay" onClick={() => setShowEditModal(false)}>
                            <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                                <div className="emp-form-header">
                                    <h3 className="emp-form-title">Edit Employee</h3>
                                    <button className="emp-form-close" onClick={() => setShowEditModal(false)}>
                                        <i className="bi bi-x-lg"></i>
                                    </button>
                                </div>
                                <div className="emp-form-body">
                                    <div className="emp-form-row">
                                        <div className="emp-form-group">
                                            <label>First name</label>
                                            <input type="text" placeholder="e.g. Arben"
                                            value={editEmployee.firstName} onChange={(e) => setEditEmployee({...editEmployee, firstName: e.target.value})}
                                            />
                                        </div>
                                        <div className="emp-form-group">
                                            <label>Last name</label>
                                            <input type="text" placeholder="e.g. Koci"
                                                   value={editEmployee.lastName} onChange={(e) => setEditEmployee({...editEmployee, lastName: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="emp-form-row">
                                        <div className="emp-form-group">
                                            <label>Email</label>
                                            <input type="email" placeholder="arben@company.com" value={editEmployee.email} onChange={(e) => setEditEmployee({...editEmployee, email: e.target.value})}
                                            />
                                        </div>
                                        <div className="emp-form-group">
                                            <label>Phone</label>
                                            <input type="tel" placeholder="355691234567"
                                                   value={editEmployee.phone}
                                                   onChange={(e) => setEditEmployee({...editEmployee, phone: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="emp-form-row">
                                        <div className="emp-form-group">
                                            <label>Role</label>
                                            <select
                                                value={editEmployee.role}
                                                onChange={(e) => setEditEmployee({...editEmployee, role: e.target.value})}
                                            >
                                                <option value="">Select role</option>
                                                <option value="Builder">Builder</option>
                                                <option value="Architect">Architect</option>
                                                <option value="Engineer">Engineer</option>
                                                <option value="Plumber">Plumber</option>
                                                <option value="Electrician">Electrician</option>
                                            </select>
                                        </div>
                                        <div className="emp-form-group">
                                            <label>Status</label>
                                            <select
                                                value={editEmployee.status}
                                                onChange={(e) => setEditEmployee({...editEmployee, status: e.target.value})}
                                            >
                                                <option value="">Select status</option>
                                                <option value="Active">Active</option>
                                                <option value="Suspended">Suspended</option>
                                                <option value="Holiday">Holiday</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div className="emp-form-footer">
                                    <button className="emp-cancel-btn" onClick={() => setShowEditModal(false)}>Cancel
                                    </button>
                                    <button className="emp-submit-btn" onClick={editEmployeeApi}>Save changes</button>                                </div>
                            </div>
                        </div>)}

                    <Outlet/>
                </div>
            </div>
        </div>);
}

export default Employees;