import {useEffect,useState} from "react"
import API from "../services/api"

function Dashboard(){

const user = JSON.parse(localStorage.getItem("user")) || {}

const [equipos,setEquipos] = useState([])
const [planes,setPlanes] = useState([])
const [mantenimientos,setMantenimientos] = useState([])

useEffect(()=>{

// eslint-disable-next-line react-hooks/immutability
cargarDatos()

},[])

const cargarDatos = async ()=>{

const resEquipos = await API.get("inventario.php")
const resPlanes = await API.get("planes.php")
const resMantis = await API.get("mantenimientos.php")

setEquipos(resEquipos.data)
setPlanes(resPlanes.data)
setMantenimientos(resMantis.data)

}

// count based on maintenance records instead of inventory field
const mantenimiento = (() => {
    // count distinct equipment with a maintenance entry
    const ids = new Set(mantenimientos.map(m => m.equipo_id));
    return ids.size;
})();

return(

<div className="container-fluid">

{/* TITULO */}

<div className="mt-4 mb-4">

<h2>Sistema de Gestión TI</h2>
<p className="text-muted">Bienvenido {user.nombre}</p>

</div>


{/* TARJETAS */}

<div className="row">

<div className="col-md-4">

<div className="card shadow-sm">
<div className="card-body">

<h6 className="text-muted">Equipos registrados</h6>
<h2>{equipos.length}</h2>

</div>
</div>

</div>


<div className="col-md-4">

<div className="card shadow-sm">
<div className="card-body">

<h6 className="text-muted">Equipos en mantenimiento</h6>
<h2>{mantenimiento}</h2>

</div>
</div>

</div>


<div className="col-md-4">

<div className="card shadow-sm">
<div className="card-body">

<h6 className="text-muted">Planes de trabajo</h6>
<h2>{planes.length}</h2>

</div>
</div>

</div>

</div>

</div>

)

}

export default Dashboard