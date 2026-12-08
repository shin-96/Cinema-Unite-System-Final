<?php
/** Read-only/denied-request smoke tests against the running local API. */
if (PHP_SAPI !== 'cli') exit('CLI only');
require_once __DIR__ . '/../config/Env.php';
Env::load(__DIR__ . '/../.env');
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../config/Config.php';
require_once __DIR__ . '/../utils/JWT.php';
$db = Database::getInstance()->getConnection();
$users = $db->query("SELECT u.id, u.role_id, r.name FROM users u JOIN roles r ON r.id=u.role_id WHERE u.status='Active'")->fetchAll(PDO::FETCH_ASSOC);
$tokens = [];
foreach ($users as $u) $tokens[$u['name']] = JWT::encode(['user_id' => $u['id'], 'role_id' => $u['role_id'], 'role' => $u['name'], 'exp' => time()+120], Config::$jwt_secret);
function request($path, $role, $expected, $body = null) {
    global $tokens;
    if ($role && !isset($tokens[$role])) throw new RuntimeException("No $role test account");
    $ch = curl_init('http://localhost:8000/api/seat-incidents' . $path);
    $headers = ['Content-Type: application/json'];
    if ($role) $headers[] = 'Authorization: Bearer ' . $tokens[$role];
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10, CURLOPT_HTTPHEADER => $headers]);
    if ($body !== null) curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($body)]);
    $raw = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    $data = json_decode($raw, true);
    if ($status !== $expected || !is_array($data)) throw new RuntimeException("$role $path expected $expected, got $status: $raw");
    echo "PASS: " . ($role ?: 'Anonymous') . " $path -> $status\n";
    return $data['data'] ?? [];
}
request('', null, 401);
request('', 'Member', 403);
request('', 'Staff', 200);
request('', 'Admin', 200);
$halls = request('/halls', 'Staff', 200)['halls'];
if (!$halls) throw new RuntimeException('Assign the staff account to a cinema before smoke testing');
request('/halls/' . $halls[0]['id'] . '/seats', 'Staff', 200);
request('/99999999/review', 'Staff', 403, ['action' => 'approve']);
request('/99999999/review', 'Admin', 404, ['action' => 'approve']);
request('', 'Staff', 422, ['seat_id' => 1, 'description' => 'Never saved: confirmation missing']);
request('/99999999/review', 'Admin', 422, ['action' => 'reject', 'note' => '']);
echo "All HTTP checks passed; no reports or seats changed.\n";
