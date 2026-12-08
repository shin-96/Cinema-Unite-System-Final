<?php

class ChatController
{
    public function chat()
    {
        $input = json_decode(file_get_contents('php://input'), true);
        $message = $input['message'] ?? '';

        if (empty($message)) {
            Response::error('Message is required', 400);
        }

        // Lấy danh sách phim từ CSDL (tất cả các trạng thái)
        require_once __DIR__ . '/../models/Movie.php';
        $movieModel = new Movie();
        $allMovies = $movieModel->getAll([], 1, 50);
        $moviesStr = '';
        if (isset($allMovies) && is_array($allMovies)) {
            $nowShowing = [];
            $comingSoon = [];
            foreach ($allMovies as $movie) {
                if (isset($movie['title']) && isset($movie['status'])) {
                    $movieInfo = $movie['title'];
                    if (isset($movie['avg_rating']) && $movie['avg_rating'] > 0) {
                        $ratingStr = number_format($movie['avg_rating'], 1);
                        $count = $movie['review_count'] ?? 0;
                        $movieInfo .= " ($ratingStr sao/$count đánh giá)";
                    } else {
                        $movieInfo .= " (Chưa có đánh giá)";
                    }
                    if ($movie['status'] === 'Now Showing') {
                        $nowShowing[] = $movieInfo;
                    } else if ($movie['status'] === 'Coming Soon') {
                        $comingSoon[] = $movieInfo;
                    } else {
                        $nowShowing[] = $movieInfo;
                    }
                }
            }
            $moviesStr = "- Đang chiếu: " . (empty($nowShowing) ? 'Chưa có' : implode(', ', $nowShowing)) . ".\n";
            $moviesStr .= "- Sắp chiếu: " . (empty($comingSoon) ? 'Chưa có' : implode(', ', $comingSoon)) . ".";
        } else {
            $moviesStr = '- Các phim: Đang cập nhật';
        }

        // Lấy danh sách bắp nước từ CSDL
        require_once __DIR__ . '/../models/Concession.php';
        $concessionModel = new Concession();
        $concessionsData = $concessionModel->getAll();
        $concessionList = [];
        if (isset($concessionsData) && is_array($concessionsData)) {
            foreach ($concessionsData as $c) {
                if (isset($c['name']) && isset($c['price'])) {
                    $concessionList[] = $c['name'] . ' (' . number_format($c['price'], 0, ',', '.') . 'đ)';
                }
            }
        }
        $concessionsStr = empty($concessionList) ? 'Đang cập nhật' : implode(', ', $concessionList);

        // Lấy danh sách Khuyến mãi/Voucher
        require_once __DIR__ . '/../models/Promotion.php';
        $promotionModel = new Promotion();
        $promotionsData = $promotionModel->getAll(['active' => true]);
        $promotionsList = [];
        if (isset($promotionsData) && is_array($promotionsData)) {
            foreach ($promotionsData as $p) {
                if (isset($p['code']) && isset($p['description'])) {
                    $promoText = "- Voucher " . $p['code'] . ": " . $p['description'];
                    if (isset($p['discount_amount']) && $p['discount_amount'] > 0) {
                        $promoText .= " (Giảm " . (strpos($p['discount_type'], 'PERCENT') !== false ? floatval($p['discount_amount']) . '%' : number_format($p['discount_amount'], 0, ',', '.') . 'đ') . ")";
                    }
                    $promotionsList[] = $promoText;
                }
            }
        }
        $promotionsStr = empty($promotionsList) ? 'Hiện không có khuyến mãi nào.' : implode("\n", $promotionsList);

        // Lấy danh sách Rạp chiếu
        require_once __DIR__ . '/../models/Cinema.php';
        $cinemaModel = new Cinema();
        $cinemasData = $cinemaModel->getAll();
        $cinemasList = [];
        if (isset($cinemasData) && is_array($cinemasData)) {
            foreach ($cinemasData as $c) {
                if (isset($c['name']) && isset($c['address'])) {
                    $cinemasList[] = "- " . $c['name'] . ": " . $c['address'];
                }
            }
        }
        $cinemasStr = empty($cinemasList) ? 'Đang cập nhật' : implode("\n", $cinemasList);

        // Lấy lịch chiếu hôm nay
        require_once __DIR__ . '/../models/Showtime.php';
        $showtimeModel = new Showtime();
        $todayShowtimesData = $showtimeModel->getAll(['date' => date('Y-m-d')], 1, 100);
        $scheduleText = "Lịch chiếu hôm nay (" . date('d/m/Y') . "):\n";
        $hasSchedule = false;

        if (isset($todayShowtimesData) && is_array($todayShowtimesData)) {
            $schedule = [];
            foreach ($todayShowtimesData as $show) {
                if (!isset($show['cinema_name']) || !isset($show['movie_title']) || !isset($show['start_time']))
                    continue;
                $cinema = $show['cinema_name'];
                $movie = $show['movie_title'];
                $time = date('H:i', strtotime($show['start_time']));
                if (!isset($schedule[$cinema]))
                    $schedule[$cinema] = [];
                if (!isset($schedule[$cinema][$movie]))
                    $schedule[$cinema][$movie] = [];
                $schedule[$cinema][$movie][] = $time;
            }

            foreach ($schedule as $cinema => $movies) {
                $scheduleText .= "- Rạp $cinema:\n";
                foreach ($movies as $movie => $times) {
                    sort($times);
                    $scheduleText .= "  + Phim $movie: " . implode(', ', array_unique($times)) . "\n";
                }
                $hasSchedule = true;
            }
        }
        if (!$hasSchedule) {
            $scheduleText .= "Hiện chưa có lịch chiếu nào cho hôm nay.";
        }

        // Lấy API Key từ .env hoặc dùng mặc định
        $apiKey = getenv('GEMINI_API_KEY') ?: 'YOUR_GEMINI_API_KEY_HERE';
        $url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=' . $apiKey;

        // System prompt để định hình tính cách AI
        $systemInstruction = "Bạn là Galaxy Fox, trợ lý ảo thông minh và thân thiện của rạp chiếu phim Galaxy Cinema. 
Nhiệm vụ của bạn là tư vấn cho khách hàng về lịch chiếu, giá vé, bắp nước và các chương trình khuyến mãi.
Thông tin về rạp:
$moviesStr
$scheduleText
Danh sách các rạp hiện có:
$cinemasStr
Khuyến mãi và Voucher hiện có:
$promotionsStr
- Giá vé: 65.000đ - 120.000đ tùy ghế.
- Bắp nước và đồ ăn: $concessionsStr.
Quy tắc: Luôn thân thiện, ngắn gọn và có kèm emoji. Nếu khách hỏi lịch chiếu, khuyến mãi, voucher, cụm rạp hay đánh giá phim, hãy dùng dữ liệu thực tế được cung cấp ở trên để trả lời trực tiếp một cách đầy đủ, tuyệt đối không bắt khách tự lên web/app xem nữa. Không bịa đặt thông tin.";

        $data = [
            'system_instruction' => [
                'parts' => [
                    ['text' => $systemInstruction]
                ]
            ],
            'contents' => [
                ['parts' => [['text' => $message]]]
            ]
        ];

        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));

        // Tắt verify SSL nếu chạy ở localhost bị lỗi chứng chỉ (XAMPP thường bị)
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $result = json_decode($response, true);

        if ($httpCode === 200 && isset($result['candidates'][0]['content']['parts'][0]['text'])) {
            Response::success(['reply' => $result['candidates'][0]['content']['parts'][0]['text']]);
        } else {
            $errorMsg = $result['error']['message'] ?? 'Failed to get response from Gemini API';
            Response::error($errorMsg, 500);
        }
    }
}
