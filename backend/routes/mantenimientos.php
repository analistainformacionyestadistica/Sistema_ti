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

$sql = "SELECT m.*, i.nombre_equipo 
FROM mantenimientos m
JOIN inventario i ON m.equipo_id = i.id";

$result = $conn->query($sql);

$data = [];

while($row = $result->fetch_assoc()){
$data[] = $row;
}

echo json_encode($data);

}

if($method === "POST"){

$data = json_decode(file_get_contents("php://input"), true);

if(!$data || !isset($data['equipo_id'])){
    echo json_encode(["status"=>"error","message"=>"Datos inválidos"]);
    exit;
}

$sql = "INSERT INTO mantenimientos 
(equipo_id,tipo_mantenimiento,descripcion,fecha,tecnico)
VALUES (?,?,?,?,?)";

$stmt = $conn->prepare($sql);

$stmt->bind_param(
"issss",
$data['equipo_id'],
$data['tipo_mantenimiento'],
$data['descripcion'],
$data['fecha'],
$data['tecnico']
);

if($stmt->execute()){
    // opcional: actualizar inventario si la tabla tiene las columnas necesarias
    function hasColumn($conn, $table, $column) {
        $res = $conn->query("SHOW COLUMNS FROM `$table` LIKE '$column'");
        return $res && $res->num_rows > 0;
    }

    $fields = [];
    $types = "";
    $values = [];

    // marcar estado activo (presente en todas las instalaciones)
    if(hasColumn($conn, 'inventario', 'estado')) {
        $fields[] = "estado='activo'";
    }
    // actualizar fecha de último mantenimiento si existe
    if(hasColumn($conn, 'inventario', 'ultimo_mantenimiento')) {
        $fields[] = "ultimo_mantenimiento=?";
        $types .= "s";
        $values[] = $data['fecha'];
    }
    // antiguamente intentábamos actualizar la columna 'mantenimiento'
    if(hasColumn($conn, 'inventario', 'mantenimiento')) {
        $fields[] = "mantenimiento='activo'";
    }

    if(count($fields) > 0) {
        $sqlUpd = "UPDATE inventario SET " . implode(', ', $fields) . " WHERE id=?";
        $update = $conn->prepare($sqlUpd);
        if($update) {
            // bind dynamic params if we added any
            if(count($values) > 0) {
                // add the id param
                $types .= "i";
                $values[] = $data['equipo_id'];
                $update->bind_param($types, ...$values);
            } else {
                $update->bind_param("i", $data['equipo_id']);
            }
            $update->execute();
        }
    }

    echo json_encode(["status"=>"success","id"=>$conn->insert_id]);
} else {
    echo json_encode(["status"=>"error","message"=>$stmt->error]);
}

}

// delete registro
if($method === "DELETE"){
    $id = $_GET['id'];
    $sql = "DELETE FROM mantenimientos WHERE id=?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i",$id);
    if($stmt->execute()){
        echo json_encode(["status"=>"deleted"]);
    } else {
        echo json_encode(["status"=>"error","message"=>$stmt->error]);
    }
}

// editar mantenimiento
if($method === "PUT"){
    $data = json_decode(file_get_contents("php://input"), true);
    if(!$data || !isset($data['id'])){
        echo json_encode(["status"=>"error","message"=>"Datos inválidos"]);
        exit;
    }
    $sql = "UPDATE mantenimientos SET equipo_id=?, tipo_mantenimiento=?, descripcion=?, fecha=?, tecnico=? WHERE id=?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("issssi",
        $data['equipo_id'],
        $data['tipo_mantenimiento'],
        $data['descripcion'],
        $data['fecha'],
        $data['tecnico'],
        $data['id']
    );
    if($stmt->execute()){
        echo json_encode(["status"=>"updated"]);
    } else {
        echo json_encode(["status"=>"error","message"=>$stmt->error]);
    }
}
