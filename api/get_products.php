<?php
// get_products.php
include 'db.php';
header('Content-Type: application/json');

// --- Determine if we want inactive products ---
$showInactive = isset($_GET['inactive']) && $_GET['inactive'] == 1;
$status = $showInactive ? 0 : 1;

// --- Prepare and execute query ---
$sql = "SELECT id, product_name, unit, buying_price, selling_price, stock, is_active, created_at 
        FROM products WHERE is_active = ?";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to prepare query", "details" => $conn->error]);
    exit;
}

$stmt->bind_param("i", $status);
$stmt->execute();
$result = $stmt->get_result();

if (!$result) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to fetch products", "details" => $stmt->error]);
    exit;
}

// --- Fetch all products ---
$products = [];
while ($row = $result->fetch_assoc()) {
    // Optional: cast numeric fields for frontend consistency
    $row['buying_price'] = (float)$row['buying_price'];
    $row['selling_price'] = (float)$row['selling_price'];
    $row['stock'] = (float)$row['stock'];
    $products[] = $row;
}

// --- Return JSON response ---
echo json_encode($products, JSON_PRETTY_PRINT);
?>