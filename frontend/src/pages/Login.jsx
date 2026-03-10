import { useState } from "react";
import API from "../services/api";
import "../css/Login.css";

function Login() {

    const [email,setEmail] = useState("");
    const [password,setPassword] = useState("");
    const [loading,setLoading] = useState(false);

    const login = async () => {

        if(!email || !password){
            alert("Ingrese email y contraseña");
            return;
        }

        setLoading(true);

        try {

            const res = await API.post("login.php",{
                email,
                password
            });

            if(res.data.status === "success"){

                localStorage.setItem("user",JSON.stringify(res.data.user));
                window.location.href="/dashboard";

            }else{

                alert(res.data.message);

            }

        // eslint-disable-next-line no-unused-vars
        } catch (error) {

            alert("Error de conexión");

        } finally {

            setLoading(false);

        }

    }

    const handleKeyPress = (e)=>{
        if(e.key === "Enter"){
            login();
        }
    }

    return(
        <div className="login-container">

            <div className="login-card">

                <h1>Sistema TI</h1>
                <p>Gestión de Inventario y Planes de Trabajo</p>

                <input
                    type="email"
                    placeholder="Correo electrónico"
                    value={email}
                    onChange={(e)=>setEmail(e.target.value)}
                    onKeyDown={handleKeyPress}
                />

                <input
                    type="password"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e)=>setPassword(e.target.value)}
                    onKeyDown={handleKeyPress}
                />

                <button onClick={login} disabled={loading}>
                    {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
                </button>

                <span>© Sistema Gestión TI</span>

            </div>

        </div>
    )

}

export default Login;