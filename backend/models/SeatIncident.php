<?php

/** A Broken seat is unavailable immediately; the incident records the approval stage. */
class SeatIncident
{
    private $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    private function query($sql, $params = [])
    {
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt;
    }

    public function getHalls($userId, $isAdmin)
    {
        return $this->query(
            "SELECT h.id, h.name, h.cinema_id, c.name AS cinema_name, h.total_seats,
                (SELECT COUNT(*) FROM seats s WHERE s.cinema_hall_id = h.id AND s.status = 'Active') AS active_seats
             FROM cinema_halls h JOIN cinemas c ON c.id = h.cinema_id
             WHERE " . ($isAdmin ? '1=1' : 'EXISTS (SELECT 1 FROM cinema_staff cs WHERE cs.cinema_id = h.cinema_id AND cs.user_id = ?)') .
            ' ORDER BY c.name, h.name', $isAdmin ? [] : [$userId]
        )->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getSeats($hallId, $userId, $isAdmin)
    {
        $hall = $this->query('SELECT * FROM cinema_halls WHERE id = ?', [$hallId])->fetch(PDO::FETCH_ASSOC);
        if (!$hall) throw new DomainException('Không tìm thấy phòng chiếu', 404);
        $this->checkCinema($hall['cinema_id'], $userId, $isAdmin);
        return $this->query(
            "SELECT s.id, s.row_code, s.number, s.status,
                (SELECT i.status FROM seat_incidents i WHERE i.seat_id = s.id
                 AND i.status IN ('Pending', 'Approved') ORDER BY i.id DESC LIMIT 1) AS incident_status
             FROM seats s WHERE s.cinema_hall_id = ? ORDER BY s.row_code, s.number", [$hallId]
        )->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getReports($userId, $isAdmin)
    {
        return $this->query(
            "SELECT i.*, s.row_code, s.number, h.id AS hall_id, h.name AS hall_name,
                c.name AS cinema_name, u.email AS reporter_email, reviewer.email AS reviewer_email,
                resolver.email AS resolver_email,
                (SELECT COUNT(*) FROM tickets t JOIN bookings b ON b.id = t.booking_id
                 JOIN showtimes st ON st.id = b.showtime_id
                 WHERE t.seat_id = s.id AND t.status IN ('SOLD', 'USED')
                   AND b.status IN ('Paid', 'Confirmed') AND st.end_time > NOW()) AS affected_tickets
             FROM seat_incidents i JOIN seats s ON s.id = i.seat_id
             JOIN cinema_halls h ON h.id = s.cinema_hall_id JOIN cinemas c ON c.id = h.cinema_id
             JOIN users u ON u.id = i.reported_by
             LEFT JOIN users reviewer ON reviewer.id = i.reviewed_by
             LEFT JOIN users resolver ON resolver.id = i.resolved_by
             WHERE " . ($isAdmin ? '1=1' : 'EXISTS (SELECT 1 FROM cinema_staff cs WHERE cs.cinema_id = h.cinema_id AND cs.user_id = ?)') .
            " ORDER BY FIELD(i.status, 'Pending', 'Approved', 'Rejected', 'Resolved'), i.id DESC",
            $isAdmin ? [] : [$userId]
        )->fetchAll(PDO::FETCH_ASSOC);
    }

    private function checkCinema($cinemaId, $userId, $isAdmin)
    {
        if (!$isAdmin && !$this->query('SELECT 1 FROM cinema_staff WHERE cinema_id = ? AND user_id = ?', [$cinemaId, $userId])->fetchColumn()) {
            throw new DomainException('Bạn chỉ được báo cáo ghế tại rạp được phân công', 403);
        }
    }

    private function validateText($text, $required = true)
    {
        if (!is_string($text) || ($required && trim($text) === '') || mb_strlen($text) > 2000) {
            throw new DomainException('Nội dung phải từ 1 đến 2000 ký tự', 422);
        }
        return trim($text);
    }

    // All incident/layout mutations serialize on the hall before locking seats.
    private function lockSeat($seatId)
    {
        $hallId = $this->query('SELECT cinema_hall_id FROM seats WHERE id = ?', [$seatId])->fetchColumn();
        if (!$hallId) throw new DomainException('Không tìm thấy ghế', 404);
        $hall = $this->query('SELECT * FROM cinema_halls WHERE id = ? FOR UPDATE', [$hallId])->fetch(PDO::FETCH_ASSOC);
        $seat = $this->query('SELECT * FROM seats WHERE id = ? FOR UPDATE', [$seatId])->fetch(PDO::FETCH_ASSOC);
        if (!$hall || !$seat) throw new DomainException('Không tìm thấy ghế', 404);
        return [$hall, $seat];
    }

    private function notify($title, $message, $audience, $actor, $recipient = null)
    {
        $this->query("INSERT INTO notifications
            (title, message, type, target_audience, target_user_id, status, sent_at, is_active, created_by)
            VALUES (?, ?, 'SYSTEM', ?, ?, 'SENT', NOW(), 1, ?)",
            [$title, $message, $audience, $recipient, $actor]);
    }

    public function report($seatId, $userId, $description, $isAdmin = false)
    {
        $description = $this->validateText($description);
        $this->db->beginTransaction();
        try {
            [$hall, $seat] = $this->lockSeat($seatId);
            $this->checkCinema($hall['cinema_id'], $userId, $isAdmin);
            if ($seat['status'] !== 'Active') throw new DomainException('Ghế đã bị khóa hoặc không sử dụng', 409);
            if ($this->query("SELECT id FROM seat_incidents WHERE seat_id = ? AND status IN ('Pending','Approved')", [$seatId])->fetchColumn()) {
                throw new DomainException('Ghế đã có báo cáo chưa xử lý xong', 409);
            }
            $this->query('INSERT INTO seat_incidents (seat_id, reported_by, description) VALUES (?, ?, ?)', [$seatId, $userId, $description]);
            $id = (int)$this->db->lastInsertId();
            $this->query("UPDATE seats SET status = 'Broken' WHERE id = ?", [$seatId]);
            $this->query('DELETE FROM seat_holds WHERE seat_id = ?', [$seatId]);
            $this->notify('Báo cáo ghế hỏng #' . $id,
                "Ghế {$seat['row_code']}{$seat['number']} — {$hall['name']} đã khóa tạm. Xem mục Sự cố ghế để duyệt.", 'ADMIN', $userId);
            $this->db->commit();
            return $id;
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function review($id, $adminId, $action, $note = '')
    {
        if (!in_array($action, ['approve', 'reject', 'resolve'], true)) throw new DomainException('Thao tác không hợp lệ', 422);
        $note = $this->validateText($note, $action !== 'approve');
        $this->db->beginTransaction();
        try {
            $seatId = $this->query('SELECT seat_id FROM seat_incidents WHERE id = ?', [$id])->fetchColumn();
            if (!$seatId) throw new DomainException('Không tìm thấy báo cáo', 404);
            [$hall, $seat] = $this->lockSeat($seatId);
            $report = $this->query('SELECT * FROM seat_incidents WHERE id = ? FOR UPDATE', [$id])->fetch(PDO::FETCH_ASSOC);
            $expected = $action === 'resolve' ? 'Approved' : 'Pending';
            if ($report['status'] !== $expected || $seat['status'] !== 'Broken') {
                throw new DomainException('Báo cáo đã được xử lý hoặc trạng thái ghế đã thay đổi. Vui lòng tải lại.', 409);
            }
            $status = ['approve' => 'Approved', 'reject' => 'Rejected', 'resolve' => 'Resolved'][$action];
            if ($action === 'resolve') {
                $this->query('UPDATE seat_incidents SET status = ?, resolved_by = ?, resolution_note = ?, resolved_at = NOW() WHERE id = ?', [$status, $adminId, $note, $id]);
            } else {
                $this->query('UPDATE seat_incidents SET status = ?, reviewed_by = ?, review_note = ?, reviewed_at = NOW() WHERE id = ?', [$status, $adminId, $note, $id]);
            }
            if ($action === 'approve') {
                if ((int)$hall['total_seats'] < 1) throw new DomainException('Sức chứa phòng không hợp lệ, cần kiểm tra lại', 409);
                $this->query('UPDATE cinema_halls SET total_seats = total_seats - 1 WHERE id = ?', [$hall['id']]);
            } else {
                $this->query("UPDATE seats SET status = 'Active' WHERE id = ?", [$seatId]);
                if ($action === 'resolve') $this->query('UPDATE cinema_halls SET total_seats = total_seats + 1 WHERE id = ?', [$hall['id']]);
            }
            $label = ['approve' => 'đã được duyệt, ghế khóa chính thức', 'reject' => 'bị từ chối, ghế đã mở lại', 'resolve' => 'đã sửa xong, ghế đã mở lại'][$action];
            $this->notify('Cập nhật sự cố ghế #' . $id, "Báo cáo #$id $label.", 'STAFF', $adminId, $report['reported_by']);
            $this->db->commit();
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}
