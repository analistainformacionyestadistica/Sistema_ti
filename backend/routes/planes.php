<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, DELETE, PUT, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once "../config/database.php";

function parse_put_request() {
    $put_vars = array();
    $put_files = array();
    
    $content_type = $_SERVER['CONTENT_TYPE'] ?? '';
    
    if (strpos($content_type, 'multipart/form-data') !== false) {
        preg_match('/boundary=(.*)$/', $content_type, $matches);
        $boundary = $matches[1] ?? '';
        
        $raw_data = file_get_contents('php://input');
        $parts = explode('--' . $boundary, $raw_data);
        
        foreach ($parts as $part) {
            if (empty($part) || $part === "--\r\n" || $part === "--") continue;
            
            if (strpos($part, 'Content-Disposition') === false) continue;
            
            preg_match('/name="([^"]*)"(?:\; filename="([^"]*)")?/', $part, $matches);
            $name = $matches[1] ?? '';
            $filename = $matches[2] ?? '';
            
            $content_start = strpos($part, "\r\n\r\n") + 4;
            $content_end = strrpos($part, "\r\n");
            $content = substr($part, $content_start, $content_end - $content_start);
            
            if ($filename) {
                $put_files[$name] = array(
                    'name' => $filename,
                    'content' => $content,
                    'size' => strlen($content)
                );
            } else {
                $put_vars[$name] = $content;
            }
        }
    } else {
        parse_str(file_get_contents("php://input"), $put_vars);
    }
    
    return array('vars' => $put_vars, 'files' => $put_files);
}

$method = $_SERVER['REQUEST_METHOD'];

if($method === "GET"){

$sql = "SELECT * FROM planes_trabajo ORDER BY id DESC";

$result = $conn->query($sql);

$data = [];

while($row = $result->fetch_assoc()){
$data[] = $row;
}

echo json_encode($data);

}

if($method === "POST"){

$nombre = $_POST['nombre_plan'];

$archivo = $_FILES['archivo_pdf'];

$nombreArchivo = time()."_".$archivo['name'];

$ruta = "../uploads/".$nombreArchivo;

move_uploaded_file($archivo['tmp_name'],$ruta);

$sql = "INSERT INTO planes_trabajo (nombre_plan,archivo_pdf)
VALUES (?,?)";

$stmt = $conn->prepare($sql);

$stmt->bind_param("ss",$nombre,$nombreArchivo);

$stmt->execute();

echo json_encode([
"status"=>"success"
]);

}

if($method === "DELETE"){

$id = $_GET['id'];

$sql = "SELECT archivo_pdf FROM planes_trabajo WHERE id=?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i",$id);
$stmt->execute();

$result = $stmt->get_result()->fetch_assoc();

unlink("../uploads/".$result['archivo_pdf']);

$sql2 = "DELETE FROM planes_trabajo WHERE id=?";

$stmt2 = $conn->prepare($sql2);
$stmt2->bind_param("i",$id);
$stmt2->execute();

echo json_encode([
"status"=>"deleted"
]);

}

if($method === "PUT"){

$request_data = parse_put_request();
$put_vars = $request_data['vars'];
$put_files = $request_data['files'];

$id = $put_vars['id'] ?? null;
$nombre = $put_vars['nombre_plan'] ?? null;

if(!$id || !$nombre){
echo json_encode([
"status"=>"error",
"message"=>"ID y nombre son requeridos"
]);
exit;
}

$nombreArchivo = null;

if(isset($put_files['archivo_pdf']) && $put_files['archivo_pdf']['size'] > 0){

$archivo = $put_files['archivo_pdf'];

$sql = "SELECT archivo_pdf FROM planes_trabajo WHERE id=?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i",$id);
$stmt->execute();
$result = $stmt->get_result()->fetch_assoc();

if($result && file_exists("../uploads/".$result['archivo_pdf'])){
unlink("../uploads/".$result['archivo_pdf']);
}

$nombreArchivo = time()."_".$archivo['name'];
$ruta = "../uploads/".$nombreArchivo;

file_put_contents($ruta, $archivo['content']);

$sql2 = "UPDATE planes_trabajo SET nombre_plan=?, archivo_pdf=? WHERE id=?";
$stmt2 = $conn->prepare($sql2);
$stmt2->bind_param("ssi",$nombre,$nombreArchivo,$id);
$stmt2->execute();

}else{

$sql = "UPDATE planes_trabajo SET nombre_plan=? WHERE id=?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("si",$nombre,$id);
$stmt->execute();

}

echo json_encode([
"status"=>"success",
"message"=>"Plan actualizado correctamente"
]);

}