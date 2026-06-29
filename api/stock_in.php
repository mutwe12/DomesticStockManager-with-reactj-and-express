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

$stmt = $conn->prepare("UPDATE products SET stock = stock + ? WHERE id=?");
$stmt->bind_param("di", $quantity, $product_id);
if ($stmt->execute()) {
    echo json_encode("Stock Added");
} else {
    http_response_code(500);
    echo json_encode("Failed to add stock");
}
?>
