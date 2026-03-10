import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Layout from "./components/Layout";
import Inventario from "./pages/Inventario";
import Planes from "./pages/Planes";
import Usuarios from "./pages/Usuarios"
import Sidebar from "./components/Sidebar";
import Mantenimiento from "./pages/Mantenimiento";

function App() {
    const user = localStorage.getItem("user");

    return (
        <BrowserRouter>
            <div style={{ display: "flex" }}>
                {user && <Sidebar />}
                <div style={{
                    marginLeft: user ? "240px" : "0",
                    padding: user ? "30px" : "0",
                    width: "100%",
                    background: user ? "#f5f6f8" : "#ffffff",
                    minHeight: "100vh"
                }}>
                    <Routes>
                        <Route path="/" element={<Login />} />

                        <Route
                            path="/dashboard"
                            element={
                                user ? (
                                    <Layout>
                                        <Dashboard />
                                    </Layout>
                                ) : (
                                    <Login />
                                )
                            }
                        />

                        <Route
                            path="/inventario"
                            element={
                                user ? (
                                    <Layout>
                                        <Inventario />
                                    </Layout>
                                ) : (
                                    <Login />
                                )
                            }
                        />

                        <Route
                            path="/planes"
                            element={
                                user ? (
                                    <Layout>
                                        <Planes />
                                    </Layout>
                                ) : (
                                    <Login />
                                )
                            }
                        />

                        <Route
                            path="/usuarios"
                            element={
                                user ? (
                                    <Layout>
                                        <Usuarios />
                                    </Layout>
                                ) : (
                                    <Login />
                                )
                            }
                        />

                        <Route
                            path="/mantenimiento"
                            element={
                                user ? (
                                    <Layout>
                                        <Mantenimiento />
                                    </Layout>
                                ) : (
                                    <Login />
                                )
                            }
                        />
                    </Routes>

                </div>
            </div>
        </BrowserRouter>
    );
}

export default App;

