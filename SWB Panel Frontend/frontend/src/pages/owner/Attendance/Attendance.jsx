import Sidebar from "../../../components/Sidebar/OwnerSidebar/Sidebar.jsx";
import {Outlet} from "react-router-dom";
import Navbar from "../../../components/Navbar/OwnerNavbar/Navbar.jsx";
import './Attendance.css';
import {useEffect, useState} from "react";

function TimeSelect24({value, onChange, minHour = 7, maxHour = 21}) {
    const [hour, minute] = value ? value.split(":") : ["", ""];

    const hours = Array.from(
        {length: maxHour - minHour + 1},
        (_, i) => String(minHour + i).padStart(2, "0")
    );

    return (
        <div style={{display: "flex", gap: "4px", alignItems: "center"}}>
            <select
                value={hour}
                onChange={(e) => onChange(`${e.target.value}:${minute || "00"}`)}
                required
            >
                <option value="">HH</option>
                {hours.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
            <span>:</span>
            <select
                value={minute}
                onChange={(e) => onChange(`${hour || "00"}:${e.target.value}`)}
                required
            >
                <option value="">MM</option>
                {["00", "15", "30", "45"].map(m => <option key={m} value={m}>{m}</option>)}
            </select>
        </div>
    );
}

function Attendance() {

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    function calculateHours(checkIn, checkOut) {
        if (!checkIn || !checkOut) return 0;
        const [inH, inM] = checkIn.split(":").map(Number);
        const [outH, outM] = checkOut.split(":").map(Number);
        const minutes = (outH * 60 + outM) - (inH * 60 + inM);
        return Math.max(0, minutes / 60);
    }

    function getLocalDateString() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    const today = getLocalDateString();

    const [attendances, setAttendances] = useState([]);

    const [employees, setEmployees] = useState([]);

    const [attendance, setAttendance] = useState({
        employeeId: "",
        employeeName: "",
        checkIn: "",
        checkOut: "",
        hours: 0,
        status: "",
        date: ""
    });

    const [editAttendance, setEditAttendance] = useState({
        id: "",
        employeeId: "",
        employeeName: "",
        checkIn: "",
        checkOut: "",
        hours: 0,
        status: "",
        date: ""
    });

    const openEditModal = (att) => {
        setEditAttendance({
            id: att.id,
            employeeId: att.employeeId,
            employeeName: att.employeeName,
            checkIn: att.checkIn,
            checkOut: att.checkOut,
            hours: att.hours,
            status: att.status,
            date: att.date
        });
        setShowEditModal(true);
    }

    const [totalHours, setTotalHours] = useState({
        totalHours: 0
    });

    const [attendancesInfo, setAttendancesInfo] = useState({
        present: 0,
        late: 0,
        absent: 0
    });

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;
    const totalPages = Math.ceil(attendances.length / pageSize);

    const showingFrom = attendances.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const showingTo = Math.min(currentPage * pageSize, attendances.length);

    const paginatedAttendances = attendances.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const fetchEmployees = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const res = await fetch(`http://localhost:8080/api/employee/allEmployees/${businessId}`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await res.json();
            setEmployees(data);

        } catch (error) {
            console.log(error);
        }
    }

    const fetchAttendanceData = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        const res = await fetch(`http://localhost:8080/api/attendances/getAttendanceByDate/${businessId}/${today}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });

        const attendancesData = await res.json();
        setAttendances(attendancesData);

        const presentAttendance = attendancesData.filter(a => a.status === "Present").length;
        const lateAttendance = attendancesData.filter(a => a.status === "Late").length;
        const absentAttendance = attendancesData.filter(a => a.status === "Absent").length;

        const totalHoursValue = attendancesData.reduce(
            (sum, a) => sum + calculateHours(a.checkIn, a.checkOut), 0
        );

        setTotalHours({totalHours: totalHoursValue});
        setAttendancesInfo({
            present: presentAttendance,
            late: lateAttendance,
            absent: absentAttendance
        });
    };

    const addAttendance = async () => {
        if (attendance.status === "Present") {
            if (!attendance.checkIn || !attendance.checkOut) {
                alert("Please select both check-in and check-out times.");
                return;
            }
            if (attendance.checkOut <= attendance.checkIn) {
                alert("Check-out time must be after check-in time.");
                return;
            }
        }

        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        const payload = {
            employeeId: attendance.employeeId,
            date: today,
            status: attendance.status,
            checkIn: attendance.status === "Present" ? attendance.checkIn : null,
            checkOut: attendance.status === "Present" ? attendance.checkOut : null,
            businessId
        };

        const res = await fetch(`http://localhost:8080/api/attendances/addAttendance/${businessId}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            const saved = await res.json();
            setAttendances(prev => [...prev, saved]);
            setShowAddModal(false);
            setAttendance({
                employeeId: "",
                employeeName: "",
                checkIn: "",
                checkOut: "",
                date: "",
                hours: 0,
                status: ""
            });
            fetchAttendanceData();
        } else {
            const err = await res.json().catch(() => null);
            alert(err?.message || "Failed to add attendance.");
        }
    };

    const editAttendanceApi = async () => {
        if (editAttendance.status === "Present") {
            if (!editAttendance.checkIn || !editAttendance.checkOut) {
                alert("Please select both check-in and check-out times.");
                return;
            }
            if (editAttendance.checkOut <= editAttendance.checkIn) {
                alert("Check-out time must be after check-in time.");
                return;
            }
        }

        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        const payload = {
            ...editAttendance,
            checkIn: editAttendance.status === "Present" ? editAttendance.checkIn : null,
            checkOut: editAttendance.status === "Present" ? editAttendance.checkOut : null,
            businessId
        };

        try {
            const res = await fetch(`http://localhost:8080/api/attendances/editAttendance/${editAttendance.id}/${businessId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setShowEditModal(false);
                fetchAttendanceData();
            } else {
                const err = await res.json().catch(() => null);
                alert(err?.message || "Failed to update attendance.");
            }
        } catch (error) {
            console.log(error);
        }
    };

    const deleteAttendanceApi = async (id) => {
        if (!window.confirm("Are you sure tou want to delete this attendance?")) return;

        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const deleteAttendance = await fetch(`http://localhost:8080/api/attendances/deleteAttendance/${id}/${businessId}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });

            if (deleteAttendance.ok) {
                setEmployees(prev => prev.filter(emp => emp.id !== id));

                setTotalHours(prev => ({
                    totalHours: prev.totalHours - 1
                }));

                setAttendancesInfo(prev => {
                    const deleted = attendances.find(att => att.id === id);
                    if (!deleted) return prev;

                    return {
                        present: prev.present - (deleted.status === "Present" ? 1 : 0),
                        late: prev.late - (deleted.status === "Late" ? 1 : 0),
                        absent: prev.absent - (deleted.status === "Absent" ? 1 : 0),
                    };
                });

            }

        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        fetchAttendanceData();
        fetchEmployees();
    }, []);

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}/>
            <div className="main">
                <Navbar/>
                <div className="page-content">
                    <div className="dashboardContent">

                        <div className="pageHeader">
                            <div>
                                <h4 className="text-white">Attendance</h4>
                            </div>
                            <button className="btn2" onClick={() => setShowAddModal(true)}>
                                <span className="spn2"><i className="bi bi-plus"></i>Add Attendance</span>
                            </button>
                        </div>

                        <div className="dashboardRow1">
                            <div className="dashboardInfo">
                                <p className="kpi-label">Total Hours Logged</p>
                                <h2 className="kpi-value">{totalHours.totalHours}</h2>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label">Present</p>
                                <h2 className="kpi-value" style={{color: "#1D9E75"}}>{attendancesInfo.present}</h2>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label">Late</p>
                                <h2 className="kpi-value"
                                    style={{color: "#FAC775"}}>{attendancesInfo.late}</h2>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label">Absent</p>
                                <h2 className="kpi-value"
                                    style={{color: "#E24B4A"}}>{attendancesInfo.absent}</h2>
                            </div>
                        </div>

                        <div className="employeeData">
                            <div className="emp-table-card">

                                <table className="emp-table">
                                    <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Check In</th>
                                        <th>Check Out</th>
                                        <th>Hours</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th style={{textAlign: "right"}}>Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {paginatedAttendances.map((att) => (
                                        <tr key={att.id}>
                                            <td>{att.employeeName}</td>
                                            <td>{att.checkIn}</td>
                                            <td>{att.checkOut}</td>
                                            <td>{calculateHours(att.checkIn, att.checkOut)}</td>
                                            <td>{att.date}</td>
                                            <td className="status">
                                                <div className="statusWrapper">
                                                    <span
                                                        className={`emp-badge ${att.status === "Present" ? "badge-green" : att.status === "Absent" ? "badge-red" : "badge-amber"}`}>
                                                    {att.status}
                                                </span>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="emp-actions">
                                                    <button className="emp-btn" onClick={() => openEditModal(att)}>
                                                        <i className="bi bi-pencil"></i>
                                                    </button>
                                                    <button className="emp-btn danger" onClick={() => deleteAttendanceApi(att.id)}>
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
                                            Showing {showingFrom}-{showingTo} of {attendances.length} attendances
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

                            </div>
                        </div>
                    </div>

                    {showAddModal && (<div className="emp-form-overlay" onClick={() => setShowAddModal(false)}>
                        <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                            <div className="emp-form-header">
                                <h3 className="emp-form-title">Add Attendance</h3>
                                <button className="emp-form-close" onClick={() => setShowAddModal(false)}>
                                    <i className="bi bi-x-lg"></i>
                                </button>
                            </div>
                            <div className="emp-form-body">
                                <div className="emp-form-row">
                                    <div className="emp-form-group">
                                        <label>Employee name</label>
                                        <select
                                            name="employeeId"
                                            value={attendance.employeeId}
                                            onChange={(e) => setAttendance({...attendance, employeeId: e.target.value})}
                                            required
                                        >
                                            <option value="">Select Employees</option>
                                            {employees.map((e) => {
                                                const alreadyMarked = attendances.some(a => String(a.employeeId) === String(e.id));
                                                return (
                                                    <option key={e.id} value={e.id} disabled={alreadyMarked}>
                                                        {e.firstName} {e.lastName}{alreadyMarked ? " (already marked today)" : ""}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                    </div>
                                    <div className="emp-form-group">
                                        <label>Select status</label>
                                        <select
                                            value={attendance.status}
                                            onChange={(e) => setAttendance({...attendance, status: e.target.value})}
                                        >
                                            <option value="">Select status</option>
                                            <option value="Present">Present</option>
                                            <option value="Absent">Absent</option>
                                        </select>
                                    </div>
                                </div>


                                {attendance.status === "Present" && (
                                    <>
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Check In</label>
                                                <TimeSelect24
                                                    value={attendance.checkIn}
                                                    onChange={(val) => setAttendance({...attendance, checkIn: val})}
                                                />
                                            </div>

                                            <div className="emp-form-group">
                                                <label>Check Out</label>
                                                <TimeSelect24
                                                    value={attendance.checkOut}
                                                    onChange={(val) => setAttendance({
                                                        ...attendance,
                                                        checkOut: val
                                                    })}
                                                />
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                            <div className="emp-form-footer">
                                <button className="emp-cancel-btn" onClick={() => setShowAddModal(false)}>Cancel
                                </button>
                                <button className="emp-submit-btn" onClick={addAttendance}>Add Attendance</button>
                            </div>
                        </div>
                    </div>)}

                    {showEditModal && (
                        <div className="emp-form-overlay" onClick={() => setShowEditModal(false)}>
                            <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                                <div className="emp-form-header">
                                    <h3 className="emp-form-title">Edit Attendance</h3>
                                    <button className="emp-form-close" onClick={() => setShowEditModal(false)}>
                                        <i className="bi bi-x-lg"></i>
                                    </button>
                                </div>
                                <div className="emp-form-body">
                                    <div className="emp-form-row">
                                        <div className="emp-form-group">
                                            <label>Employee name</label>
                                            <select
                                                value={editAttendance.employeeId}
                                                onChange={(e) => setEditAttendance({ ...editAttendance, employeeId: e.target.value })}
                                                required
                                            >
                                                <option value="">Select Employees</option>
                                                {employees.map((e) => {
                                                    const alreadyMarked = attendances.some(
                                                        a => String(a.employeeId) === String(e.id) && a.id !== editAttendance.id
                                                    );
                                                    return (
                                                        <option key={e.id} value={e.id} disabled={alreadyMarked}>
                                                            {e.firstName} {e.lastName}{alreadyMarked ? " (already marked today)" : ""}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </div>
                                        <div className="emp-form-group">
                                            <label>Select status</label>
                                            <select
                                                value={editAttendance.status}
                                                onChange={(e) => setEditAttendance({ ...editAttendance, status: e.target.value })}
                                            >
                                                <option value="">Select status</option>
                                                <option value="Present">Present</option>
                                                <option value="Absent">Absent</option>
                                            </select>
                                        </div>
                                    </div>

                                    {editAttendance.status === "Present" && (
                                        <div className="emp-form-row">
                                            <div className="emp-form-group">
                                                <label>Check In</label>
                                                <TimeSelect24
                                                    value={editAttendance.checkIn}
                                                    onChange={(val) => setEditAttendance({ ...editAttendance, checkIn: val })}
                                                />
                                            </div>
                                            <div className="emp-form-group">
                                                <label>Check Out</label>
                                                <TimeSelect24
                                                    value={editAttendance.checkOut}
                                                    onChange={(val) => setEditAttendance({ ...editAttendance, checkOut: val })}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="emp-form-footer">
                                    <button className="emp-cancel-btn" onClick={() => setShowEditModal(false)}>Cancel</button>
                                    <button className="emp-submit-btn" onClick={editAttendanceApi}>Save changes</button>
                                </div>
                            </div>
                        </div>
                    )}

                    <Outlet/>
                </div>
            </div>
        </div>
    );
}

export default Attendance;