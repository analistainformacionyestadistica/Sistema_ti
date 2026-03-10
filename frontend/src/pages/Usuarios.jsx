import {useEffect,useState} from "react"
import API from "../services/api"

function Usuarios(){

const user = JSON.parse(localStorage.getItem("user")) || {}

const [usuarios,setUsuarios] = useState([])

const [form,setForm] = useState({
nombre:"",
email:"",
password:"",
rol:"usuario"
})

const [editando,setEditando] = useState(false)
const [mostrarFormulario,setMostrarFormulario] = useState(false)

useEffect(()=>{

// eslint-disable-next-line react-hooks/immutability
cargarUsuarios()

},[])

const cargarUsuarios = async()=>{

const res = await API.get("usuarios.php")

setUsuarios(res.data)

}

const handleChange = (e)=>{

setForm({
...form,
[e.target.name]:e.target.value
})

}

const guardar = async()=>{

if(editando){

await API.put("usuarios.php",form)

}else{

await API.post("usuarios.php",form)

}

setForm({
nombre:"",
email:"",
password:"",
rol:"usuario"
})

setEditando(false)
setMostrarFormulario(false)

cargarUsuarios()

}

const editar = (u)=>{

setForm(u)

setEditando(true)
setMostrarFormulario(true)

}

const eliminar = async(id)=>{

if(confirm("Eliminar usuario?")){

await API.delete("usuarios.php?id="+id)

cargarUsuarios()

}

}

if(user.rol !== "admin"){

return <h3>No tienes permiso para ver esta sección</h3>

}

return(

<div>

<h2 style={{color: "#1e40af", marginBottom: "20px", fontSize: "24px", fontWeight: "600"}}>Gestión de Usuarios</h2>

<button 
    onClick={()=>{
        setMostrarFormulario(!mostrarFormulario)
        if(editando) setEditando(false)
        setForm({
            nombre:"",
            email:"",
            password:"",
            rol:"usuario"
        })
    }}
    style={{
        padding: "10px 15px",
        backgroundColor: "#10b981",
        color: "white",
        borderRadius: "5px",
        border: "none",
        cursor: "pointer",
        fontSize: "14px",
        fontWeight: "600",
        marginBottom: "15px",
        transition: "background-color 0.3s"
    }}
    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#059669"}
    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#10b981"}
>
    {mostrarFormulario ? "▼ Ocultar" : "► Agregar Usuario"}
</button>

{mostrarFormulario && (
<div style={{
    backgroundColor: "#f3f4f6",
    padding: "20px",
    borderRadius: "8px",
    marginBottom: "20px",
    border: "1px solid #e5e7eb"
}}>

<div className="form-group">
    <label className="modern-label">Nombre:</label>
    <input
        name="nombre"
        placeholder="Nombre"
        value={form.nombre}
        onChange={handleChange}
        className="modern-input"
    />
</div>

<div className="form-group">
    <label className="modern-label">Email:</label>
    <input
        name="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
        className="modern-input"
    />
</div>

{!editando && (
<div className="form-group">
    <label className="modern-label">Contraseña:</label>
    <input
        name="password"
        type="password"
        placeholder="Password"
        value={form.password}
        className="modern-input"
        onChange={handleChange}
    />
</div>
)}

<div className="form-group">
    <label className="modern-label">Rol:</label>
    <select
        name="rol"
        value={form.rol}
        className="modern-select"
        onChange={handleChange}
    >
        <option value="usuario">Usuario</option>
        <option value="admin">Administrador</option>
    </select>
</div>

<div style={{display: "flex", gap: "10px"}}>
<button onClick={guardar} className="success-btn">
    {editando ? "Actualizar usuario" : "Crear usuario"}
</button>
{editando && (
<button 
    onClick={()=>{
        setEditando(false)
        setForm({
            nombre:"",
            email:"",
            password:"",
            rol:"usuario"
        })
    }}
    style={{
        padding: "10px 15px",
        backgroundColor: "#6b7280",
        color: "white",
        borderRadius: "5px",
        border: "none",
        cursor: "pointer",
        fontSize: "14px",
        fontWeight: "600",
        transition: "background-color 0.3s"
    }}
    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#4b5563"}
    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#6b7280"}
>
    Cancelar
</button>
)}
</div>

</div>
)}

<table className="modern-table">

<thead>

<tr>

<th>Nombre</th>
<th>Email</th>
<th>Rol</th>
<th>Fecha</th>
<th>Acciones</th>

</tr>

</thead>

<tbody>

{usuarios.map((u)=>(

<tr key={u.id}>

<td>{u.nombre}</td>
<td>{u.email}</td>
<td>{u.rol}</td>
<td>{u.fecha_creacion}</td>

<td style={{display: "flex", gap: "8px"}}>

<button onClick={()=>editar(u)} className="secondary-btn">
Editar
</button>

<button onClick={()=>eliminar(u.id)} className="danger-btn">
Eliminar
</button>

</td>

</tr>

))}

</tbody>

</table>

</div>

)

}

export default Usuarios