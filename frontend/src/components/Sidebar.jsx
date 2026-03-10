import { Link } from "react-router-dom";
import "../css/Sidebar.css"

function Sidebar(){

const user = JSON.parse(localStorage.getItem("user")) || {}

const logout = ()=>{

localStorage.removeItem("user")
window.location.href="/"

}

return(

<div className="sidebar">

<h4 className="logo">Sistema TI</h4>

<nav>

<Link className="menu-item" to="/dashboard">
Dashboard
</Link>

<Link className="menu-item" to="/inventario">
Inventario
</Link>

<Link className="menu-item" to="/planes">
Planes de trabajo
</Link>

{user.rol === "admin" && (

<Link className="menu-item" to="/usuarios">
Usuarios
</Link>

)}

<Link className="menu-item" to="/mantenimiento">
Mantenimiento
</Link>

</nav><nav><button className="logout-btn danger-btn" onClick={logout}>
Cerrar sesión
</button>

</nav>

</div>

)

}

export default Sidebar;
