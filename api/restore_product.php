<?php
// restore_product.php
include 'db.php';

$id = $_GET['id'] ?? 0;

if (!$id) {
    http_response_code(400);
    echo json_encode(["error" => "ID required"]);
    exit;
}

$stmt = $conn->prepare("UPDATE products SET is_active=1 WHERE id=?");
$stmt->bind_param("i", $id);
$stmt->execute();

echo json_encode(["message" => "Product restored successfully"]);
?>
