<?php
include 'db.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents("php://input"), true);
$product_id = $data['product_id'] ?? '';
$quantity = $data['quantity'] ?? '';

if (!$product_id || !is_numeric($quantity)) {
    http_response_code(400);
    echo json_encode("Invalid data");
    exit;
}

// Check stock
$stmt = $conn->prepare("SELECT stock FROM products WHERE id=?");
$stmt->bind_param("i", $product_id);
$stmt->execute();
$result = $stmt->get_result();
$product = $result->fetch_assoc();

if (!$product) {
    http_response_code(404);
    echo json_encode("Product not found");
    exit;
}

if ($quantity > $product['stock']) {
    http_response_code(400);
    echo json_encode("Not enough stock");
    exit;
}

$stmt = $conn->prepare("UPDATE products SET stock = stock - ? WHERE id=?");
$stmt->bind_param("di", $quantity, $product_id);
if ($stmt->execute()) {
    echo json_encode("Stock Reduced");
} else {
    http_response_code(500);
    echo json_encode("Failed to reduce stock");
}
?>
