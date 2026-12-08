<?php
require_once __DIR__ . '/../../config/Env.php';
require_once __DIR__ . '/../../config/Database.php';
Env::load(dirname(__DIR__, 2) . '/.env');
try {
    $db = Database::getInstance()->getConnection();
    $column = $db->query("SHOW COLUMNS FROM seat_incidents LIKE 'cinema_hall_id'")->fetchColumn();
    if (!$column) {
        $sql = file_get_contents(__DIR__ . '/extend_seat_incidents_multi_seat.sql');
        if ($sql === false) throw new RuntimeException('Không đọc được file migration');
        $db->exec($sql);
    }
    if (!$db->query("SHOW TABLES LIKE 'seat_incident_seats'")->fetchColumn()) throw new RuntimeException('Bảng seat_incident_seats chưa được tạo');
    echo "Multi-seat incidents migration completed successfully.\n";
} catch (Throwable $e) {
    fwrite(STDERR, 'Migration failed: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}
