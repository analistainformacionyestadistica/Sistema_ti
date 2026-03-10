<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}


require_once "../config/database.php";

$data = json_decode(file_get_contents("php://input"));

$email = $data->email;
$password = $data->password;

$sql = "SELECT * FROM usuarios WHERE email = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s",$email);
$stmt->execute();

$result = $stmt->get_result();

if($result->num_rows === 1){

    $user = $result->fetch_assoc();

    if(password_verify($password,$user['password'])){

        echo json_encode([
            "status" => "success",
            "user" => [
                "id" => $user['id'],
                "nombre" => $user['nombre'],
                "rol" => $user['rol']
            ]
        ]);

    }else{

        echo json_encode([
            "status" => "error",
            "message" => "Contraseña incorrecta"
        ]);

    }

}else{

    echo json_encode([
        "status" => "error",
        "message" => "Usuario no encontrado"
    ]);

}