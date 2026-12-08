<?php
require_once 'c:\Cinema-Booking-System\backend\controllers\ChatController.php';

// We need to mock some things if we just call it directly.
// But we can just see if there's any obvious PHP error or exception.
ini_set('display_errors', 1);
error_reporting(E_ALL);

try {
    $c = new ChatController();
    
    // Simulate input
    $_SERVER['REQUEST_METHOD'] = 'POST';
    // but file_get_contents('php://input') might not work easily in CLI.
    // Let's just create a modified ChatController instance or check the PHP log.
} catch (Exception $e) {
    echo $e->getMessage();
}
