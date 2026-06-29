<?php
// get_sales.php
include 'db.php';
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');  // allow all origins for testing
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

// --- Only allow GET ---
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "Only GET requests allowed"]);
    exit;
}

// --- Query sales with product info ---
$sql = "
    SELECT 
        s.id,
        p.product_name,
        s.quantity,
        s.price,
        s.total,
        p.buying_price,
        s.date
    FROM sales s
    JOIN products p ON s.product_id = p.id
    ORDER BY s.date DESC
";

$result = $conn->query($sql);

if (!$result) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to fetch sales", "details" => $conn->error]);
    exit;
}

// --- Fetch all rows ---
$sales = [];
while ($row = $result->fetch_assoc()) {
    $sales[] = [
        "id"           => (int)$row['id'],
        "product_name" => $row['product_name'],
        "quantity"     => (float)$row['quantity'],
        "price"        => (float)$row['price'],
        "total"        => (float)$row['total'],
        "buying_price" => (float)$row['buying_price'],
        "date"         => $row['date']
    ];
}

// --- Return JSON response ---
echo json_encode([
    "success" => true,
    "count"   => count($sales),
    "data"    => $sales
], JSON_PRETTY_PRINT);
?>