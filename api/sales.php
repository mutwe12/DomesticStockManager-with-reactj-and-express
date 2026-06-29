<?php
header("Content-Type: application/json");
$host = "localhost";
$db = "your_database_name";
$user = "your_db_user";
$pass = "your_db_password";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Get JSON body
    $data = json_decode(file_get_contents("php://input"), true);

    $product_id = $data['product_id'] ?? 0;
    $quantity = $data['quantity'] ?? 0;
    $price = $data['price'] ?? 0;

    if ($product_id <= 0 || $quantity <= 0 || $price <= 0) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid input"]);
        exit;
    }

    // Fetch product stock
    $stmt = $pdo->prepare("SELECT stock, buying_price FROM products WHERE id = ?");
    $stmt->execute([$product_id]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$product) {
        http_response_code(404);
        echo json_encode(["message" => "Product not found"]);
        exit;
    }

    if ($quantity > $product['stock']) {
        http_response_code(400);
        echo json_encode(["message" => "Not enough stock"]);
        exit;
    }

    $total = $price * $quantity;
    $buying_price = $product['buying_price'];

    // Insert into sales
    $stmt = $pdo->prepare("INSERT INTO sales (product_id, quantity, price, total, created_at) VALUES (?, ?, ?, ?, NOW())");
    $stmt->execute([$product_id, $quantity, $price, $total]);

    // Update stock
    $stmt = $pdo->prepare("UPDATE products SET stock = stock - ? WHERE id = ?");
    $stmt->execute([$quantity, $product_id]);

    echo json_encode(["message" => "Sale recorded successfully"]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["message" => $e->getMessage()]);
}
