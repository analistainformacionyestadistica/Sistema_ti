import { useEffect, useState } from "react"
import API from "../services/api"

function Inventario(){

    const user = JSON.parse(localStorage.getItem("user")) || {};
    const [busqueda,setBusqueda] = useState("");
    const [categorias,setCategorias] = useState([])

    const [form,setForm] = useState({
        nombre_equipo:"",
        categoria_id:"",
        modelo:"",
        persona_asignada:"",
        puesto_persona:"",
        estado:"Activo"
    })
    const cargarCategorias = async()=>{

const res = await API.get("categorias.php")

setCategorias(res.data)

}


    const [editando, setEditando] = useState(false)
    const [equipos, setEquipos] = useState([])
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [equipoEnEdicion, setEquipoEnEdicion] = useState(null)
    const [errores, setErrores] = useState({})
    const [filtroCategoria, setFiltroCategoria] = useState("")
    const [nuevaCategoria, setNuevaCategoria] = useState("")
    const [creandoCategoria, setCreandoCategoria] = useState(false)

    useEffect(() => {
        // eslint-disable-next-line react-hooks/immutability
        cargarEquipos()
        cargarCategorias()
    }, [])

    

    const cargarEquipos = async () => {
        try {
            const res = await API.get("inventario.php")
            setEquipos(res.data || [])
        } catch (error) {
            console.error("Error al cargar equipos:", error)
        }
    }

    const validarForm = () => {
        const nuevosErrores = {}
        if (!form.nombre_equipo.trim()) nuevosErrores.nombre_equipo = "Nombre requerido"
        if (!form.modelo.trim()) nuevosErrores.modelo = "Modelo requerido"
        if (!form.categoria_id) nuevosErrores.categoria_id = "Categoría requerida"
        setErrores(nuevosErrores)
        return Object.keys(nuevosErrores).length === 0
    }

    const limpiarForm = () => {
        setForm({
            nombre_equipo: "",
            categoria_id: "",
            modelo: "",
            persona_asignada: "",
            puesto_persona: "",
            estado: "activo"
        })
        setErrores({})
        setEditando(false)
        setEquipoEnEdicion(null)
    }

    const crear = async (e) => {
        e.preventDefault()
        if (!validarForm()) return

        try {
            const response = await API.post("inventario.php", form)
            console.log("Respuesta del servidor:", response.data)
            if (response.data.status === "success") {
                limpiarForm()
                setMostrarFormulario(false)
                cargarEquipos()
                alert("Equipo creado exitosamente")
            } else {
                alert("Error al crear equipo: " + (response.data.message || "Error desconocido"))
            }
        } catch (error) {
            console.error("Error al crear:", error)
            alert("Error al crear equipo: " + (error.response?.data?.message || error.message))
        }
    }

    const actualizar = async (e) => {
        e.preventDefault()
        if (!validarForm()) return

        try {
            const response = await API.put(`inventario.php?id=${equipoEnEdicion.id}`, form)
            console.log("Respuesta del servidor:", response.data)
            if (response.data.status === "updated") {
                limpiarForm()
                setMostrarFormulario(false)
                cargarEquipos()
                alert("Equipo actualizado exitosamente")
            } else {
                alert("Error al actualizar equipo: " + (response.data.message || "Error desconocido"))
            }
        } catch (error) {
            console.error("Error al actualizar:", error)
            alert("Error al actualizar equipo: " + (error.response?.data?.message || error.message))
        }
    }

    const abrirEdicion = (equipo) => {
        setForm(equipo)
        setEditando(true)
        setEquipoEnEdicion(equipo)
        setMostrarFormulario(true)
    }

    const cancelar = () => {
        limpiarForm()
        setMostrarFormulario(false)
    }

    const eliminar = async (id) => {
        if (confirm("¿Eliminar equipo?")) {
            try {
                const response = await API.delete(`inventario.php?id=${id}`)
                console.log("Respuesta del servidor (delete):", response.data)
                if (response.data.status === "deleted") {
                    cargarEquipos()
                    alert("Equipo eliminado exitosamente")
                } else {
                    alert("Error al eliminar equipo: " + (response.data.message || "Error desconocido"))
                }
            } catch (error) {
                console.error("Error al eliminar:", error)
                alert("Error al eliminar equipo: " + (error.response?.data?.message || error.message))
            }
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setForm({ ...form, [name]: value })
    }

    const crearCategoria = async () => {
        if (!nuevaCategoria.trim()) {
            alert("Ingresa el nombre de la categoría")
            return
        }

        try {
            setCreandoCategoria(true)
            const res = await API.post("categorias.php", { nombre: nuevaCategoria })
            const nuevaCat = res.data
            setCategorias([...categorias, nuevaCat])
            setForm({ ...form, categoria_id: nuevaCat.id })
            setNuevaCategoria("")
            setCreandoCategoria(false)
        } catch (error) {
            console.error("Error al crear categoría:", error)
            alert("Error al crear la categoría")
            setCreandoCategoria(false)
        }
    }

    return (
        <div>
            <h2 style={{color: "#1e40af", marginBottom: "20px", fontSize: "24px", fontWeight: "600"}}>Inventario TI</h2>

{user?.rol === "admin" && (
    <button 
        onClick={() => setMostrarFormulario(!mostrarFormulario)} 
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
        {mostrarFormulario ? "▼ Ocultar" : "► Agregar Equipo"}
    </button>
)}

            {user?.rol === "admin" && mostrarFormulario && (
                <form onSubmit={editando ? actualizar : crear} className="modern-form" style={{
                    backgroundColor: "#f3f4f6",
                    padding: "20px",
                    borderRadius: "8px",
                    marginBottom: "20px",
                    border: "1px solid #e5e7eb"
                }}>
                    <h3>{editando ? "Editar Equipo" : "Nuevo Equipo"}</h3>

                    <div className="form-group">
                        <label className="modern-label">Nombre del Equipo:</label>
                        <input
                            type="text"
                            name="nombre_equipo"
                            value={form.nombre_equipo}
                            onChange={handleChange}
                            className="modern-input"
                        />
                        {errores.nombre_equipo && <span className="error-message">{errores.nombre_equipo}</span>}
                    </div>

                    <div className="form-group">
                        <label className="modern-label">Categoría:</label>
                        <select 
                            name="categoria_id"
                            value={form.categoria_id}
                            onChange={handleChange}
                            className="modern-select"
                        >
                            <option value="">Seleccionar categoría</option>
                            {categorias.map((c)=>(
                                <option key={c.id} value={c.id}>
                                    {c.nombre}
                                </option>
                            ))}
                        </select>
                        {errores.categoria_id && <span className="error-message">{errores.categoria_id}</span>}
                    </div>

                    <div style={{backgroundColor: "#fff3cd", padding: "15px", borderRadius: "6px", marginBottom: "20px", border: "1px solid #ffc107"}}>
                        <label className="modern-label">¿O crear una nueva categoría?</label>
                        <div style={{display: "flex", gap: "10px", alignItems: "center"}}>
                            <input
                                type="text"
                                placeholder="Nombre de la categoría"
                                value={nuevaCategoria}
                                onChange={(e) => setNuevaCategoria(e.target.value)}
                                className="modern-input"
                                style={{flex: 1}}
                            />
                            <button
                                type="button"
                                onClick={crearCategoria}
                                disabled={creandoCategoria}
                                style={{
                                    padding: "10px 15px",
                                    backgroundColor: "#3b82f6",
                                    color: "white",
                                    borderRadius: "5px",
                                    border: "none",
                                    cursor: creandoCategoria ? "not-allowed" : "pointer",
                                    fontSize: "14px",
                                    fontWeight: "600",
                                    opacity: creandoCategoria ? 0.6 : 1,
                                    transition: "background-color 0.3s"
                                }}
                                onMouseEnter={(e) => !creandoCategoria && (e.currentTarget.style.backgroundColor = "#2563eb")}
                                onMouseLeave={(e) => !creandoCategoria && (e.currentTarget.style.backgroundColor = "#3b82f6")}
                            >
                                {creandoCategoria ? "Creando..." : "Crear"}
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="modern-label">Modelo:</label>
                        <input
                            type="text"
                            name="modelo"
                            value={form.modelo}
                            onChange={handleChange}
                            className="modern-input"
                        />
                        {errores.modelo && <span className="error-message">{errores.modelo}</span>}
                    </div>

                    <div className="form-group">
                        <label className="modern-label">Persona Asignada:</label>
                        <input
                            type="text"
                            name="persona_asignada"
                            value={form.persona_asignada}
                            className="modern-input"
                            onChange={handleChange}
                        />
                        {errores.persona_asignada && <span className="error-message">{errores.persona_asignada}</span>}
                    </div>

                    <div className="form-group">
                        <label className="modern-label">Puesto de la Persona:</label>
                        <input
                            type="text"
                            name="puesto_persona"
                            className="modern-input"
                            value={form.puesto_persona}
                            onChange={handleChange}
                        />
                        {errores.puesto_persona && <span className="error-message">{errores.puesto_persona}</span>}
                    </div>

                    <div className="form-group">
                        <label className="modern-label">Estado:</label>
                        <select name="estado" value={form.estado} onChange={handleChange} className="modern-select">
                            <option value="activo">Activo</option>
                            <option value="inactivo">Inactivo</option>
                            <option value="dañado">Dañado</option>
                        </select>
                    </div>

                    <div style={{marginTop: "10px", display: "flex", gap: "10px"}}>
                        <button type="submit" className="success-btn">{editando ? "Actualizar" : "Crear"}</button>
                        <button type="button" onClick={cancelar} className="secondary-btn">
                            Cancelar
                        </button>
                    </div>
                </form>
            )}

            <div style={{marginBottom:"20px", display: "flex", gap: "10px", alignItems: "center"}}>
                <select
                    value={filtroCategoria}
                    onChange={(e)=>setFiltroCategoria(e.target.value)}
                    className="modern-select"
                    style={{maxWidth:"200px"}}
                >
                    <option value="">Todas las categorías</option>
                    {categorias.map((c)=>(
                        <option key={c.id} value={c.id}>
                            {c.nombre}
                        </option>
                    ))}
                </select>

                <input
                    placeholder="Buscar equipo..."
                    value={busqueda}
                    onChange={(e)=>setBusqueda(e.target.value)}
                    className="modern-input"
                    style={{maxWidth:"300px"}}
                />
            </div>

            <table className="modern-table">
                <thead>
                    <tr>
                        <th>Equipo</th>
                        <th>Categoría</th>
                        <th>Modelo</th>
                        <th>Persona</th>
                        <th>Puesto</th>
                        <th>Estado</th>
                        <th>Fecha registro</th>
                        {user?.rol === "admin" && <th>Acciones</th>}
                    </tr>
                </thead>
                <tbody>
                    {equipos
.filter((eq)=>{
    const coincideBusqueda = eq.nombre_equipo.toLowerCase().includes(busqueda.toLowerCase()) ||
                             eq.modelo.toLowerCase().includes(busqueda.toLowerCase()) ||
                             eq.persona_asignada.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCategoria = !filtroCategoria || eq.categoria_id == filtroCategoria;
    return coincideBusqueda && coincideCategoria;
})
.map((eq)=>(
                        <tr key={eq.id}>
                            <td>{eq.nombre_equipo}</td>
                            <td>{eq.categoria || "Sin categoría"}</td>
                            <td>{eq.modelo}</td>
                            <td>{eq.persona_asignada}</td>
                            <td>{eq.puesto_persona}</td>
                            <td>{eq.estado}</td>
                            <td>{eq.fecha_registro}</td>
                            {user?.rol === "admin" && (
                            <td>
                                <button onClick={() => abrirEdicion(eq)} className="secondary-btn">Editar</button>
                                <button onClick={() => eliminar(eq.id)} className="danger-btn" style={{marginLeft: "5px"}}>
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

export default Inventario