<?php
require_once 'c:\Cinema-Booking-System\backend\models\Promotion.php';
$promotionModel = new Promotion();
$promotionsData = $promotionModel->getAll(['active' => true]);
if (!empty($promotionsData)) {
    print_r($promotionsData[0]);
}
