<?php
// db.php
$host = "localhost";
$user = "girubuzi_stockuser";       // replace with your DB user
$pass = "Stockuser@12345";       // replace with your DB password
$dbname = "girubuzi_stock_system";     // replace with your DB name

$conn = new mysqli($host, $user, $pass, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
$conn->set_charset("utf8");
?>
