<?php
/** Integration tests against a disposable database; existing application data is never modified. */
if (PHP_SAPI !== 'cli') exit('CLI only');
require_once __DIR__ . '/../config/Env.php';
Env::load(__DIR__ . '/../.env');
require_once __DIR__ . '/../models/SeatIncident.php';
require_once __DIR__ . '/../models/Booking.php';
require_once __DIR__ . '/../models/SeatHold.php';
require_once __DIR__ . '/../models/Seat.php';
require_once __DIR__ . '/../models/CinemaHall.php';

$options = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false];
$host = getenv('DB_HOST') ?: '127.0.0.1';
$source = getenv('DB_NAME') ?: 'galaxy_cinema';
if (!preg_match('/^[a-zA-Z0-9_]+$/', $source)) throw new RuntimeException('Invalid source database name');
$db = new PDO("mysql:host=$host;dbname=$source;charset=utf8mb4", getenv('DB_USERNAME') ?: 'root', getenv('DB_PASSWORD') ?: '', $options);
$testDb = 'cinema_incident_test_' . bin2hex(random_bytes(6));
$db->exec("CREATE DATABASE `$testDb` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
$checks = 0;
function check($condition, $message) {
    global $checks;
    if (!$condition) throw new RuntimeException('FAIL: ' . $message);
    $checks++;
    echo "PASS: $message\n";
}
function fails($callback, $code, $message) {
    try { $callback(); } catch (DomainException $e) { check($e->getCode() === $code, $message); return; }
    throw new RuntimeException('Expected rejection: ' . $message);
}

try {
    $tables = $db->query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'")->fetchAll(PDO::FETCH_COLUMN);
    foreach ($tables as $table) {
        if (!preg_match('/^[a-zA-Z0-9_]+$/', $table)) throw new RuntimeException('Invalid table name');
        $db->exec("CREATE TABLE `$testDb`.`$table` LIKE `$source`.`$table`");
    }
    $db->exec("USE `$testDb`");
    $db->exec("INSERT INTO users (id,email,password_hash,role_id) VALUES (1,'staff@test.local','test',3),(2,'admin@test.local','test',5),(3,'other@test.local','test',3)");
    $db->exec("INSERT INTO cinemas (id,name,address) VALUES (1,'Test Cinema','Test'),(2,'Other Cinema','Test')");
    $db->exec("INSERT INTO cinema_halls (id,cinema_id,name,total_seats) VALUES (1,1,'Test Hall',3),(2,2,'Other Hall',1)");
    $db->exec("INSERT INTO cinema_staff (cinema_id,user_id) VALUES (1,1),(2,3)");
    $db->exec("INSERT INTO seat_types (id,name,price_multiplier) VALUES (1,'Standard',1)");
    $db->exec("INSERT INTO seats (id,cinema_hall_id,row_code,number,seat_type_id) VALUES (1,1,'A',1,1),(2,1,'A',2,1),(3,1,'A',3,1),(4,2,'A',1,1)");
    $db->exec("INSERT INTO movies (id,title,duration_minutes,age_rating,origin) VALUES (1,'Test Movie',90,'P','Vietnam')");
    $db->exec("INSERT INTO showtimes (id,movie_id,cinema_hall_id,start_time,end_time) VALUES (1,1,1,DATE_ADD(NOW(),INTERVAL 1 DAY),DATE_ADD(NOW(),INTERVAL 26 HOUR))");
    $db->exec("INSERT INTO bookings (id,user_id,showtime_id,booking_code,total_price,final_price,status) VALUES (1,1,1,'TEST_PENDING',90000,90000,'Pending'),(2,1,1,'TEST_PAID',90000,90000,'Paid')");
    $db->exec("INSERT INTO tickets (booking_id,seat_id,price,ticket_code,status) VALUES (1,1,90000,'TEST_PENDING','HOLDING'),(2,1,90000,'TEST_PAID','SOLD')");
    $db->exec("INSERT INTO seat_holds (showtime_id,seat_id,user_id,expires_at) VALUES (1,1,1,DATE_ADD(NOW(),INTERVAL 5 MINUTE))");
    $model = new SeatIncident($db);
    $capacity = fn() => (int)$db->query('SELECT total_seats FROM cinema_halls WHERE id=1')->fetchColumn();
    $seatStatus = fn() => $db->query('SELECT status FROM seats WHERE id=1')->fetchColumn();
    check(count($model->getHalls(1, false)) === 1, 'Staff sees assigned cinema only');
    check(count($model->getHalls(2, true)) === 2, 'Admin sees all halls');
    fails(fn() => $model->getSeats(2, 1, false), 403, 'Cannot read another cinema seat map');
    fails(fn() => $model->report(4, 1, 'Broken'), 403, 'Cannot report another cinema');
    fails(fn() => $model->report(1, 1, '   '), 422, 'Blank description rejected');
    fails(fn() => $model->report(1, 1, str_repeat('a', 2001)), 422, 'Oversized description rejected');
    fails(fn() => $model->report(99999, 1, 'Broken'), 404, 'Missing seat rejected');
    $id = $model->report(1, 1, 'Broken armrest');
    check($seatStatus() === 'Broken' && $capacity() === 3, 'Pending report blocks seat without decrementing approved capacity');
    check((int)$db->query('SELECT COUNT(*) FROM seat_holds')->fetchColumn() === 0, 'Existing click holds released');
    $holds = new SeatHold($db);
    check(!$holds->holdSeat(1, 1, 1), 'Cannot click-hold broken seat');
    check(!$holds->holdSeat(1, 4, 1), 'Cannot click-hold seat from different hall');
    check($holds->holdSeat(1, 2, 1), 'Unrelated active seat can still be held');
    $seats = new Seat($db);
    check(!$seats->replaceLayout(1, []), 'Layout cannot overwrite an unresolved incident');
    $halls = new CinemaHall($db);
    check(!$halls->update(1, ['total_seats' => 100]), 'Direct hall edit cannot bypass incident capacity');
    check($capacity() === 3, 'Blocked hall edit preserves capacity');
    check((int)$db->query("SELECT COUNT(*) FROM notifications WHERE target_audience='ADMIN'")->fetchColumn() === 1, 'Admin notified');
    check(count($model->getReports(3, false)) === 0, 'Other cinema cannot see report');
    check((int)$model->getReports(2, true)[0]['affected_tickets'] === 1, 'Sold tickets surfaced for manual handling');
    check($db->query("SELECT status FROM tickets WHERE ticket_code='TEST_PAID'")->fetchColumn() === 'SOLD', 'Sold ticket preserved');
    fails(fn() => $model->report(1, 1, 'Duplicate'), 409, 'Duplicate pending report rejected');
    $booking = new Booking($db);
    try { $booking->create(1, 1, [1]); throw new RuntimeException('Unexpected booking'); }
    catch (Exception $e) { check(strpos($e->getMessage(), 'Ghế không hợp lệ') !== false, 'Booking cannot reserve broken seat'); }
    try { $booking->confirm(1); throw new RuntimeException('Unexpected confirmation'); }
    catch (Exception $e) { check(strpos($e->getMessage(), 'Ghế đang bị khóa') !== false, 'Existing pending booking cannot sell broken seat'); }
    check($db->query('SELECT status FROM bookings WHERE id=1')->fetchColumn() === 'Pending', 'Failed confirmation rolls back');
    fails(fn() => $model->review($id, 2, 'resolve', 'Fixed'), 409, 'Cannot resolve unapproved report');
    $model->review($id, 2, 'approve');
    check($capacity() === 2 && $seatStatus() === 'Broken', 'Approval decrements capacity exactly one and keeps seat locked');
    fails(fn() => $model->review($id, 2, 'approve'), 409, 'Repeated approval rejected');
    check($capacity() === 2, 'Repeated approval never double-decrements');
    fails(fn() => $model->review($id, 2, 'reject', 'No'), 409, 'Cannot reject approved incident');
    fails(fn() => $model->review($id, 2, 'resolve', ''), 422, 'Repair requires a note');
    $model->review($id, 2, 'resolve', 'Replaced armrest');
    check($capacity() === 3 && $seatStatus() === 'Active', 'Repair reopens seat and restores capacity');
    fails(fn() => $model->review($id, 2, 'resolve', 'Again'), 409, 'Repeated repair rejected');
    $id2 = $model->report(1, 1, 'Second incident');
    fails(fn() => $model->review($id2, 2, 'reject', ' '), 422, 'Rejection requires a reason');
    $model->review($id2, 2, 'reject', 'Seat checked and working');
    check($capacity() === 3 && $seatStatus() === 'Active', 'Rejection restores seat without changing capacity');
    check(count($model->getReports(1, false)) === 2, 'Audit history retained after reopening');
    $first = $model->report(1, 1, 'Broken again');
    $second = $model->report(2, 1, 'Second seat broken');
    $model->review($first, 2, 'approve'); $model->review($second, 2, 'approve');
    check($capacity() === 1, 'Two approved seats reduce capacity by two');
    $model->review($first, 2, 'resolve', 'Fixed'); $model->review($second, 2, 'resolve', 'Fixed');
    check($capacity() === 3, 'Repairing both restores original capacity');
    check((int)$db->query("SELECT COUNT(*) FROM notifications WHERE target_user_id=1")->fetchColumn() === 7, 'Review notifications target reporting staff');
    // A notification failure must not leave an invisible lock behind.
    $db->exec('DROP TABLE notifications');
    try { $model->report(3, 1, 'Notification failure'); throw new RuntimeException('Expected SQL failure'); }
    catch (PDOException $e) { check($db->query('SELECT status FROM seats WHERE id=3')->fetchColumn() === 'Active', 'Failed transaction rolls back seat lock'); }
    check((int)$db->query('SELECT COUNT(*) FROM seat_incidents WHERE seat_id=3')->fetchColumn() === 0, 'Failed transaction rolls back incident');
    echo "All $checks checks passed.\n";
} finally {
    if ($db->inTransaction()) $db->rollBack();
    if (preg_match('/^cinema_incident_test_[a-f0-9]{12}$/', $testDb)) $db->exec("DROP DATABASE `$testDb`");
}
