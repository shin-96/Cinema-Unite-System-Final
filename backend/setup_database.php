<?php
/**
 * Galaxy Cinema - Automated Database Setup
 */

header('Content-Type: text/plain; charset=utf-8');
echo "=================================================\n";
echo "   🎬 GALAXY CINEMA - DATABASE SETUP & SEED\n";
echo "=================================================\n\n";

require_once __DIR__ . '/config/Env.php';
Env::load(__DIR__ . '/.env');

$host = getenv('DB_HOST') ?: 'localhost';
$dbname = getenv('DB_NAME') ?: 'galaxy_cinema';
$username = getenv('DB_USERNAME') ?: getenv('DB_USER') ?: 'root';
$password = getenv('DB_PASSWORD') ?: '';
$charset = getenv('DB_CHARSET') ?: 'utf8mb4';

try {
    echo "1. Connecting to MySQL ($host:3306)...\n";
    $pdo = new PDO("mysql:host=$host;charset=$charset", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::MYSQL_ATTR_MULTI_STATEMENTS => true,
    ]);
    echo "✓ Connected successfully.\n\n";

    echo "2. Recreating database '$dbname'...\n";
    $pdo->exec("DROP DATABASE IF EXISTS `$dbname`");
    $pdo->exec("CREATE DATABASE `$dbname` CHARACTER SET $charset COLLATE {$charset}_unicode_ci");
    $pdo->exec("USE `$dbname`");
    echo "✓ Database '$dbname' created.\n\n";

    $pdo->exec("SET FOREIGN_KEY_CHECKS = 0;");

    // 3. Import Schema
    echo "3. Importing Schema (dump_schema.sql)...\n";
    $schemaFile = __DIR__ . '/database/dump_schema.sql';
    if (!file_exists($schemaFile)) {
        throw new Exception("File not found: $schemaFile");
    }
    $schemaSql = file_get_contents($schemaFile);
    // Cut off before Dumping events
    $eventsPos = strpos($schemaSql, '-- Dumping events');
    if ($eventsPos !== false) {
        $schemaSql = substr($schemaSql, 0, $eventsPos);
    }
    $pdo->exec($schemaSql);
    echo "✓ Schema imported successfully.\n\n";

    // 4. Import Seed Data
    echo "4. Importing Seed Data (seed_data.sql)...\n";
    $seedFile = __DIR__ . '/database/seed_data.sql';
    if (file_exists($seedFile)) {
        $seedSql = file_get_contents($seedFile);
        $pdo->exec($seedSql);
        echo "✓ Seed data imported successfully.\n\n";
    }

    // 5. Import Permissions System
    echo "5. Importing Permissions (001_add_permissions_system.sql)...\n";
    $permFile = __DIR__ . '/database/migrations/001_add_permissions_system.sql';
    if (file_exists($permFile)) {
        $permSql = file_get_contents($permFile);
        $pdo->exec($permSql);
        echo "✓ Permissions system imported successfully.\n\n";
    }

    // 6. Import Current Showtimes if available
    $showtimesFile = __DIR__ . '/database/migrations/seed_current_showtimes.sql';
    if (file_exists($showtimesFile)) {
        echo "6. Importing Showtimes for current dates (seed_current_showtimes.sql)...\n";
        $showtimesSql = file_get_contents($showtimesFile);
        $pdo->exec($showtimesSql);
        echo "✓ Showtimes updated.\n\n";
    }

    $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");

    // 7. Verify tables and data
    echo "=================================================\n";
    echo "   📊 SUMMARY OF DATABASE TABLES\n";
    echo "=================================================\n";
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    $totalRows = 0;
    foreach ($tables as $t) {
        $cnt = (int)$pdo->query("SELECT COUNT(*) FROM `$t`")->fetchColumn();
        $totalRows += $cnt;
        echo sprintf(" %-32s : %4d rows\n", $t, $cnt);
    }

    echo "\nTotal tables: " . count($tables) . " | Total records: $totalRows\n";
    echo "\n✅ ALL DONE! Database is completely ready to use!\n";

} catch (Exception $e) {
    echo "\n❌ ERROR: " . $e->getMessage() . "\n";
    exit(1);
}
