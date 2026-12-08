<?php
/**
 * Galaxy Cinema - Database Import Tool
 * Imports dump_schema.sql, seed_data.sql, and permissions system
 */

header('Content-Type: text/plain; charset=utf-8');
echo "=== Galaxy Cinema - Database Importer ===\n\n";

require_once __DIR__ . '/config/Env.php';
Env::load(__DIR__ . '/.env');

$host = getenv('DB_HOST') ?: 'localhost';
$dbname = getenv('DB_NAME') ?: 'galaxy_cinema';
$username = getenv('DB_USERNAME') ?: getenv('DB_USER') ?: 'root';
$password = getenv('DB_PASSWORD') ?: '';
$charset = getenv('DB_CHARSET') ?: 'utf8mb4';

try {
    $dsn = "mysql:host=$host;dbname=$dbname;charset=$charset";
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::MYSQL_ATTR_MULTI_STATEMENTS => true,
    ];
    $pdo = new PDO($dsn, $username, $password, $options);
    echo "✓ Connected to database '$dbname' successfully.\n\n";

    $pdo->exec("SET FOREIGN_KEY_CHECKS = 0;");

    $filesToImport = [
        'Schema' => __DIR__ . '/database/dump_schema.sql',
        'Seed Data' => __DIR__ . '/database/seed_data.sql',
        'Permissions' => __DIR__ . '/database/migrations/001_add_permissions_system.sql',
    ];

    foreach ($filesToImport as $label => $filePath) {
        if (!file_exists($filePath)) {
            echo "⚠ File not found for $label: $filePath\n";
            continue;
        }

        echo "Importing $label (" . basename($filePath) . ")...\n";
        $sql = file_get_contents($filePath);
        if (trim($sql) === '') {
            echo "  (Empty file, skipping)\n";
            continue;
        }

        // Remove EVENT definition if any as it contains compound statements
        $sql = preg_replace('/\/\*!50106 DROP EVENT.*?END \*\//s', '', $sql);
        $sql = preg_replace('/^\s*DELIMITER\s+.*$/m', '', $sql);
        $sql = str_replace(';;', ';', $sql);
        $sql = str_replace('utf8mb4_0900_ai_ci', 'utf8mb4_unicode_ci', $sql);

        $pdo->exec($sql);
        echo "✓ $label imported successfully!\n\n";
    }

    $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");

    // Print table summary
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    echo "=== Summary: " . count($tables) . " tables in database ===\n";
    foreach ($tables as $tbl) {
        $count = $pdo->query("SELECT COUNT(*) FROM `$tbl`")->fetchColumn();
        echo sprintf(" - %-30s : %d rows\n", $tbl, $count);
    }

    echo "\n=== Database setup completed successfully! ===\n";
} catch (Exception $e) {
    echo "\n✗ Error during import: " . $e->getMessage() . "\n";
    exit(1);
}
