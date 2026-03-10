<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once "../config/database.php";

$method = $_SERVER['REQUEST_METHOD'];

if($method === "GET"){

$sql = "SELECT * FROM categorias ORDER BY nombre";

$result = $conn->query($sql);

$data = [];

while($row = $result->fetch_assoc()){
$data[] = $row;
}

echo json_encode($data);

}

if($method === "POST"){

$data = json_decode(file_get_contents("php://input"), true);

$sql = "INSERT INTO categorias(nombre) VALUES(?)";

$stmt = $conn->prepare($sql);

$stmt->bind_param("s",$data['nombre']);

$stmt->execute();

$id = $conn->insert_id;

echo json_encode([
"id" => $id,
"nombre" => $data['nombre'],
"status" => "success"
]);

}

if($method === "DELETE"){

$id = $_GET['id'];

$sql = "DELETE FROM categorias WHERE id=?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i",$id);
$stmt->execute();

echo json_encode(["status"=>"deleted"]);

}