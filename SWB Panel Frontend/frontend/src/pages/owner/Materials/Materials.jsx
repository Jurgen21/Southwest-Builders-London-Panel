import Sidebar from "../../../components/Sidebar/OwnerSidebar/Sidebar.jsx";
import {Outlet} from "react-router-dom";
import Navbar from "../../../components/Navbar/OwnerNavbar/Navbar.jsx";
import {useEffect, useState} from "react";

function Materials() {

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    const [materials, setMaterials] = useState([]);

    const [material, setMaterial] = useState({
        name: "",
        supplier: "",
        quantity: 0,
        unitCost: 0
    });

    const [editMaterial, setEditMaterial] = useState({
        id: "",
        name: "",
        supplier: "",
        quantity: 0,
        unitCost: 0
    });

    const [totalMaterials, setTotalMaterials] = useState({
        totalMaterials: 0
    });

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;
    const totalPages = Math.ceil(totalMaterials.totalMaterials / pageSize);

    const showingFrom = (currentPage - 1) * pageSize + 1;
    const showingTo = Math.min(currentPage * pageSize, totalMaterials.totalMaterials);

    const paginatedMaterials = materials.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const openEditModal = (mat) => {
        setEditMaterial({
            id: mat.id,
            name: mat.name,
            supplier: mat.supplier,
            quantity: mat.quantity,
            unitCost: mat.unitCost
        });
        setShowEditModal(true);
    }

    const editMaterialApi = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const edit = await fetch(`http://localhost:8080/api/materials/editMaterials/${editMaterial.id}/${businessId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(editMaterial)
            });

            if (edit.ok) {
                const updated = await edit.json();

                setMaterials(prev =>
                    prev.map(mat => mat.id === updated.id ? updated : mat)
                );

                setShowEditModal(false);
            }

        } catch (error) {
            console.log(error);
        }
    }

    const addMaterial = async () => {
        const token = localStorage.getItem("token");
        const businessId = localStorage.getItem("businessId");

        try {
            const add = await fetch(`http://localhost:8080/api/materials/createMaterials/${businessId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(material)
            });

            if(add.ok) {
                setShowAddModal(false);
            }
        } catch (error) {
            console.log(error);
        }
    }

    const deleteMaterial = async (id) => {
        if(!window.confirm("Are you sure you want to delete this material?")) return;

        try {
            const token = localStorage.getItem("token");
            const businessId = localStorage.getItem("businessId");

            const deleteMat = await fetch(`http://localhost:8080/api/materials/deleteMaterials/${id}/${businessId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if(deleteMat.ok) {
                setMaterials(prev => prev.filter(mat => mat.id !== id));

                setTotalMaterials(prev => ({
                    totalMaterials: prev.totalMaterials - 1
                }));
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
                const response = await fetch(`http://localhost:8080/api/materials/getMaterials/${businessId}`, {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                const materialsData = await response.json();
                setMaterials(materialsData);

                setTotalMaterials({
                    totalMaterials: materialsData.length
                });

            } catch (error) {
                console.log(error);
            }
        }
        fetchData();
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
                                    <h4 className="text-white">Materials</h4>
                                </div>
                                <button className="btn2" onClick={() => setShowAddModal(true)}>
                                    <span className="spn2"><i className="bi bi-plus"></i>Add Material</span>
                                </button>
                            </div>

                            <div className="dashboardRow1">
                                <div className="dashboardInfo">
                                    <p className="kpi-label">Total Items</p>
                                    <h2 className="kpi-value">{totalMaterials.totalMaterials}</h2>
                                </div>
                            </div>

                            <div className="employeeData">
                                <div className="emp-table-card">

                                    <table className="emp-table">
                                        <thead>
                                        <tr>
                                            <th>Material</th>
                                            <th>Supplier</th>
                                            <th>Quantity</th>
                                            <th>Unit Cost</th>
                                            <th style={{textAlign: "right"}}>Actions</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {paginatedMaterials.map((mat) =>
                                            <tr key={mat.id}>
                                                <td>{mat.name}</td>
                                                <td>{mat.supplier}</td>
                                                <td>{mat.quantity}</td>
                                                <td>€{mat.unitCost}</td>
                                                <td>
                                                    <div className="emp-actions">
                                                        <button className="emp-btn" onClick={() => openEditModal(mat)}>
                                                            <i className="bi bi-pencil"></i>
                                                        </button>
                                                        <button className="emp-btn danger" onClick={() => deleteMaterial(mat.id)}>
                                                            <i className="bi bi-trash"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>)}
                                        </tbody>
                                    </table>

                                    <div className="emp-footer">
                                        <span className="emp-footer-info">Showing {showingFrom}-{showingTo} of {totalMaterials.totalMaterials} materials</span>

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
                                <h3 className="emp-form-title">Add Material</h3>
                                <button className="emp-form-close" onClick={() => setShowAddModal(false)}>
                                    <i className="bi bi-x-lg"></i>
                                </button>
                            </div>
                            <div className="emp-form-body">
                                <div className="emp-form-row">
                                    <div className="emp-form-group">
                                        <label>Material name</label>
                                        <input name="materialName" type="text" placeholder="e.g. Steel"
                                               onChange={(e) => setMaterial({
                                                   ...material, name: e.target.value
                                               })} required/>
                                    </div>
                                    <div className="emp-form-group">
                                        <label>Supplier</label>
                                        <input name="supplier" type="text" placeholder="e.g. MetalCo"
                                               onChange={(e) => setMaterial({
                                                   ...material, supplier: e.target.value
                                               })} required/>
                                    </div>
                                </div>
                                <div className="emp-form-row">
                                    <div className="emp-form-group">
                                        <label>Quantity</label>
                                        <input name="quantity" type="number" placeholder="e.g. 20" required
                                               onChange={(e) => setMaterial({
                                                   ...material, quantity: e.target.value})}/>
                                    </div>
                                    <div className="emp-form-group">
                                        <label>Unit Cost</label>
                                        <input name="unitPrice" type="number" placeholder="20$"
                                               onChange={(e) => setMaterial({
                                                   ...material, unitCost: e.target.value})}
                                               required/>
                                    </div>
                                </div>
                            </div>
                            <div className="emp-form-footer">
                                <button className="emp-cancel-btn" onClick={() => setShowAddModal(false)}>Cancel
                                </button>
                                <button className="emp-submit-btn" onClick={addMaterial}>Add Material</button>
                            </div>
                        </div>
                    </div>)}

                    {showEditModal && (<div className="emp-form-overlay" onClick={() => setShowEditModal(false)}>
                        <div className="emp-form-card" onClick={(e) => e.stopPropagation()}>
                            <div className="emp-form-header">
                                <h3 className="emp-form-title">Edit Material</h3>
                                <button className="emp-form-close" onClick={() => setShowEditModal(false)}>
                                    <i className="bi bi-x-lg"></i>
                                </button>
                            </div>
                            <div className="emp-form-body">
                                <div className="emp-form-row">
                                    <div className="emp-form-group">
                                        <label>Material name</label>
                                        <input type="text" placeholder="e.g. Steel"
                                               value={editMaterial.name} onChange={(e) => setEditMaterial({
                                            ...editMaterial, name: e.target.value})}
                                        />
                                    </div>
                                    <div className="emp-form-group">
                                        <label>Supplier</label>
                                        <input type="text" placeholder="e.g. MetalCo"
                                               value={editMaterial.supplier} onChange={(e) => setEditMaterial({
                                                ...editMaterial, supplier: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div className="emp-form-row">
                                    <div className="emp-form-group">
                                        <label>Quantity</label>
                                        <input type="number" placeholder="20" value={editMaterial.quantity} onChange={(e) => setEditMaterial({
                                            ...editMaterial, quantity: e.target.value})}
                                        />
                                    </div>
                                    <div className="emp-form-group">
                                        <label>Unit Cost</label>
                                        <input type="number" placeholder="$15"
                                               value={editMaterial.unitCost}
                                               onChange={(e) => setEditMaterial({
                                                   ...editMaterial, unitCost: e.target.value})}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="emp-form-footer">
                                <button className="emp-cancel-btn" onClick={() => setShowEditModal(false)}>Cancel
                                </button>
                                <button className="emp-submit-btn" onClick={editMaterialApi}>Save changes</button>                                </div>
                        </div>
                    </div>)}

                </div>
            </div>
        </div>
    );
}
export default Materials;