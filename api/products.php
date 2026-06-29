<?php
header("Content-Type: application/json");
$host = "localhost";
$db = "your_database_name";
$user = "your_db_user";
$pass = "your_db_password";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $stmt = $pdo->query("SELECT id, product_name, stock, selling_price, buying_price FROM products");
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($products);

} catch (PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}

