<?php
// add_product.php
include 'db.php';
header('Content-Type: application/json');

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Only POST requests allowed"]);
    exit;
}

// Get JSON input
$data = json_decode(file_get_contents("php://input"), true);

$product_name = trim($data['product_name'] ?? '');
$unit = trim($data['unit'] ?? '');
$buying_price = isset($data['buying_price']) ? floatval($data['buying_price']) : 0;
$selling_price = isset($data['selling_price']) ? floatval($data['selling_price']) : 0;

// Validate input
if (!$product_name || !$unit || $buying_price <= 0 || $selling_price <= 0) {
    http_response_code(400);
    echo json_encode(["error" => "All fields are required and prices must be greater than 0"]);
    exit;
}

// Check for duplicate product
$stmt = $conn->prepare("SELECT id FROM products WHERE product_name = ?");
$stmt->bind_param("s", $product_name);
$stmt->execute();
$res = $stmt->get_result();
if ($res->num_rows > 0) {
    http_response_code(400);
    echo json_encode(["error" => "Product already exists"]);
    exit;
}

// Insert product
$stmt = $conn->prepare("
    INSERT INTO products (product_name, unit, buying_price, selling_price, stock, is_active) 
    VALUES (?, ?, ?, ?, 0, 1)
");
$stmt->bind_param("ssdd", $product_name, $unit, $buying_price, $selling_price);
$stmt->execute();

// Return response
echo json_encode([
    "message" => "Product added successfully",
    "id" => $stmt->insert_id,
    "product_name" => $product_name,
    "unit" => $unit,
    "buying_price" => $buying_price,
    "selling_price" => $selling_price
]);