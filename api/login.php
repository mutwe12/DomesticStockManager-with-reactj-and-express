<?php
// login.php
include 'db.php';
header('Content-Type: application/json');

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); // Method Not Allowed
    echo json_encode(["success" => false, "message" => "Only POST requests allowed"]);
    exit;
}

// Get input: JSON or POST form-data
$input = json_decode(file_get_contents("php://input"), true);
if (!$input) {
    // fallback to form-data
    $input = $_POST;
}

$username = $input['username'] ?? '';
$password = $input['password'] ?? '';

if (!$username || !$password) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Username and password required"]);
    exit;
}

// Prepare statement to prevent SQL injection
$stmt = $conn->prepare("SELECT id, username, password, role, name FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();

if (!$user) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Invalid username or password"]);
    exit;
}

// Verify password
if (!password_verify($password, $user['password'])) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Invalid username or password"]);
    exit;
}

// Remove password from response
unset($user['password']);

// Login successful
echo json_encode([
    "success" => true,
    "user" => $user,
    "message" => "Login successful"
]);
?>