<?php
include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);
$id = intval($data['product_id'] ?? 0);
$qty = floatval($data['quantity'] ?? 0);
$price = floatval($data['price'] ?? 0);

$result = $conn->query("SELECT stock, buying_price FROM products WHERE id=$id");
$product = $result->fetch_assoc();

if(!$product){
    http_response_code(404);
    echo json_encode("Product Not Found");
    exit;
}

if($qty > $product['stock']){
    http_response_code(400);
    echo json_encode("Not Enough Stock");
    exit;
}

$total = $qty * $price;

// Reduce stock
$conn->query("UPDATE products SET stock = stock - $qty WHERE id=$id");

// Record sale
$conn->query("INSERT INTO sales (product_id, quantity, price, total) VALUES ($id, $qty, $price, $total)");

echo json_encode([
    "message" => "Sale Recorded Successfully",
    "total" => $total,
    "remainingStock" => $product['stock'] - $qty,
    "profit" => $total - $product['buying_price'] * $qty
]);
?>
