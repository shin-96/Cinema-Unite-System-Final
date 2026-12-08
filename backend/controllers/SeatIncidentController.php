<?php

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../core/Response.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class SeatIncidentController
{
    private $db;
    private const SEAT_ISSUES = ['Ghế gãy / lỏng', 'Cơ cấu ngả hỏng', 'Rách đệm / bẩn', 'Khay để ly hỏng', 'Ghế đôi gặp sự cố', 'Khác về ghế'];
    private const HALL_ISSUES = ['Màn hình chiếu', 'Âm thanh phòng chiếu', 'Điều hòa / thông gió', 'Đèn phòng chiếu', 'Vệ sinh / cơ sở vật chất', 'Khác trong phòng'];

    public function __construct() { $this->db = Database::getInstance()->getConnection(); }
    private function userId(): int { return (int) ($_REQUEST['auth_user_id'] ?? 0); }
    private function role(): string { return (string) ($_REQUEST['auth_user_role'] ?? ''); }
    private function input(): array { return json_decode(file_get_contents('php://input'), true) ?: []; }

    private function cinemaIdForUser(): ?int
    {
        if ($this->role() === 'Admin') return null;
        $sql = $this->role() === 'Manager'
            ? 'SELECT id FROM cinemas WHERE manager_id = :user_id LIMIT 1'
            : 'SELECT cinema_id AS id FROM cinema_staff WHERE user_id = :user_id LIMIT 1';
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':user_id' => $this->userId()]);
        $cinemaId = $stmt->fetchColumn();
        return $cinemaId === false ? null : (int) $cinemaId;
    }

    private function ensureHallAccess(int $hallId): array
    {
        $stmt = $this->db->prepare(
            'SELECT ch.id, ch.name AS hall_name, c.id AS cinema_id, c.name AS cinema_name
             FROM cinema_halls ch JOIN cinemas c ON c.id = ch.cinema_id
             WHERE ch.id = :hall_id LIMIT 1'
        );
        $stmt->execute([':hall_id' => $hallId]);
        $hall = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$hall) Response::notFound('Không tìm thấy phòng chiếu');
        $cinemaId = $this->cinemaIdForUser();
        if ($cinemaId !== null && (int) $hall['cinema_id'] !== $cinemaId) {
            Response::forbidden('Bạn chỉ được báo cáo sự cố tại rạp đang làm việc');
        }
        return $hall;
    }

    public function options()
    {
        AuthMiddleware::requireStaff();
        $cinemaId = $this->cinemaIdForUser();
        if ($this->role() !== 'Admin' && !$cinemaId) return Response::error('Tài khoản chưa được phân công vào rạp', 409);

        $where = $cinemaId ? 'WHERE c.id = :cinema_id' : '';
        $sql = "SELECT c.id AS cinema_id, c.name AS cinema_name, ch.id AS hall_id, ch.name AS hall_name,
                       s.id, s.row_code, s.number, s.status, s.seat_type_id, st.name AS seat_type_name
                FROM seats s
                JOIN seat_types st ON st.id = s.seat_type_id
                JOIN cinema_halls ch ON ch.id = s.cinema_hall_id
                JOIN cinemas c ON c.id = ch.cinema_id
                $where ORDER BY c.name, ch.name, s.row_code, s.number";
        $stmt = $this->db->prepare($sql);
        $stmt->execute($cinemaId ? [':cinema_id' => $cinemaId] : []);
        return Response::success(['seats' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    public function index()
    {
        AuthMiddleware::requireStaff();
        $params = [];
        $conditions = [];
        $cinemaId = $this->cinemaIdForUser();
        if ($cinemaId !== null) { $conditions[] = 'c.id = :cinema_id'; $params[':cinema_id'] = $cinemaId; }
        if (!empty($_GET['status']) && in_array($_GET['status'], ['Pending', 'Confirmed', 'Rejected', 'Resolved'], true)) {
            $conditions[] = 'si.status = :status'; $params[':status'] = $_GET['status'];
        }
        if ($this->role() === 'Staff') { $conditions[] = 'si.reported_by = :reported_by'; $params[':reported_by'] = $this->userId(); }
        $where = $conditions ? 'WHERE ' . implode(' AND ', $conditions) : '';
        $sql = "SELECT si.*, ch.name AS hall_name, c.id AS cinema_id, c.name AS cinema_name,
                       COALESCE(up.full_name, u.email) AS reporter_name,
                       COALESCE(rp.full_name, ru.email) AS reviewer_name,
                       COALESCE(xp.full_name, xu.email) AS resolver_name,
                       (SELECT GROUP_CONCAT(CONCAT(s.row_code, s.number) ORDER BY s.row_code, s.number SEPARATOR ', ')
                          FROM seat_incident_seats sis JOIN seats s ON s.id = sis.seat_id WHERE sis.incident_id = si.id) AS seat_codes,
                       (SELECT GROUP_CONCAT(sis.seat_id ORDER BY sis.seat_id)
                          FROM seat_incident_seats sis WHERE sis.incident_id = si.id) AS seat_ids
                FROM seat_incidents si
                JOIN cinema_halls ch ON ch.id = si.cinema_hall_id
                JOIN cinemas c ON c.id = ch.cinema_id
                JOIN users u ON u.id = si.reported_by
                LEFT JOIN user_profiles up ON up.user_id = u.id
                LEFT JOIN users ru ON ru.id = si.reviewed_by LEFT JOIN user_profiles rp ON rp.user_id = ru.id
                LEFT JOIN users xu ON xu.id = si.resolved_by LEFT JOIN user_profiles xp ON xp.user_id = xu.id
                $where ORDER BY FIELD(si.status, 'Pending', 'Confirmed', 'Resolved', 'Rejected'), si.created_at DESC";
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $stats = ['pending' => 0, 'confirmed' => 0, 'resolved' => 0, 'rejected' => 0];
        foreach ($items as $item) { $key = strtolower($item['status']); $stats[$key] = ($stats[$key] ?? 0) + 1; }
        return Response::success(['items' => $items, 'stats' => $stats]);
    }

    public function create()
    {
        AuthMiddleware::requireStaff();
        $data = $this->input();
        $hallId = (int) ($data['hall_id'] ?? 0);
        $scope = ($data['scope'] ?? 'Seat') === 'Hall' ? 'Hall' : 'Seat';
        $issueType = trim((string) ($data['issue_type'] ?? ''));
        $description = trim((string) ($data['description'] ?? ''));
        $seatIds = array_values(array_unique(array_filter(array_map('intval', $data['seat_ids'] ?? []))));
        $validIssues = $scope === 'Seat' ? self::SEAT_ISSUES : self::HALL_ISSUES;
        if (!$hallId || !in_array($issueType, $validIssues, true) || mb_strlen($description) < 5) {
            return Response::validationError([], 'Vui lòng chọn phòng, đúng loại sự cố và nhập mô tả ít nhất 5 ký tự');
        }
        if ($scope === 'Seat' && !$seatIds) return Response::validationError([], 'Vui lòng chọn ít nhất một ghế gặp sự cố');
        if (count($seatIds) > 50) return Response::validationError([], 'Mỗi báo cáo được chọn tối đa 50 ghế');
        $hall = $this->ensureHallAccess($hallId);

        try {
            $this->db->beginTransaction();
            $lockedSeats = [];
            if ($scope === 'Seat') {
                $placeholders = implode(',', array_fill(0, count($seatIds), '?'));
                $lock = $this->db->prepare("SELECT id, status, cinema_hall_id FROM seats WHERE id IN ($placeholders) FOR UPDATE");
                $lock->execute($seatIds);
                $lockedSeats = $lock->fetchAll(PDO::FETCH_ASSOC);
                if (count($lockedSeats) !== count($seatIds)) {
                    $this->db->rollBack(); return Response::error('Có ghế không còn tồn tại, vui lòng tải lại sơ đồ', 409);
                }
                foreach ($lockedSeats as $seat) {
                    if ((int) $seat['cinema_hall_id'] !== $hallId || $seat['status'] !== 'Active') {
                        $this->db->rollBack(); return Response::error('Có ghế không thuộc phòng này hoặc đã bị khóa', 409);
                    }
                }
            }

            $insert = $this->db->prepare(
                "INSERT INTO seat_incidents (seat_id, cinema_hall_id, scope, reported_by, issue_type, description, status)
                 VALUES (:seat_id, :hall_id, :scope, :reported_by, :issue_type, :description, 'Pending')"
            );
            $insert->execute([':seat_id' => $seatIds[0] ?? null, ':hall_id' => $hallId, ':scope' => $scope,
                ':reported_by' => $this->userId(), ':issue_type' => mb_substr($issueType, 0, 50), ':description' => $description]);
            $incidentId = (int) $this->db->lastInsertId();
            if ($lockedSeats) {
                $link = $this->db->prepare('INSERT INTO seat_incident_seats (incident_id, seat_id, previous_status) VALUES (?, ?, ?)');
                $lockSeat = $this->db->prepare("UPDATE seats SET status = 'Broken' WHERE id = ?");
                foreach ($lockedSeats as $seat) { $link->execute([$incidentId, $seat['id'], $seat['status']]); $lockSeat->execute([$seat['id']]); }
            }
            $this->db->commit();
            $message = $scope === 'Seat' ? 'Đã gửi báo cáo. Các ghế được khóa tạm thời chờ admin xác nhận' : 'Đã gửi báo cáo sự cố phòng chiếu cho admin';
            return Response::created(['id' => $incidentId, 'hall' => $hall, 'seat_ids' => $seatIds], $message);
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) $this->db->rollBack();
            error_log('Seat incident create error: ' . $e->getMessage());
            return Response::serverError('Không thể gửi báo cáo sự cố');
        }
    }

    private function adminTransition(int $id, string $action)
    {
        AuthMiddleware::requireAdmin();
        $note = trim((string) ($this->input()['admin_note'] ?? ''));
        if ($action === 'reject' && $note === '') {
            return Response::error('Vui lòng nhập lý do từ chối báo cáo.', 422);
        }
        $transitions = ['confirm' => ['from' => 'Pending', 'to' => 'Confirmed'], 'reject' => ['from' => 'Pending', 'to' => 'Rejected'], 'resolve' => ['from' => 'Confirmed', 'to' => 'Resolved']];
        $transition = $transitions[$action];
        try {
            $this->db->beginTransaction();
            $stmt = $this->db->prepare('SELECT id, status, scope FROM seat_incidents WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $id]);
            $incident = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$incident) { $this->db->rollBack(); return Response::notFound('Không tìm thấy báo cáo sự cố'); }
            if ($incident['status'] !== $transition['from']) { $this->db->rollBack(); return Response::error('Trạng thái báo cáo đã thay đổi, vui lòng tải lại', 409); }

            $sql = $action === 'resolve'
                ? "UPDATE seat_incidents SET status = 'Resolved', admin_note = :note, resolved_by = :user_id, resolved_at = NOW() WHERE id = :id"
                : 'UPDATE seat_incidents SET status = :status, admin_note = :note, reviewed_by = :user_id, reviewed_at = NOW() WHERE id = :id';
            $params = [':note' => $note === '' ? null : $note, ':user_id' => $this->userId(), ':id' => $id];
            if ($action !== 'resolve') $params[':status'] = $transition['to'];
            $this->db->prepare($sql)->execute($params);
            if ($incident['scope'] === 'Seat') {
                $seatSql = ($action === 'reject' || $action === 'resolve')
                    ? 'UPDATE seats s JOIN seat_incident_seats sis ON sis.seat_id = s.id SET s.status = sis.previous_status WHERE sis.incident_id = :id'
                    : "UPDATE seats s JOIN seat_incident_seats sis ON sis.seat_id = s.id SET s.status = 'Broken' WHERE sis.incident_id = :id";
                $this->db->prepare($seatSql)->execute([':id' => $id]);
            }
            $this->db->commit();
            $messages = ['confirm' => 'Đã xác nhận sự cố và khóa chính thức các ghế liên quan', 'reject' => 'Đã từ chối báo cáo và khôi phục trạng thái ghế', 'resolve' => 'Đã xác nhận sửa xong và khôi phục trạng thái ghế'];
            return Response::success(['id' => $id, 'status' => $transition['to']], $messages[$action]);
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) $this->db->rollBack();
            error_log('Seat incident transition error: ' . $e->getMessage());
            return Response::serverError('Không thể cập nhật báo cáo sự cố');
        }
    }

    public function confirm($id) { return $this->adminTransition((int) $id, 'confirm'); }
    public function reject($id) { return $this->adminTransition((int) $id, 'reject'); }
    public function resolve($id) { return $this->adminTransition((int) $id, 'resolve'); }
}
