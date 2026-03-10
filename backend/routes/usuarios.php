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

# LISTAR USUARIOS
if($method === "GET"){

$sql = "SELECT id,nombre,email,rol,fecha_creacion FROM usuarios";

$result = $conn->query($sql);

$data = [];

while($row = $result->fetch_assoc()){
$data[] = $row;
}

echo json_encode($data);

}

# CREAR USUARIO
if($method === "POST"){

$data = json_decode(file_get_contents("php://input"), true);

$password = password_hash($data['password'], PASSWORD_DEFAULT);

$sql = "INSERT INTO usuarios (nombre,email,password,rol)
VALUES (?,?,?,?)";

$stmt = $conn->prepare($sql);

$stmt->bind_param(
"ssss",
$data['nombre'],
$data['email'],
$password,
$data['rol']
);

$stmt->execute();

echo json_encode([
"status"=>"success"
]);

}

# ACTUALIZAR USUARIO
if($method === "PUT"){

$data = json_decode(file_get_contents("php://input"), true);

$sql = "UPDATE usuarios
SET nombre=?, email=?, rol=?
WHERE id=?";

$stmt = $conn->prepare($sql);

$stmt->bind_param(
"sssi",
$data['nombre'],
$data['email'],
$data['rol'],
$data['id']
);

$stmt->execute();

echo json_encode([
"status"=>"updated"
]);

}

# ELIMINAR
if($method === "DELETE"){

$id = $_GET['id'];

$sql = "DELETE FROM usuarios WHERE id=?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i",$id);
$stmt->execute();

echo json_encode([
"status"=>"deleted"
]);

}