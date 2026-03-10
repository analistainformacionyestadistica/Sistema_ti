import {useEffect,useState} from "react"
import API from "../services/api"

function Mantenimiento(){

const user = JSON.parse(localStorage.getItem("user")) || {}

const [data,setData] = useState([])
const [equipos,setEquipos] = useState([])
const [form,setForm] = useState({
    equipo_id:"",
    tipo_mantenimiento:"",
    descripcion:"",
    fecha: new Date().toISOString().substring(0,10),
    tecnico:""
})
const [editando,setEditando] = useState(null)
const [mostrarForm,setMostrarForm] = useState(false)
const [errores,setErrores] = useState({})

useEffect(()=>{

// eslint-disable-next-line react-hooks/immutability
cargar()
// eslint-disable-next-line react-hooks/immutability
cargarEquipos()

},[])

const cargar = async()=>{

try{
    const res = await API.get("mantenimientos.php")
    setData(res.data)
}catch(err){console.error(err)}

}

const cargarEquipos = async()=>{
    try{
        const res = await API.get("inventario.php")
        setEquipos(res.data)
    }catch(err){console.error(err)}
}

const validar = () => {
    const errs = {}
    if(!form.equipo_id) errs.equipo_id = "Selecciona un equipo"
    if(!form.tipo_mantenimiento.trim()) errs.tipo_mantenimiento = "Tipo requerido"
    if(!form.fecha) errs.fecha = "Fecha requerida"
    setErrores(errs)
    return Object.keys(errs).length === 0
}

const guardar = async(e)=>{
    e.preventDefault()
    if(!validar()) return
    try{
        const res = await API.post("mantenimientos.php", form)
        console.log(res.data)
        if(res.data.status === "success"){
            cargar()
            limpiar()
            alert("Mantenimiento registrado")
        }else{
            alert("Error: "+res.data.message)
        }
    }catch(err){
        console.error(err)
        alert("Error creando mantenimiento")
    }
}

const actualizar = async(e)=>{
    e.preventDefault()
    if(!validar()) return
    try{
        const res = await API.put(`mantenimientos.php?id=${editando}`, form)
        if(res.data.status === "updated"){
            cargar()
            limpiar()
            alert("Registro actualizado")
        }else{
            alert("Error: "+res.data.message)
        }
    }catch(err){
        console.error(err)
        alert("Error actualizando mantenimiento")
    }
}

const limpiar = ()=>{
    setForm({
        equipo_id:"",
        tipo_mantenimiento:"",
        descripcion:"",
        fecha:new Date().toISOString().substring(0,10),
        tecnico:""
    })
    setEditando(null)
    setMostrarForm(false)
    setErrores({})
}

const editarRegistro = (m)=>{
    setForm({
        equipo_id:m.equipo_id,
        tipo_mantenimiento:m.tipo_mantenimiento,
        descripcion:m.descripcion,
        fecha:m.fecha,
        tecnico:m.tecnico
    })
    setEditando(m.id)
    setMostrarForm(true)
}

const eliminar = async(id)=>{
    if(confirm("Eliminar registro?")){
        try{
            const res = await API.delete(`mantenimientos.php?id=${id}`)
            if(res.data.status === "deleted"){
                cargar()
            }else{
                alert("Error: "+res.data.message)
            }
        }catch(err){
            console.error(err)
            alert("Error eliminando")
        }
    }
}

return(

<div>

            <h2 style={{color: "#1e40af", marginBottom: "20px", fontSize: "24px", fontWeight: "600"}}>Mantenimiento</h2>

{user?.rol === "admin" && (
    <button 
        onClick={()=>{
            setMostrarForm(!mostrarForm)
            if(editando) setEditando(null)
            setForm({
                equipo_id:"",
                tipo_mantenimiento:"",
                descripcion:"",
                fecha: new Date().toISOString().substring(0,10),
                tecnico:""
            })
            setErrores({})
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
        {mostrarForm ? "▼ Ocultar" : "► Nuevo registro"}
    </button>
)}

{mostrarForm && user?.rol === "admin" && (
    <form onSubmit={editando ? actualizar : guardar} className="modern-form" style={{
        backgroundColor: "#f3f4f6",
        padding: "20px",
        borderRadius: "8px",
        marginBottom: "20px",
        border: "1px solid #e5e7eb"
    }}>
        <div className="form-group">
            <label className="modern-label">Equipo:</label>
            <select name="equipo_id" value={form.equipo_id} onChange={e=>setForm({...form,equipo_id:e.target.value})} className="modern-select">
                <option value="">Seleccionar</option>
                {equipos.map(eq=>(<option key={eq.id} value={eq.id}>{eq.nombre_equipo}</option>))}
            </select>
            {errores.equipo_id && <span className="error-message">{errores.equipo_id}</span>}
        </div>
        <div className="form-group">
            <label className="modern-label">Tipo:</label>
            <input type="text" name="tipo_mantenimiento" value={form.tipo_mantenimiento} onChange={e=>setForm({...form,tipo_mantenimiento:e.target.value})} className="modern-input" />
        </div>
        <div className="form-group">
            <label className="modern-label">Descripción:</label>
            <textarea name="descripcion" value={form.descripcion} onChange={e=>setForm({...form,descripcion:e.target.value})} className="modern-textarea" />
        </div>
        <div className="form-group">
            <label className="modern-label">Fecha:</label>
            <input type="date" name="fecha" value={form.fecha} onChange={e=>setForm({...form,fecha:e.target.value})} className="modern-input" />
        </div>
        <div className="form-group">
            <label className="modern-label">Técnico:</label>
            <input type="text" name="tecnico" value={form.tecnico} onChange={e=>setForm({...form,tecnico:e.target.value})} className="modern-input" />
        </div>
        <div style={{display:"flex",gap:"10px"}}>
            <button type="submit" className="success-btn">{editando ? "Actualizar" : "Guardar"}</button>
            {editando && <button type="button" onClick={()=>{setEditando(null);setForm({equipo_id:"",tipo_mantenimiento:"",descripcion:"",fecha:new Date().toISOString().substring(0,10),tecnico:""});setMostrarForm(false);}} className="secondary-btn">Cancelar</button>}
        </div>
    </form>
)}

<table className="modern-table">

<thead>

<tr>

<th>Equipo</th>
<th>Tipo</th>
<th>Descripción</th>
<th>Fecha</th>
<th>Técnico</th>
{user?.rol === "admin" && <th>Acciones</th>}

</tr>

</thead>

<tbody>

{data.map((m)=>(
<tr key={m.id}>

<td>{m.nombre_equipo}</td>
<td>{m.tipo_mantenimiento}</td>
<td>{m.descripcion}</td>
<td>{m.fecha}</td>
<td>{m.tecnico}</td>
{user?.rol === "admin" && (
<td style={{display:"flex",gap:"8px"}}>
    <button onClick={()=>editarRegistro(m)} className="secondary-btn">Editar</button>
    <button onClick={()=>eliminar(m.id)} className="danger-btn">Eliminar</button>
</td>
)}
</tr>
))}

</tbody>

</table>

</div>

)

}

export default Mantenimiento