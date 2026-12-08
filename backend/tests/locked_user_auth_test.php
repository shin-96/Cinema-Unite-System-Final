<?php
// Isolated middleware test: no application database or account is modified.
class Database {
    public static $status = 'Active';
    public static function getInstance() { return new self(); }
    public function getConnection() { return new self(); }
    public function prepare($sql) { return new self(); }
    public function execute($params) {}
    public function fetchColumn() { return self::$status; }
}
class Response {
    public static function forbidden($message) { throw new RuntimeException($message, 403); }
    public static function unauthorized($message) { throw new RuntimeException($message, 401); }
}
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
$check = new ReflectionMethod(AuthMiddleware::class, 'assertActiveUser');
$check->setAccessible(true);
$check->invoke(null, 1);
foreach (['Banned' => 403, 'Inactive' => 403, 'missing' => 401] as $status => $expected) {
    Database::$status = $status === 'missing' ? false : $status;
    try { $check->invoke(null, 1); throw new RuntimeException('Inactive account accepted'); }
    catch (RuntimeException $e) { if ($e->getCode() !== $expected) throw $e; }
}
echo "4 locked user authentication checks passed.\n";
