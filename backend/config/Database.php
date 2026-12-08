<?php

/**
 * Database Configuration
 */
class Database
{
    private static $instance = null;
    private $connection;

    // Database credentials
    private $host;
    private $db_name;
    private $username;
    private $password;
    private $charset;

    private function __construct()
    {
        if (class_exists('Env')) {
            Env::load(dirname(__DIR__) . '/.env');
        } elseif (file_exists(__DIR__ . '/Env.php')) {
            require_once __DIR__ . '/Env.php';
            Env::load(dirname(__DIR__) . '/.env');
        }

        $this->host = $this->getEnvValue('DB_HOST', 'localhost');
        $this->db_name = $this->getEnvValue('DB_NAME', 'galaxy_cinema');
        $this->username = $this->getEnvValue('DB_USERNAME', 'root');
        $this->password = $this->getEnvValue('DB_PASSWORD', '');
        $this->charset = $this->getEnvValue('DB_CHARSET', 'utf8mb4');

        $dsn = "mysql:host={$this->host};dbname={$this->db_name};charset={$this->charset}";
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];

        try {
            $this->connection = new PDO($dsn, $this->username, $this->password, $options);
        } catch (PDOException $e) {
            if ($this->password !== '') {
                try {
                    $this->connection = new PDO($dsn, $this->username, '', $options);
                } catch (PDOException $e2) {
                    die(json_encode([
                        'success' => false,
                        'message' => 'Database Connection Error: ' . $e2->getMessage()
                    ]));
                }
            } else {
                die(json_encode([
                    'success' => false,
                    'message' => 'Database Connection Error: ' . $e->getMessage()
                ]));
            }
        }
    }

    public static function getInstance()
    {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getConnection()
    {
        return $this->connection;
    }

    // Prevent cloning
    private function __clone() {}

    // Prevent unserialization
    public function __wakeup()
    {
        throw new Exception("Cannot unserialize singleton");
    }

    private function getEnvValue($key, $default = null)
    {
        $value = getenv($key);
        if ($value !== false) {
            return $value;
        }

        if (isset($_ENV[$key])) {
            return $_ENV[$key];
        }

        if (isset($_SERVER[$key])) {
            return $_SERVER[$key];
        }

        return $default;
    }
}
