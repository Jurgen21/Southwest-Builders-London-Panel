import {useEffect, useState} from "react";
import Sidebar from "../../../components/Sidebar/OwnerSidebar/Sidebar.jsx";
import {Outlet} from "react-router-dom";
import Navbar from "../../../components/Navbar/OwnerNavbar/Navbar.jsx";
import './Dashboard.css';

function Dashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [ stats, setStats] = useState({
        totalProjects: 0,
        totalTasks: 0,
        totalInvoices: 0,
        totalEmployees: 0
    });

    const [ details, setDetails ] = useState({
        projectDetails: 0,
        tasksDetails: 0,
        invoiceDetails: 0,
        employeeDetails: 0,
        finishedDetails: 0,
        planningProjects: 0,
        cancelledProjects: 0
    });

    const [ financialDetails, setFinancialDetails ] = useState({
        revenue: 0,
        expenses: 0,
        materialPurchases: 0,
        net: 0
    });

    const [ attendanceDetails, setAttendanceDetails ] = useState({
        totalAttendance: 0,
        present: 0,
        absent: 0
    });

    const [ messageDetails, setMessageDetails ] = useState([]);

    const [ employee, setEmployee] = useState([]);
    const [ tasks, setTasks] = useState([]);

    const total = stats.totalProjects || 1;
    const barWidth = (count) => `${Math.round((count / total) * 100)}%`;

    const attendanceWidth = (c) => {
        const t = attendanceDetails.totalAttendance || 1;
        return `${Math.round((c / t) * 100)}%`;
    };

    const getEmployeeName = (employeeId) => {
        const emp = employee.find(e => e.id === employeeId);
        return emp ? emp.name : "Unknown";
    };

    useEffect(() => {
        const fetchStats = async () => {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            try {
                const [projectsRes, tasksRes, invoicesRes, employeesRes, materialPurchasesRes, expensesRes, attendanceRes, messagesRes] = await Promise.all([
                    fetch(`http://localhost:8080/api/projects/getProjects/${businessId}`,
                        {
                            headers: {Authorization: `Bearer ${token}`}
                        }),
                    fetch(`http://localhost:8080/api/tasks/getTasks/${businessId}`,
                        {
                            headers: {Authorization: `Bearer ${token}`}
                        }),
                    fetch(`http://localhost:8080/api/invoices/getInvoices/${businessId}`,
                        {
                            headers: {Authorization: `Bearer ${token}`}
                        }),
                    fetch(`http://localhost:8080/api/employee/allEmployees/${businessId}`,
                        {
                            headers: {Authorization: `Bearer ${token}`}
                        }),
                    fetch(`http://localhost:8080/api/materialPurchase/getMaterialPurchases/${businessId}`,
                        {
                            headers: {Authorization: `Bearer ${token}`}
                        }),
                    fetch(`http://localhost:8080/api/expenses/getExpenses/${businessId}`,
                        {
                            headers: {Authorization: `Bearer ${token}`}
                        }),
                    fetch(`http://localhost:8080/api/attendances/getAttendance/${businessId}`,
                        {
                            headers: {Authorization: `Bearer ${token}`}
                        }),
                    fetch(`http://localhost:8080/api/messages/getMessages/${businessId}`,
                        {
                            headers: {Authorization: `Bearer ${token}`}
                        })
                ]);

                const projectsData = await projectsRes.json();
                const tasksData = await tasksRes.json();
                const invoicesData = await invoicesRes.json();
                const employeesData = await employeesRes.json();
                const materialPurchasesData = await materialPurchasesRes.json();
                const expensesData = await expensesRes.json();
                const attendanceData = await attendanceRes.json();
                const messagesData = await messagesRes.json();

                const activeProjects = projectsData.filter(p => p.status === "Active");
                const finishedProjects = projectsData.filter(p => p.status === "Completed");
                const planningProjects = projectsData.filter(p => p.status === "Pending");

                setMessageDetails(messagesData);

                setTasks(tasksData);
                const pendingTasks = tasksData.filter(p => p.status === "Pending");

                const unpaidInvoices = invoicesData.filter(p => p.status === "Unpaid");

                const revenue = invoicesData
                    .filter(p => p.status === "Paid")
                    .reduce((sum, i) => sum + Number(i.amount), 0);
                const expensesTotal = expensesData.reduce((sum, i) => sum + Number(i.amount), 0);
                const materialsTotal = materialPurchasesData.reduce((sum, i) => sum + Number(i.amount), 0);
                const net = revenue - expensesTotal - materialsTotal;

                const totalInvoiceAmount = invoicesData.reduce(
                    (sum, invoice) => sum + Number(invoice.amount),
                    0
                );

                setFinancialDetails({
                    revenue,
                    expenses: expensesTotal,
                    materialPurchases: materialsTotal,
                    net
                });

                setEmployee(employeesData);
                const presentEmployees = employeesData.filter(p => p.status === "Active");

                setStats({
                    totalProjects: projectsData.length,
                    totalTasks: tasksData.length,
                    totalInvoices: totalInvoiceAmount,
                    totalEmployees: employeesData.length
                });

                setDetails({
                    projectDetails: activeProjects.length,
                    tasksDetails: pendingTasks.length,
                    invoiceDetails: unpaidInvoices.length,
                    employeeDetails: presentEmployees.length,
                    finishedDetails: finishedProjects.length,
                    planningProjects: planningProjects.length,
                });

                const attendancePresent = attendanceData.filter(p => p.status === "Present");
                const attendanceAbsent = attendanceData.filter(p => p.status === "Absent");
                const attendanceTotal = attendancePresent.length + attendanceAbsent.length;

                setAttendanceDetails({
                    totalAttendance: attendanceTotal,
                    present: attendancePresent.length,
                    absent: attendanceAbsent.length
                });

            } catch(error) {
                console.log(error);
            }
        }
        fetchStats();
    }, [])

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
            <div className="main">
                <Navbar onMenuClick={() => setSidebarOpen(true)} />
                <div className="page-content">

                    <div className="dashboardContent">

                        <div className="dashboardRow1">
                            <div className="dashboardInfo">
                                <p className="kpi-label"><i className="bi bi-folder" style={{color: "#7F77DD"}}></i> Projects</p>
                                <h2 className="kpi-value">{stats.totalProjects}</h2>
                                <p className="kpi-sub">{details.projectDetails} active</p>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label"><i className="bi bi-check2-square" style={{color: "#1D9E75"}}></i> Tasks</p>
                                <h2 className="kpi-value">{stats.totalTasks}</h2>
                                <p className="kpi-sub">{details.tasksDetails} pending</p>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label"><i className="bi bi-receipt" style={{color: "#378ADD"}}></i> Invoices</p>
                                <h2 className="kpi-value">${stats.totalInvoices.toLocaleString()}</h2>
                                <p className="kpi-sub">{details.invoiceDetails} unpaid</p>
                            </div>
                            <div className="dashboardInfo">
                                <p className="kpi-label"><i className="bi bi-people" style={{color: "#D85A30"}}></i> Employees</p>
                                <h2 className="kpi-value">{stats.totalEmployees}</h2>
                                <p className="kpi-sub">{details.employeeDetails} present today</p>
                            </div>
                        </div>

                        <div className="dashboardRow2">
                            <div className="dashboardCol1">
                                <p className="cardTitle"><i className="bi bi-bar-chart" style={{color: "#888780"}}></i> Project status</p>
                                <div className="bar-row">
                                    <div className="barInfo">
                                        <span className="bar-label"><i className="bi bi-circle-fill" style={{color: "#1D9E75"}}></i> Finished</span>
                                        <div className="bar-track"><div className="bar-fill" style={{width: barWidth(details.finishedDetails), background: "#1D9E75"}}></div></div>
                                        <span className="bar-val">{details.finishedDetails}</span>
                                    </div>
                                </div>
                                <div className="bar-row">
                                    <div className="barInfo">
                                        <span className="bar-label"><i className="bi bi-circle-fill" style={{color: "#7F77DD"}}></i> In progress</span>
                                        <div className="bar-track"><div className="bar-fill" style={{width: barWidth(details.projectDetails), background: "#7F77DD"}}></div></div>
                                        <span className="bar-val">{details.projectDetails}</span>
                                    </div>
                                </div>
                                <div className="bar-row">
                                    <div className="barInfo">
                                        <span className="bar-label"><i className="bi bi-circle-fill" style={{color: "#FAC775"}}></i> Planning</span>
                                        <div className="bar-track"><div className="bar-fill" style={{width: barWidth(details.planningProjects), background: "#FAC775"}}></div></div>
                                        <span className="bar-val">{details.planningProjects}</span>
                                    </div>
                                </div>
                                <div className="bar-row">
                                    <div className="barInfo">
                                        <span className="bar-label"><i className="bi bi-circle-fill" style={{color: "#E24B4A"}}></i> Cancelled</span>
                                        <div className="bar-track"><div className="bar-fill" style={{width: barWidth(details.cancelledProjects), background: "#E24B4A"}}></div></div>
                                        <span className="bar-val">{details.cancelledProjects}</span>
                                    </div>
                                </div>

                                <p className="cardTitle" style={{marginTop: "16px"}}><i className="bi bi-list-task" style={{color: "#888780"}}></i> Recent tasks</p>
                                <div className="tasks-container">
                                    {tasks.length === 0 ? (
                                        <p className="task-empty text-white">No tasks available</p>
                                    ) : (
                                        tasks.slice(0, 4).map(task => (
                                            <div className="task-row" key={task.id}>
                                                <div>
                                                    <p className="task-name">{task.title}</p>
                                                    <p className="task-meta">
                                                        {getEmployeeName(task.employeeId)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            <div className="dashboardCol2">
                                <div className="dashboardInfo">
                                    <p className="cardTitle"><i className="bi bi-coin" style={{color: "#888780"}}></i> Financials this month</p>
                                    <div className="finance-row">
                                        <span><i className="bi bi-graph-up-arrow" style={{color: "#1D9E75"}}></i> Revenue</span>
                                        <span className="finance-green">${financialDetails.revenue.toLocaleString()}</span>
                                    </div>
                                    <div className="finance-row">
                                        <span><i className="bi bi-graph-down-arrow" style={{color: "#E24B4A"}}></i> Expenses</span>
                                        <span className="finance-red">${financialDetails.expenses.toLocaleString()}</span>
                                    </div>
                                    <div className="finance-row">
                                        <span><i className="bi bi-box-seam" style={{color: "#FAC775"}}></i> Materials</span>
                                        <span className="finance-amber">${financialDetails.materialPurchases.toLocaleString()}</span>
                                    </div>
                                    <div className="finance-row finance-net">
                                        <span><i className="bi bi-calculator" style={{color: "#7F77DD"}}></i> Net</span>
                                        <span className="finance-green">${financialDetails.net.toLocaleString()}</span>
                                    </div>
                                </div>

                                <div className="dashboardInfo">
                                    <p className="cardTitle"><i className="bi bi-calendar-check" style={{color: "#888780"}}></i> Attendance today</p>
                                    <div className="att-row">
                                        <div className="att-label-row">
                                            <span><i className="bi bi-person-check" style={{color: "#1D9E75"}}></i> Present</span>
                                            <span>{attendanceDetails.present}</span>
                                        </div>
                                        <div className="bar-track"><div className="bar-fill" style={{width: attendanceWidth(attendanceDetails.present), background: "#1D9E75"}}></div></div>
                                    </div>
                                    <div className="att-row">
                                        <div className="att-label-row">
                                            <span><i className="bi bi-person-x" style={{color: "#E24B4A"}}></i> Absent</span>
                                            <span>{attendanceDetails.absent}</span>
                                        </div>
                                        <div className="bar-track"><div className="bar-fill" style={{width: attendanceWidth(attendanceDetails.absent), background: "#E24B4A"}}></div></div>
                                    </div>
                                </div>

                                <div className="dashboardInfo">
                                    <p className="cardTitle"><i className="bi bi-chat-dots" style={{color: "#888780"}}></i> Recent messages</p>
                                    {messageDetails.length === 0 ? (
                                        <p>No messages</p>
                                    ) : (
                                        messageDetails.slice(0, 3).map(message => (
                                            <div className="task-row" key={message.id}>
                                                <div>
                                                    <p className="task-name">{getEmployeeName(message.senderId)}</p>
                                                    <p className="task-meta">{message.content}</p>
                                                </div>
                                                <span className="msg-time">
                                                    <i className="bi bi-clock-history" style={{color: "#888780"}}></i> {message.sentAt}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>

                    </div>

                    <Outlet />
                </div>
            </div>
        </div>
    );
}

export default Dashboard;