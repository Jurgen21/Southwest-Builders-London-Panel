import "./Login.css";
import logo from "../../assets/images/pic2.jpg";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBuilding } from '@fortawesome/free-regular-svg-icons';
import { faUser } from '@fortawesome/free-regular-svg-icons';
import { useState } from "react";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [companyName, setCompanyName] = useState("");
    const [companyEmail, setCompanyEmail] = useState("");
    const [companyPhone, setCompanyPhone] = useState("");
    const [companyCountry, setCompanyCountry] = useState("");
    const [companyCity, setCompanyCity] = useState("");
    const [userEmail, setUserEmail] = useState("");
    const [userPassword, setUserPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch("http://localhost:8080/api/user/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const text = await response.text();
            const data = text ? JSON.parse(text) : {};

            if (!response.ok) {
                console.log(data.message);
                alert("Invalid username or password!");
                return;
            }

            const { token, role, businessId, employeeId } = data;

            localStorage.setItem("token", token);
            localStorage.setItem("role", role);

            if (role === "ADMIN") {
                localStorage.removeItem("businessId");
                localStorage.removeItem("employeeId");
                window.location.href = "/admin";
                return;
            }

            localStorage.setItem("businessId", businessId);

            if (employeeId !== null && employeeId !== undefined) {
                localStorage.setItem("employeeId", employeeId);
            } else {
                localStorage.removeItem("employeeId");
            }

            window.location.href = role === "EMPLOYEE" ? "/worker/dashboard" : "/dashboard";

        } catch (error) {
            console.log(error);
        }
    };

    const handleRegistration = async (e) => {
        e.preventDefault();

        if (userPassword !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        try {
            const businessResponse = await fetch("http://localhost:8080/api/business/createBusiness", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: companyName,
                    email: companyEmail,
                    phone: companyPhone,
                    country: companyCountry,
                    city: companyCity,
                    status: "Active"
                })
            });

            const bizText = await businessResponse.text();
            const bizData = bizText ? JSON.parse(bizText) : {};

            if (!businessResponse.ok) {
                console.log(bizData.message);
                return;
            }

            const userResponse = await fetch("http://localhost:8080/api/user/createUser", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: userEmail,
                    password: userPassword,
                    userRole: "OWNER",
                    businessId: bizData.id,
                    employeeId: null
                })
            });

            const userText = await userResponse.text();
            const userData = userText ? JSON.parse(userText) : {};

            if (!userResponse.ok) {
                console.log(userData.message);
                return;
            }

            console.log("Registration successful");
            window.location.href = "/";

        } catch (error) {
            console.log(error);
        }
    };

    return (
        <div className="authPage">
            <div className="authContainer">

                <div className="authLeft">
                    <img src={logo} alt="Login logo" />
                </div>

                <div className="authRight">
                    <div className="loginForm">

                        <div className="authTabs">
                            <ul className="nav" id="myTab" role="tablist">
                                <li className="nav-item" role="presentation">
                                    <button
                                        className="cta active"
                                        id="home-tab"
                                        data-bs-toggle="tab"
                                        data-bs-target="#home-tab-pane"
                                        type="button"
                                        role="tab"
                                        aria-controls="home-tab-pane"
                                        aria-selected="true"
                                    >
                                        <span className="hover-underline-animation"> Sign In </span>
                                    </button>
                                </li>
                                <li className="nav-item" role="presentation">
                                    <button
                                        className="cta"
                                        id="profile-tab"
                                        data-bs-toggle="tab"
                                        data-bs-target="#profile-tab-pane"
                                        type="button"
                                        role="tab"
                                        aria-controls="profile-tab-pane"
                                        aria-selected="false"
                                    >
                                        <span className="hover-underline-animation"> Register </span>
                                    </button>
                                </li>
                            </ul>
                        </div>

                        <div className="authContent">
                            <div className="tab-content" id="myTabContent">

                                <div className="tab-pane fade show active" id="home-tab-pane" role="tabpanel" aria-labelledby="home-tab" tabIndex="0">
                                    <h2>Welcome back.</h2>
                                    <p>Log in to your account.</p>
                                    <form onSubmit={handleLogin}>
                                        <div className="field">
                                            <label htmlFor="login-email">Email</label>
                                            <input
                                                type="email"
                                                id="login-email"
                                                name="email"
                                                placeholder="you@example.com"
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                            />
                                        </div>
                                        <div className="field">
                                            <label htmlFor="login-pass">Password</label>
                                            <input
                                                type="password"
                                                id="login-pass"
                                                name="pwd"
                                                placeholder="••••••••"
                                                autoComplete="current-password"
                                                required
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                            />
                                            <i className="fa-solid fa-lock field-icon"></i>
                                        </div>
                                        <button type="submit" className="submit-btn">
                                            <span className="top-key"></span>
                                            <span className="btn-text">Sign In</span>
                                            <span className="bottom-key-1"></span>
                                            <span className="bottom-key-2"></span>
                                        </button>
                                    </form>
                                </div>

                                <div className="tab-pane fade" id="profile-tab-pane" role="tabpanel" aria-labelledby="profile-tab" tabIndex="0">
                                    <form onSubmit={handleRegistration} className="registerField">

                                        <p className="info"><FontAwesomeIcon icon={faBuilding} className="me-2" />Company Info</p>

                                        <div className="row">
                                            <div className="col-12 field">
                                                <label htmlFor="login-company-name" className="form-label">Company Name</label>
                                                <input
                                                    type="text"
                                                    id="login-company-name"
                                                    name="companyName"
                                                    placeholder="Enter the name of your company"
                                                    required
                                                    value={companyName}
                                                    onChange={(e) => setCompanyName(e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 field">
                                                <label htmlFor="login-company-email" className="form-label">Company Email</label>
                                                <input
                                                    type="email"
                                                    id="login-company-email"
                                                    name="companyEmail"
                                                    placeholder="you@example.com"
                                                    required
                                                    value={companyEmail}
                                                    onChange={(e) => setCompanyEmail(e.target.value)}
                                                />
                                            </div>
                                            <div className="col-md-6 field">
                                                <label htmlFor="login-company-number" className="form-label">Phone Number</label>
                                                <input
                                                    type="tel"
                                                    id="login-company-number"
                                                    name="companyPhone"
                                                    placeholder="Enter the phone number"
                                                    required
                                                    value={companyPhone}
                                                    onChange={(e) => setCompanyPhone(e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 field">
                                                <label htmlFor="login-company-country" className="form-label">Country</label>
                                                <input
                                                    type="text"
                                                    id="login-company-country"
                                                    name="companyCountry"
                                                    placeholder="Enter country"
                                                    required
                                                    value={companyCountry}
                                                    onChange={(e) => setCompanyCountry(e.target.value)}
                                                />
                                            </div>
                                            <div className="col-md-6 field">
                                                <label htmlFor="login-company-city" className="form-label">City</label>
                                                <input
                                                    type="text"
                                                    id="login-company-city"
                                                    name="companyCity"
                                                    placeholder="Enter city"
                                                    required
                                                    value={companyCity}
                                                    onChange={(e) => setCompanyCity(e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <p className="info"><FontAwesomeIcon icon={faUser} className="me-2" />User Info</p>

                                        <div className="row">
                                            <div className="col-12 field">
                                                <label htmlFor="login-user-email" className="form-label">User Email</label>
                                                <input
                                                    type="email"
                                                    id="login-user-email"
                                                    name="userEmail"
                                                    placeholder="you@example.com"
                                                    required
                                                    value={userEmail}
                                                    onChange={(e) => setUserEmail(e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 field">
                                                <label htmlFor="login-user-password" className="form-label">Password</label>
                                                <input
                                                    type="password"
                                                    id="login-user-password"
                                                    name="userPassword"
                                                    placeholder="********"
                                                    required
                                                    value={userPassword}
                                                    onChange={(e) => setUserPassword(e.target.value)}
                                                />
                                            </div>
                                            <div className="col-md-6 field">
                                                <label htmlFor="login-user-confirm-password" className="form-label">Confirm Password</label>
                                                <input
                                                    type="password"
                                                    id="login-user-confirm-password"
                                                    name="confirmPassword"
                                                    placeholder="********"
                                                    required
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                />
                                            </div>
                                            <p>Password must be at least 8 characters and contain a letter and a number.</p>
                                        </div>

                                        <button type="submit" className="submit-btn">
                                            <span className="top-key"></span>
                                            <span className="btn-text">Register</span>
                                            <span className="bottom-key-1"></span>
                                            <span className="bottom-key-2"></span>
                                        </button>

                                    </form>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Login;