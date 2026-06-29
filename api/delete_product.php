<?php
// delete_product.php
include 'db.php';
header('Content-Type: application/json');

// --- Only allow DELETE requests ---
if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    http_response_code(405);
    echo json_encode(["error" => "Only DELETE requests allowed"]);
    exit;
}

// --- Parse input (DELETE requests often send JSON body) ---
$input = json_decode(file_get_contents("php://input"), true);
$id = isset($input['id']) ? intval($input['id']) : 0;

if ($id <= 0) {
    http_response_code(400);
    echo json_encode(["error" => "Valid product ID required"]);
    exit;
}

// --- Check if product exists ---
$stmt = $conn->prepare("SELECT stock, is_active FROM products WHERE id=?");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to prepare query", "details" => $conn->error]);
    exit;
}

$stmt->bind_param("i", $id);
$stmt->execute();
$res = $stmt->get_result();
$product = $res->fetch_assoc();

if (!$product) {
    http_response_code(404);
    echo json_encode(["error" => "Product not found"]);
    exit;
}

// --- Prevent deactivating if stock exists ---
if ($product['stock'] > 0) {
    http_response_code(400);
    echo json_encode(["error" => "Cannot deactivate: product has stock"]);
    exit;
}

// --- Check if already deactivated ---
if ($product['is_active'] == 0) {
    echo json_encode(["message" => "Product already deactivated"]);
    exit;
}

// --- Deactivate product ---
$stmt = $conn->prepare("UPDATE products SET is_active=0 WHERE id=?");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to prepare update query", "details" => $conn->error]);
    exit;
}

$stmt->bind_param("i", $id);
if ($stmt->execute()) {
    echo json_encode(["message" => "Product deactivated successfully"]);
} else {
    http_response_code(500);
    echo json_encode(["error" => "Failed to deactivate product", "details" => $stmt->error]);
}
?>