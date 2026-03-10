<?php

$host = "localhost";
$user = "root";
$password = "";
$db = "sistema_ti";

$conn = new mysqli($host,$user,$password,$db);

if($conn->connect_error){
    die("Error de conexion: " . $conn->connect_error);
}