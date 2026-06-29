<?php
// add_sale.php
include 'db.php';
header('Content-Type: application/json');

// --- Only allow POST requests ---
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Only POST requests allowed"]);
    exit;
}

// --- Accept JSON input ---
$data = json_decode(file_get_contents("php://input"), true);
if (!$data) $data = $_POST;

// --- Extract and validate ---
$product_id = isset($data['product_id']) ? intval($data['product_id']) : 0;
$quantity   = isset($data['quantity']) ? floatval($data['quantity']) : 0;
$price      = isset($data['price']) ? floatval($data['price']) : 0;

if ($product_id <= 0 || $quantity <= 0 || $price <= 0) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid data. Make sure product_id, quantity, and price are greater than 0."]);
    exit;
}

// --- Check if product exists ---
$stmt = $conn->prepare("SELECT stock, buying_price FROM products WHERE id=?");
$stmt->bind_param("i", $product_id);
$stmt->execute();
$result = $stmt->get_result();
$product = $result->fetch_assoc();

if (!$product) {
    http_response_code(404);
    echo json_encode(["error" => "Product not found"]);
    exit;
}

// --- Check stock availability ---
if ($quantity > $product['stock']) {
    http_response_code(400);
    echo json_encode(["error" => "Not enough stock"]);
    exit;
}

// --- Calculate total and profit ---
$total  = $quantity * $price;
$profit = $total - ($product['buying_price'] * $quantity);

// --- Start transaction for safety ---
$conn->begin_transaction();

try {
    // --- Update stock ---
    $stmt = $conn->prepare("UPDATE products SET stock = stock - ? WHERE id=?");
    $stmt->bind_param("di", $quantity, $product_id);
    $stmt->execute();

    // --- Insert sale ---
    $stmt = $conn->prepare("INSERT INTO sales(product_id, quantity, price, total) VALUES(?,?,?,?)");
    $stmt->bind_param("iidd", $product_id, $quantity, $price, $total);
    $stmt->execute();

    $conn->commit();

    // --- Return response ---
    echo json_encode([
        "message" => "Sale recorded successfully",
        "product_id" => $product_id,
        "quantity_sold" => $quantity,
        "total_amount" => $total,
        "remaining_stock" => $product['stock'] - $quantity,
        "profit" => $profit
    ]);

} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode(["error" => "Failed to record sale: " . $e->getMessage()]);
}
?>