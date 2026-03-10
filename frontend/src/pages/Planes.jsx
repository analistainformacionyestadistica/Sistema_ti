import {useEffect,useState} from "react"
import API from "../services/api"

function Planes(){

const user = JSON.parse(localStorage.getItem("user")) || {}

const [planes,setPlanes] = useState([])
const [nombre,setNombre] = useState("")
const [archivo,setArchivo] = useState(null)
const [mostrarFormulario,setMostrarFormulario] = useState(false)
const [editando,setEditando] = useState(null)

useEffect(()=>{

// eslint-disable-next-line react-hooks/immutability
cargarPlanes()

},[])

const cargarPlanes = async ()=>{

const res = await API.get("planes.php")

setPlanes(res.data)

}

const subir = async ()=>{

if(!nombre){
alert("Por favor ingresa el nombre del plan")
return
}

if(!editando && !archivo){
alert("Por favor selecciona un archivo PDF")
return
}

const formData = new FormData()

formData.append("nombre_plan",nombre)
if(archivo){
formData.append("archivo_pdf",archivo)
}

if(editando){
formData.append("id",editando)
await API.put("planes.php",formData)
setEditando(null)
}else{
await API.post("planes.php",formData)
}

setNombre("")
setArchivo(null)
setMostrarFormulario(false)

cargarPlanes()

}

const eliminar = async(id)=>{

if(confirm("Eliminar plan?")){

await API.delete("planes.php?id="+id)

cargarPlanes()

}

}

return(

<div>

<h2 style={{color: "#1e40af", marginBottom: "20px", fontSize: "24px", fontWeight: "600"}}>Planes de Trabajo</h2>

{user?.rol === "admin" && (

<div style={{marginBottom:"20px"}}>

<button 
    onClick={()=>{
        setMostrarFormulario(!mostrarFormulario)
        if(editando) setEditando(null)
        setNombre("")
        setArchivo(null)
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
    {mostrarFormulario ? "▼ Ocultar" : "► Agregar Plan"}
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
    <label className="modern-label">Nombre del Plan:</label>
    <input
        placeholder="Nombre del plan"
        value={nombre}
        onChange={(e)=>setNombre(e.target.value)}
        className="modern-input"
    />
</div>

<div className="form-group">
    <label className="modern-label">Archivo PDF:</label>
    <input
        type="file"
        id="archivo-input"
        onChange={(e)=>setArchivo(e.target.files[0])}
        accept=".pdf"
        style={{display: "none"}}
    />
    <label 
        htmlFor="archivo-input"
        style={{
            display: "inline-block",
            padding: "10px 15px",
            backgroundColor: "#3b82f6",
            color: "white",
            borderRadius: "5px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
            transition: "background-color 0.3s"
        }}
        onMouseEnter={(e) => e.target.style.backgroundColor = "#2563eb"}
        onMouseLeave={(e) => e.target.style.backgroundColor = "#3b82f6"}
    >
        {archivo ? archivo.name : "Seleccionar PDF"}
    </label>
</div>

<div style={{display: "flex", gap: "10px"}}>
<button onClick={subir} className="success-btn">{editando ? "Actualizar Plan" : "Subir Plan"}</button>
{editando && (
<button 
    onClick={()=>{
        setEditando(null)
        setNombre("")
        setArchivo(null)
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

</div>

)}

<table className="modern-table">

<thead>

<tr>

<th>Plan</th>
<th>Archivo</th>

{user?.rol === "admin" && <th>Acciones</th>}

</tr>

</thead>

<tbody>

{planes.map((plan)=>(

<tr key={plan.id}>

<td>{plan.nombre_plan}</td>

<td>

<a
href={`http://localhost/sistema-ti/backend/uploads/${plan.archivo_pdf}`}
target="_blank"
>

Ver PDF

</a>

</td>

{user?.rol === "admin" && (

<td style={{display: "flex", gap: "8px"}}>

<button 
    onClick={()=>{
        setNombre(plan.nombre_plan)
        setEditando(plan.id)
        setArchivo(null)
        setMostrarFormulario(true)
    }}
    style={{
        padding: "6px 12px",
        backgroundColor: "#3b82f6",
        color: "white",
        borderRadius: "4px",
        border: "none",
        cursor: "pointer",
        fontSize: "12px",
        fontWeight: "600",
        transition: "background-color 0.3s"
    }}
    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#2563eb"}
    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#3b82f6"}
>
    Editar
</button>

<button onClick={()=>eliminar(plan.id)} className="danger-btn">
    Eliminar
</button>

</td>

)}

</tr>

))}

</tbody>

</table>

</div>

)

}

export default Planes