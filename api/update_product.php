<?php
// update_product.php
include 'db.php';

$id = $_GET['id'] ?? 0;
$data = json_decode(file_get_contents("php://input"), true);

$product_name = $data['product_name'] ?? '';
$unit = $data['unit'] ?? '';
$buying_price = $data['buying_price'] ?? 0;
$selling_price = $data['selling_price'] ?? 0;

if (!$id || !$product_name || !$unit || !$buying_price || !$selling_price) {
    http_response_code(400);
    echo json_encode(["error" => "All fields required"]);
    exit;
}

$stmt = $conn->prepare("UPDATE products SET product_name=?, unit=?, buying_price=?, selling_price=? WHERE id=?");
$stmt->bind_param("ssddi", $product_name, $unit, $buying_price, $selling_price, $id);
$stmt->execute();

echo json_encode(["message" => "Product updated successfully"]);
?>
