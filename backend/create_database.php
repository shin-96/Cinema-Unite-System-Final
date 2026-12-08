<?php
/**
 * Script to create database if not exists
 */

echo "=== Galaxy Cinema - Create Database ===\n\n";

// Load environment
require_once __DIR__ . '/config/Env.php';
Env::load(__DIR__ . '/.env');

$host = getenv('DB_HOST') ?: 'localhost';
$dbname = getenv('DB_NAME') ?: 'galaxy_cinema';
$username = getenv('DB_USERNAME') ?: getenv('DB_USER') ?: 'root';
$password = getenv('DB_PASSWORD') ?: '';
$charset = getenv('DB_CHARSET') ?: 'utf8mb4';

echo "Connecting to MySQL server...\n";
echo "Host: $host\n";
echo "Username: $username\n";
echo "Database: $dbname\n\n";

try {
    // Connect without database name to create it
    $dsn = "mysql:host=$host;charset=$charset";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    
    $pdo = new PDO($dsn, $username, $password, $options);
    echo "✓ Connected to MySQL server successfully!\n\n";
    
    // Create database
    $sql = "CREATE DATABASE IF NOT EXISTS `$dbname` CHARACTER SET $charset COLLATE {$charset}_unicode_ci";
    $pdo->exec($sql);
    echo "✓ Database '$dbname' created/verified successfully!\n\n";
    
    // Test connection to the database
    $dsn = "mysql:host=$host;dbname=$dbname;charset=$charset";
    $pdo = new PDO($dsn, $username, $password, $options);
    echo "✓ Successfully connected to database '$dbname'!\n\n";
    
    // Check if tables exist
    $stmt = $pdo->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    if (count($tables) > 0) {
        echo "Found " . count($tables) . " tables in database:\n";
        foreach ($tables as $table) {
            echo "  - $table\n";
        }
    } else {
        echo "⚠ Database is empty. You need to import schema from:\n";
        echo "  backend/database/dump_schema.sql\n\n";
        echo "To import, run:\n";
        echo "  php import_schema.php\n";
    }
    
    echo "\n=== Done! ===\n";
    
} catch (PDOException $e) {
    echo "✗ Error: " . $e->getMessage() . "\n";
    echo "\nPlease check:\n";
    echo "1. MySQL is running in XAMPP\n";
    echo "2. Username/password in .env file is correct\n";
    echo "3. MySQL port is 3306 (default)\n";
    exit(1);
}
