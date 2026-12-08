<?php
require_once __DIR__ . '/../config/Database.php';

/**
 * Seat Model
 * Quản lý ghế ngồi
 * Phụ trách: SƠN
 */
class Seat
{
    private $db;
    private $table = 'seats';

    public function __construct($db = null)
    {
        $this->db = $db ?? Database::getInstance()->getConnection();
    }

    /**
     * Lấy danh sách ghế theo hall
     * @param int $hallId
     * @return array
     */
    public function getByHallId($hallId)
    {
        try {
            $sql = "SELECT s.*, st.name as seat_type_name, st.price_multiplier
                    FROM {$this->table} s
                    JOIN seat_types st ON s.seat_type_id = st.id
                    WHERE s.cinema_hall_id = :hall_id
                    ORDER BY s.row_code ASC, s.number ASC";

            $stmt = $this->db->prepare($sql);
            $stmt->bindParam(':hall_id', $hallId, PDO::PARAM_INT);
            $stmt->execute();

            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            error_log("Seat getByHallId Error: " . $e->getMessage());
            return [];
        }
    }

    /**
     * Lấy chi tiết ghế theo ID
     * @param int $id
     * @return array|null
     */
    public function getById($id)
    {
        try {
            $sql = "SELECT s.*, 
                           st.name as seat_type_name, 
                           st.price_multiplier,
                           ch.name as hall_name,
                           c.name as cinema_name
                    FROM {$this->table} s
                    JOIN seat_types st ON s.seat_type_id = st.id
                    JOIN cinema_halls ch ON s.cinema_hall_id = ch.id
                    JOIN cinemas c ON ch.cinema_id = c.id
                    WHERE s.id = :id";

            $stmt = $this->db->prepare($sql);
            $stmt->bindParam(':id', $id, PDO::PARAM_INT);
            $stmt->execute();

            $result = $stmt->fetch(PDO::FETCH_ASSOC);
            return $result ?: null;
        } catch (PDOException $e) {
            error_log("Seat getById Error: " . $e->getMessage());
            return null;
        }
    }

    /**
     * Tạo nhiều ghế cùng lúc
     * @param int $hallId
     * @param array $rows - ['A', 'B', 'C', ...]
     * @param int $seatsPerRow
     * @param int $seatTypeId - default seat type
     * @return int - số ghế đã tạo
     */
    public function createBatch($hallId, $rows, $seatsPerRow, $seatTypeId = 1)
    {
        try {
            $this->db->beginTransaction();

            $sql = "INSERT INTO {$this->table} (cinema_hall_id, row_code, number, seat_type_id, status) 
                    VALUES (:hall_id, :row_code, :number, :seat_type_id, 'Active')";
            $stmt = $this->db->prepare($sql);

            $count = 0;
            foreach ($rows as $row) {
                for ($i = 1; $i <= $seatsPerRow; $i++) {
                    $stmt->execute([
                        ':hall_id' => $hallId,
                        ':row_code' => $row,
                        ':number' => $i,
                        ':seat_type_id' => $seatTypeId
                    ]);
                    $count++;
                }
            }

            // Cập nhật total_seats của hall
            $updateSql = "UPDATE cinema_halls SET total_seats = :total WHERE id = :hall_id";
            $updateStmt = $this->db->prepare($updateSql);
            $updateStmt->execute([':total' => $count, ':hall_id' => $hallId]);

            $this->db->commit();
            return $count;
        } catch (PDOException $e) {
            $this->db->rollBack();
            error_log("Seat createBatch Error: " . $e->getMessage());
            return 0;
        }
    }

    /**
     * Lấy trạng thái ghế cho một suất chiếu cụ thể
     * @param int $seatId
     * @param int $showtimeId
     * @return string - 'Available', 'HOLDING', 'SOLD', 'USED'
     */
    public function getSeatStatus($seatId, $showtimeId)
    {
        try {
            // Check if seat is sold (paid booking)
            $sql = "SELECT t.status
                    FROM tickets t
                    JOIN bookings b ON t.booking_id = b.id
                    WHERE t.seat_id = :seat_id 
                    AND b.showtime_id = :showtime_id
                    AND b.status IN ('Paid', 'Confirmed')
                    AND t.status IN ('SOLD', 'USED')
                    ORDER BY t.created_at DESC
                    LIMIT 1";

            $stmt = $this->db->prepare($sql);
            $stmt->bindParam(':seat_id', $seatId, PDO::PARAM_INT);
            $stmt->bindParam(':showtime_id', $showtimeId, PDO::PARAM_INT);
            $stmt->execute();

            $result = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($result) {
                return 'SOLD';
            }

            // Check if seat is being held via booking (pending booking with active hold)
            $sql = "SELECT t.status
                    FROM tickets t
                    JOIN bookings b ON t.booking_id = b.id
                    WHERE t.seat_id = :seat_id 
                    AND b.showtime_id = :showtime_id
                    AND b.status = 'Pending'
                    AND t.status = 'HOLDING'
                    AND (t.hold_expires_at IS NULL OR t.hold_expires_at > NOW())
                    ORDER BY t.created_at DESC
                    LIMIT 1";

            $stmt = $this->db->prepare($sql);
            $stmt->bindParam(':seat_id', $seatId, PDO::PARAM_INT);
            $stmt->bindParam(':showtime_id', $showtimeId, PDO::PARAM_INT);
            $stmt->execute();

            $result = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($result) {
                return 'HOLDING';
            }

            // Check if seat is being held via click-hold (seat_holds table)
            $sql = "SELECT user_id FROM seat_holds
                    WHERE showtime_id = :showtime_id AND seat_id = :seat_id AND expires_at > NOW()
                    LIMIT 1";

            $stmt = $this->db->prepare($sql);
            $stmt->bindParam(':seat_id', $seatId, PDO::PARAM_INT);
            $stmt->bindParam(':showtime_id', $showtimeId, PDO::PARAM_INT);
            $stmt->execute();

            $result = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($result) {
                return 'HOLDING';
            }

            return 'Available';
        } catch (PDOException $e) {
            error_log("Seat getSeatStatus Error: " . $e->getMessage());
            return 'Available';
        }
    }

    /**
     * Thay thế toàn bộ layout ghế của một hall
     * - Giữ nguyên ghế cũ nếu đã có ticket lịch sử (chuyển thành Inactive nếu ngoài layout mới)
     * - Xóa ghế cũ nếu chưa từng có ticket
     * - Upsert toàn bộ ghế trong layout mới
     * - Cập nhật total_seats = COUNT(Active seats)
     */
    public function replaceLayout($hallId, $seats)
    {
        try {
            $this->db->beginTransaction();
            $lock = $this->db->prepare('SELECT id FROM cinema_halls WHERE id = ? FOR UPDATE');
            $lock->execute([$hallId]);
            $incidents = $this->db->prepare("SELECT COUNT(*) FROM seat_incidents i JOIN seats s ON s.id = i.seat_id
                WHERE s.cinema_hall_id = ? AND i.status IN ('Pending', 'Approved')");
            $incidents->execute([$hallId]);
            if ((int)$incidents->fetchColumn() > 0) {
                throw new RuntimeException('Cần xử lý xong sự cố ghế trước khi sửa sơ đồ phòng');
            }
            $hasUpcomingShowtimes = !$this->canDeleteSeats($hallId);

            // 1. Lấy danh sách tất cả các ghế hiện có của phòng trong database
            $stmtExisting = $this->db->prepare("SELECT id, row_code, number FROM {$this->table} WHERE cinema_hall_id = :hall_id");
            $stmtExisting->execute([':hall_id' => $hallId]);
            $existingSeats = $stmtExisting->fetchAll(PDO::FETCH_ASSOC);

            // 2. Tạo tập hợp key của layout mới: "ROW-NUMBER"
            $newLayoutKeys = [];
            foreach ($seats as $s) {
                $key = $s['row_code'] . '-' . (int)$s['number'];
                $newLayoutKeys[$key] = true;
            }

            // 3. Xử lý các ghế cũ không còn nằm trong layout mới
            $stmtCheckTicket = $this->db->prepare("SELECT COUNT(*) FROM tickets WHERE seat_id = :seat_id");
            $stmtDeleteSeat = $this->db->prepare("DELETE FROM {$this->table} WHERE id = :seat_id");
            $stmtDeactivateSeat = $this->db->prepare("UPDATE {$this->table} SET status = 'Inactive' WHERE id = :seat_id");

            foreach ($existingSeats as $exSeat) {
                $exKey = $exSeat['row_code'] . '-' . (int)$exSeat['number'];
                if (!isset($newLayoutKeys[$exKey])) {
                    // Ghế cũ này đã bị loại bỏ khỏi layout mới (ví dụ do thu nhỏ grid)
                    $stmtCheckTicket->execute([':seat_id' => $exSeat['id']]);
                    $ticketCount = (int) $stmtCheckTicket->fetchColumn();

                    if ($ticketCount > 0) {
                        // Đã có vé lịch sử: KHÔNG ĐƯỢC XÓA, chuyển status = 'Inactive' để bảo toàn dữ liệu
                        $stmtDeactivateSeat->execute([':seat_id' => $exSeat['id']]);
                    } else {
                        // Chưa từng có vé: xóa an toàn khỏi database
                        $stmtDeleteSeat->execute([':seat_id' => $exSeat['id']]);
                    }
                }
            }

            // 4. Upsert toàn bộ ghế trong layout mới
            $insertSql = "INSERT INTO {$this->table} (cinema_hall_id, row_code, number, seat_type_id, status) 
                          VALUES (:hall_id, :row_code, :number, :seat_type_id, :status)
                          ON DUPLICATE KEY UPDATE seat_type_id = VALUES(seat_type_id), status = VALUES(status)";
            $insertStmt = $this->db->prepare($insertSql);

            foreach ($seats as $s) {
                $statusVal = isset($s['status']) ? $s['status'] : 'Active';
                $validStatuses = ['Active', 'Broken', 'Inactive'];
                if (!in_array($statusVal, $validStatuses, true)) {
                    $statusVal = 'Active';
                }

                $insertStmt->execute([
                    ':hall_id' => $hallId,
                    ':row_code' => (string) $s['row_code'],
                    ':number' => (int) $s['number'],
                    ':seat_type_id' => (int) $s['seat_type_id'],
                    ':status' => $statusVal
                ]);
            }

            // 5. Cập nhật total_seats trong cinema_halls (chỉ tính các ghế có status = 'Active')
            $stmtCount = $this->db->prepare("SELECT COUNT(*) FROM {$this->table} WHERE cinema_hall_id = :hall_id AND status = 'Active'");
            $stmtCount->execute([':hall_id' => $hallId]);
            $activeCount = (int) $stmtCount->fetchColumn();

            $updateHallSql = "UPDATE cinema_halls SET total_seats = :total WHERE id = :hall_id";
            $updateHallStmt = $this->db->prepare($updateHallSql);
            $updateHallStmt->execute([':total' => $activeCount, ':hall_id' => $hallId]);

            $this->db->commit();
            return true;
        } catch (Exception $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            error_log("Seat replaceLayout Error: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Kiểm tra xem có thể xóa/thay đổi ghế của hall không
     */
    public function hasFutureShowtimeBindings($hallId)
    {
        try {
            $sql = "SELECT COUNT(*) as total
                    FROM showtimes
                    WHERE cinema_hall_id = :hall_id
                      AND start_time >= NOW()";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([':hall_id' => $hallId]);

            $result = $stmt->fetch(PDO::FETCH_ASSOC);
            return ((int) ($result['total'] ?? 0)) > 0;
        } catch (PDOException $e) {
            error_log("Seat hasFutureShowtimeBindings Error: " . $e->getMessage());
            return true;
        }
    }

    /**
     * Kiểm tra xem có thể xóa/thay đổi ghế của hall không
     */
    public function canDeleteSeats($hallId)
    {
        try {
            // Preserve seat IDs referenced by incident history.
            $incidents = $this->db->prepare('SELECT COUNT(*) FROM seat_incidents i JOIN seats s ON s.id = i.seat_id WHERE s.cinema_hall_id = ?');
            $incidents->execute([$hallId]);
            if ((int)$incidents->fetchColumn() > 0) return false;
            // Kiểm tra suất chiếu sắp tới
            $sql = "SELECT COUNT(*) FROM showtimes WHERE cinema_hall_id = :hall_id AND start_time > NOW()";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([':hall_id' => $hallId]);
            if ($stmt->fetchColumn() > 0) return false;

            // Kiểm tra tickets đã tồn tại tham chiếu đến ghế của hall này
            $sql2 = "SELECT COUNT(*) FROM tickets t JOIN seats s ON t.seat_id = s.id WHERE s.cinema_hall_id = :hall_id";
            $stmt2 = $this->db->prepare($sql2);
            $stmt2->execute([':hall_id' => $hallId]);
            return $stmt2->fetchColumn() == 0;
        } catch (PDOException $e) {
            error_log("Seat canDeleteSeats Error: " . $e->getMessage());
            return false;
        }
    }
}
