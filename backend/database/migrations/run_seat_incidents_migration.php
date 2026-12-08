<?php

require_once __DIR__ . '/../../config/Env.php';
require_once __DIR__ . '/../../config/Database.php';

Env::load(dirname(__DIR__, 2) . '/.env');

try {
    $db = Database::getInstance()->getConnection();
    $sql = file_get_contents(__DIR__ . '/add_seat_incidents.sql');
    if ($sql === false) {
        throw new RuntimeException('Không đọc được file migration');
    }

    $db->exec($sql);
    $exists = $db->query("SHOW TABLES LIKE 'seat_incidents'")->fetchColumn();
    if (!$exists) {
        throw new RuntimeException('Bảng seat_incidents chưa được tạo');
    }

    echo "Seat incidents migration completed successfully.\n";
} catch (Throwable $e) {
    fwrite(STDERR, 'Migration failed: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}

