<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once "../config/database.php";

$method = $_SERVER['REQUEST_METHOD'];

if($method === "GET"){

    $sql = "SELECT inventario.*, categorias.nombre as categoria
FROM inventario
LEFT JOIN categorias ON inventario.categoria_id = categorias.id";
    $result = $conn->query($sql);

    $data = [];

    while($row = $result->fetch_assoc()){
        $data[] = $row;
    }

    echo json_encode($data);

}

if($method === "POST"){

$data = json_decode(file_get_contents("php://input"), true);

if(!$data){
    echo json_encode(["status"=>"error", "message"=>"Datos inválidos"]);
    exit;
}

$sql = "INSERT INTO inventario
 (nombre_equipo, categoria_id, modelo, persona_asignada, puesto_persona, estado)
VALUES (?,?,?,?,?,?)";

$stmt = $conn->prepare($sql);

$stmt->bind_param(
"siss",
$data['nombre_equipo'],
$data['categoria_id'],
$data['modelo'],
$data['persona_asignada'],
$data['puesto_persona'],
$data['estado']
);

if($stmt->execute()){
    echo json_encode([
        "status"=>"success",
        "id" => $conn->insert_id
    ]);
}else{
    echo json_encode([
        "status"=>"error",
        "message" => $stmt->error
    ]);
}

}

if($method === "DELETE"){

$id = $_GET['id'];
error_log("DELETE request for id: " . $id);

// Check if there are maintenances for this equipment
$checkSql = "SELECT COUNT(*) as count FROM mantenimientos WHERE equipo_id = ?";
$checkStmt = $conn->prepare($checkSql);
$checkStmt->bind_param("i", $id);
$checkStmt->execute();
$result = $checkStmt->get_result();
$row = $result->fetch_assoc();

if ($row['count'] > 0) {
    error_log("Cannot delete equipment id: " . $id . " because it has " . $row['count'] . " maintenance records");
    echo json_encode([
        "status" => "error",
        "message" => "No se puede eliminar el equipo porque tiene registros de mantenimiento asociados."
    ]);
    exit;
}

$sql = "DELETE FROM inventario WHERE id=?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i",$id);
if($stmt->execute()){
    error_log("Delete successful for id: " . $id);
    echo json_encode([
    "status"=>"deleted"
    ]);
} else {
    error_log("Delete failed for id: " . $id . " error: " . $stmt->error);
    echo json_encode([
        "status"=>"error",
        "message" => $stmt->error
    ]);
}

}

if($method === "PUT"){

$data = json_decode(file_get_contents("php://input"), true);

if(!$data || !isset($data['id'])){
    echo json_encode(["status"=>"error", "message"=>"Datos inválidos o ID faltante"]);
    exit;
}

$sql = "UPDATE inventario SET
nombre_equipo=?,
categoria_id=?,
modelo=?,
persona_asignada=?,
puesto_persona=?,
estado=?
WHERE id=?";

$stmt = $conn->prepare($sql);

$stmt->bind_param(
"sissisi",
$data['nombre_equipo'],
$data['categoria_id'],
$data['modelo'],
$data['persona_asignada'],
$data['puesto_persona'],
$data['estado'],
$data['id']
);

if($stmt->execute()){
    echo json_encode([
        "status"=>"updated",
        "affected_rows" => $stmt->affected_rows
    ]);
}else{
    echo json_encode([
        "status"=>"error",
        "message" => $stmt->error
    ]);
}

}