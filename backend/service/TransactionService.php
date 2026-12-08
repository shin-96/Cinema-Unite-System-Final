<?php
/**
 * Transaction Service
 */
class TransactionService
{
    private $transactionModel;
    private $bookingModel;

    public function __construct($db)
    {
        $this->transactionModel = new Transaction($db);
        $this->bookingModel = new Booking($db);
    }

    public function getBookingById($bookingId)
    {
        return $this->bookingModel->getById((int) $bookingId);
    }

    public function getTransactionByBooking($bookingId)
    {
        return $this->transactionModel->getByBooking((int) $bookingId);
    }

    public function createTransactionForBooking($booking, $method, $amount)
    {
        if ($booking['status'] !== 'Pending') {
            throw new Exception('Booking is not in pending status', 400);
        }

        $existing = $this->transactionModel->getByBooking((int) $booking['id']);
        if ($existing && $existing['status'] === 'Success') {
            throw new Exception('Booking already paid', 400);
        }

        return $this->transactionModel->create((int) $booking['id'], $method, (float) $amount);
    }

    public function getHistory($userId, $page, $limit)
    {
        $transactions = $this->transactionModel->getByUser((int) $userId, $page, $limit);
        $total = $this->transactionModel->countByUser((int) $userId);

        return [$transactions, $total];
    }

    public function processGatewayVerification($gateway, $data)
    {
        if ($gateway !== 'Momo' && $gateway !== 'VNPay') {
            throw new Exception('Unsupported gateway for verification', 400);
        }

        if ($gateway === 'Momo' && !PaymentService::verifyMomoPayment($data)) {
            error_log('MoMo verify failed. Keys=' . implode(',', array_keys((array)$data)) . ' orderId=' . (string)($data['orderId'] ?? ''));
            throw new Exception('MoMo signature verification failed', 400);
        }

        if ($gateway === 'VNPay' && !PaymentService::verifyVNPayPayment($data)) {
            throw new Exception('VNPay signature verification failed', 400);
        }

        $transactionCode = $data['transaction_code']
            ?? $data['orderId']
            ?? $data['vnp_TxnRef']
            ?? null;

        if (!$transactionCode) {
            throw new Exception('Transaction code is required for verification', 422);
        }

        $transaction = $this->transactionModel->getByTransactionCode($transactionCode);
        if (!$transaction) {
            throw new Exception('Transaction not found', 404);
        }

        $status = $data['status'] ?? $data['resultCode'] ?? $data['vnp_ResponseCode'] ?? null;
        $isSuccess = $this->isSuccessStatus($gateway, $status);
        $newStatus = $isSuccess ? 'Success' : 'Failed';

        $this->transactionModel->updateStatus($transaction['transaction_code'], $newStatus);

        if ($isSuccess) {
            $this->bookingModel->confirm((int) $transaction['booking_id']);
        }

        // Notify frontend in realtime. Any push failure must not break payment verification.
        PusherService::triggerPaymentStatus(
            (int) $transaction['booking_id'],
            $transaction['transaction_code'],
            $newStatus,
            $gateway
        );

        return [
            'transaction_code' => $transaction['transaction_code'],
            'booking_id' => (int) $transaction['booking_id'],
            'status' => $newStatus,
            'gateway' => $gateway,
        ];
    }

    /**
     * Xác nhận thủ công giao dịch (dùng cho VietQR demo flow).
     * Bỏ qua chữ ký cổng thanh toán — chỉ dùng trong môi trường sandbox/demo.
     */
    public function manualConfirmTransaction($transactionCode)
    {
        $transaction = $this->transactionModel->getByTransactionCode($transactionCode);
        if (!$transaction) {
            throw new Exception('Transaction not found', 404);
        }

        if ($transaction['status'] === 'Success') {
            // Đã thành công rồi, trả về luôn
            return [
                'transaction_code' => $transaction['transaction_code'],
                'booking_id' => (int) $transaction['booking_id'],
                'status' => 'Success',
                'gateway' => $transaction['payment_method'] ?? 'VNPay',
            ];
        }

        $this->bookingModel->confirm((int) $transaction['booking_id']);
        $this->transactionModel->updateStatus($transaction['transaction_code'], 'Success');

        PusherService::triggerPaymentStatus(
            (int) $transaction['booking_id'],
            $transaction['transaction_code'],
            'Success',
            $transaction['payment_method'] ?? 'VNPay'
        );

        return [
            'transaction_code' => $transaction['transaction_code'],
            'booking_id' => (int) $transaction['booking_id'],
            'status' => 'Success',
            'gateway' => $transaction['payment_method'] ?? 'VNPay',
        ];
    }

    /**
     * Giả lập phản hồi VNPay trong môi trường sandbox phục vụ kiểm thử nội bộ.
     */
    public function simulateVNPayTransaction($bookingId, $outcome)
    {
        if (!PaymentService::isVNPaySandbox()) {
            throw new Exception('VNPay simulation is only available in sandbox mode', 403);
        }

        $transaction = $this->transactionModel->getByBooking((int) $bookingId);
        if (!$transaction) {
            throw new Exception('Transaction not found', 404);
        }
        if (($transaction['payment_method'] ?? '') !== 'VNPay') {
            throw new Exception('Only VNPay transactions can be simulated here', 422);
        }
        if (!in_array($outcome, ['success', 'failed'], true)) {
            throw new Exception('Simulation outcome must be success or failed', 422);
        }
        if (($transaction['status'] ?? '') === 'Success' && $outcome === 'failed') {
            throw new Exception('A successful transaction cannot be changed to failed', 409);
        }

        $newStatus = $outcome === 'success' ? 'Success' : 'Failed';
        $this->transactionModel->updateStatus($transaction['transaction_code'], $newStatus);

        if ($outcome === 'success') {
            $booking = $this->bookingModel->getById((int) $transaction['booking_id']);
            if (($booking['status'] ?? '') !== 'Paid') {
                $this->bookingModel->confirm((int) $transaction['booking_id']);
            }
        } else {
            $booking = $this->bookingModel->getById((int) $transaction['booking_id']);
            if (($booking['status'] ?? '') === 'Pending') {
                $this->bookingModel->cancel((int) $transaction['booking_id']);
            }
        }

        PusherService::triggerPaymentStatus(
            (int) $transaction['booking_id'],
            $transaction['transaction_code'],
            $newStatus,
            'VNPay'
        );

        return [
            'transaction_code' => $transaction['transaction_code'],
            'booking_id' => (int) $transaction['booking_id'],
            'status' => $newStatus,
            'gateway' => 'VNPay',
            'simulated' => true,
        ];
    }

    /**
     * Xử lý webhook từ SePay khi có tiền chuyển đến (port logic từ
     * BankWebhookService của SportHub).
     * - Xác thực API key qua header Authorization.
     * - Đối soát mã giao dịch trong nội dung chuyển khoản + số tiền.
     * - Khớp thì đánh dấu transaction Success và confirm booking.
     * Các trường hợp không khớp (unmatched / amount_mismatch) vẫn trả về
     * thành công để SePay không retry vô hạn; chi tiết được ghi log.
     */
    public function processSepayWebhook($authorization, $event)
    {
        $verified = PaymentService::verifySepayWebhook($authorization, $event);
        $code = $verified['code'];

        if ($code === null) {
            error_log('SePay webhook: unmatched transfer, event_id=' . $verified['event_id']);
            return [
                'status' => 'unmatched',
                'transaction_code' => null,
            ];
        }

        $transaction = $this->transactionModel->getByTransactionCode($code);
        if (!$transaction) {
            error_log('SePay webhook: transaction not found for code=' . $code);
            return [
                'status' => 'unmatched',
                'transaction_code' => $code,
            ];
        }

        if (($transaction['payment_method'] ?? '') !== 'Sepay') {
            throw new Exception('Mã giao dịch không thuộc phương thức SePay', 422);
        }

        if ($transaction['status'] === 'Success') {
            // Webhook gửi lại — idempotent, không xử lý lần nữa.
            return [
                'status' => 'Success',
                'transaction_code' => $transaction['transaction_code'],
                'booking_id' => (int) $transaction['booking_id'],
                'duplicate' => true,
            ];
        }

        if ($transaction['status'] !== 'Pending') {
            throw new Exception('Giao dịch không ở trạng thái chờ thanh toán', 422);
        }

        if ((int) round((float) $transaction['amount']) !== (int) $verified['amount']) {
            error_log('SePay webhook: amount mismatch code=' . $code
                . ' expected=' . $transaction['amount']
                . ' received=' . $verified['amount']);
            return [
                'status' => 'amount_mismatch',
                'transaction_code' => $code,
            ];
        }

        $this->transactionModel->updateStatus($transaction['transaction_code'], 'Success');
        $this->bookingModel->confirm((int) $transaction['booking_id']);

        // Notify frontend in realtime. Any push failure must not break the webhook.
        PusherService::triggerPaymentStatus(
            (int) $transaction['booking_id'],
            $transaction['transaction_code'],
            'Success',
            'Sepay'
        );

        return [
            'status' => 'Success',
            'transaction_code' => $transaction['transaction_code'],
            'booking_id' => (int) $transaction['booking_id'],
        ];
    }

    /**
     * Giả lập phản hồi SePay trong môi trường test phục vụ kiểm thử nội bộ.
     */
    public function simulateSepayTransaction($bookingId, $outcome)
    {
        if (!PaymentService::isSepayTestMode()) {
            throw new Exception('SePay simulation is only available in test mode', 403);
        }

        $transaction = $this->transactionModel->getByBooking((int) $bookingId);
        if (!$transaction) {
            throw new Exception('Transaction not found', 404);
        }
        if (($transaction['payment_method'] ?? '') !== 'Sepay') {
            throw new Exception('Only SePay transactions can be simulated here', 422);
        }
        if (!in_array($outcome, ['success', 'failed'], true)) {
            throw new Exception('Simulation outcome must be success or failed', 422);
        }
        if (($transaction['status'] ?? '') === 'Success' && $outcome === 'failed') {
            throw new Exception('A successful transaction cannot be changed to failed', 409);
        }

        $newStatus = $outcome === 'success' ? 'Success' : 'Failed';
        $this->transactionModel->updateStatus($transaction['transaction_code'], $newStatus);

        if ($outcome === 'success') {
            $booking = $this->bookingModel->getById((int) $transaction['booking_id']);
            if (($booking['status'] ?? '') !== 'Paid') {
                $this->bookingModel->confirm((int) $transaction['booking_id']);
            }
        } else {
            $booking = $this->bookingModel->getById((int) $transaction['booking_id']);
            if (($booking['status'] ?? '') === 'Pending') {
                $this->bookingModel->cancel((int) $transaction['booking_id']);
            }
        }

        PusherService::triggerPaymentStatus(
            (int) $transaction['booking_id'],
            $transaction['transaction_code'],
            $newStatus,
            'Sepay'
        );

        return [
            'transaction_code' => $transaction['transaction_code'],
            'booking_id' => (int) $transaction['booking_id'],
            'status' => $newStatus,
            'gateway' => 'Sepay',
            'simulated' => true,
        ];
    }

    public function createPaymentForBooking($gateway, $booking, $options = [])
    {
        if ($booking['status'] !== 'Pending') {
            throw new Exception('Booking is not in pending status', 400);
        }

        $amount = $this->resolveBookingAmount($booking);
        if ($amount <= 0) {
            throw new Exception('Invalid booking amount', 400);
        }

        if ($gateway === 'Sepay' && !PaymentService::isSepayEnabled()) {
            throw new Exception('Phương thức thanh toán ngân hàng (SePay) chưa được bật', 503);
        }

        $transaction = $this->transactionModel->getByBooking((int) $booking['id']);
        if ($transaction && $transaction['status'] === 'Success') {
            throw new Exception('Booking already paid', 400);
        }

        // SePay dùng mã giao dịch 'SH...' làm transaction_code để webhook có thể
        // đối soát theo nội dung chuyển khoản (giống cách làm ở SportHub).
        $sepayRequestCode = ($gateway === 'Sepay') ? PaymentService::generateSepayRequestCode() : null;

        if (!$transaction || $transaction['status'] === 'Failed') {
            $transaction = $this->transactionModel->create((int) $booking['id'], $gateway, $amount, $sepayRequestCode);
        } else {
            // Transaction already Pending — generate a fresh transaction_code so VNPAY
            // receives a new vnp_TxnRef and doesn't reject it as a duplicate.
            if ($sepayRequestCode === null) {
                $prefix = strtoupper(preg_replace('/\s+/', '', $gateway));
                $newCode = $prefix . '-' . date('ymdHis') . '-' . substr(uniqid(), -6);
            } else {
                $newCode = $sepayRequestCode;
            }
            $this->transactionModel->updateTransactionCode($transaction['transaction_code'], $newCode);
            $transaction['transaction_code'] = $newCode;
        }

        $payload = $this->buildPaymentPayload(
            $gateway,
            (int) $booking['id'],
            $transaction['transaction_code'],
            $amount,
            $options
        );

        if ($gateway === 'Momo') {
            $momoPayment = PaymentService::createMoMoPayment(
                $payload['amount'],
                $payload['orderId'],
                $payload['orderInfo'],
                $payload['returnUrl'],
                $payload['notifyUrl']
            );

            // Refresh transaction details (include updated fields)
            $transaction = $this->transactionModel->getByBooking((int) $booking['id']);

            $response = ['transaction' => $transaction];
            if (!empty($momoPayment['pay_url'])) {
                $response['pay_url'] = $momoPayment['pay_url'];
            }
            if (!empty($momoPayment['qr_code_url'])) {
                $response['qr_code_url'] = $momoPayment['qr_code_url'];
            }

            return $response;
        }

        if ($gateway === 'VNPay' || $gateway === 'Visa') {
            $bankCode = ($gateway === 'Visa') ? 'VNBANK' : '';

            $payUrl = PaymentService::createVNPayPayment(
                $payload['amount'],
                $payload['orderId'],
                $payload['orderInfo'],
                $payload['returnUrl'],
                $payload['notifyUrl'] ?? null,
                $bankCode
            );

            // Refresh transaction details (include updated fields)
            $transaction = $this->transactionModel->getByBooking((int) $booking['id']);

            return [
                'transaction' => $transaction,
                'pay_url' => $payUrl,
            ];
        }

        if ($gateway === 'Sepay') {
            // Chuyển khoản ngân hàng qua VietQR (SePay). Frontend hiển thị mã QR
            // + thông tin chuyển khoản; SePay gọi webhook khi tiền đến.
            $sepay = PaymentService::createSepayPayment(
                $payload['amount'],
                $transaction['transaction_code']
            );

            // Refresh transaction details (include updated fields)
            $transaction = $this->transactionModel->getByBooking((int) $booking['id']);

            return [
                'transaction' => $transaction,
                'sepay' => $sepay,
            ];
        }

        throw new Exception('Unsupported payment gateway', 400);
    }

    private function isSuccessStatus($gateway, $status)
    {
        if ($gateway === 'Momo') {
            if ($status === 0 || $status === '0') {
                return true;
            }
        }
        if ($gateway === 'VNPay') {
            if ($status === '00') {
                return true;
            }
        }
        if (is_string($status)) {
            $normalized = strtolower(trim($status));
            return in_array($normalized, ['success', 'succeeded', 'paid', 'ok'], true);
        }
        return false;
    }

    private function buildPaymentPayload($gateway, $bookingId, $transactionCode, $amount, $options = [])
    {
        $baseUrl = $this->getBaseUrl();

        if ($gateway === 'Momo') {
            $isPos = !empty($options['is_pos']);
            $notifyUrl = getenv('MOMO_NOTIFY_URL') ?: ($baseUrl . '/index.php/api/transactions/momo/verify');
            // POS QR flow should not redirect customer phone to localhost/front-end dev URL.
            if ($isPos) {
                $returnUrl = getenv('MOMO_POS_RETURN_URL') ?: 'https://momo.vn/';
            } else {
                $returnUrl = getenv('MOMO_RETURN_URL') ?: $baseUrl;
            }
            return [
                'amount' => $amount,
                'orderId' => $transactionCode,
                'orderInfo' => 'Payment_for_booking_' . $bookingId,
                'returnUrl' => $returnUrl,
                'notifyUrl' => $notifyUrl,
            ];
        }

        if ($gateway === 'VNPay' || $gateway === 'Visa') {
            $frontendUrl = getenv('APP_URL') ?: $baseUrl;
            // Ensure VNPay redirects back to the backend verify endpoint via index.php for built-in server compatibility
            $returnUrl = $baseUrl . '/index.php/api/transactions/vnpay/verify';
            $notifyUrl = getenv('VNPAY_NOTIFY_URL') ?: ($baseUrl . '/index.php/api/transactions/vnpay/ipn');

            return [
                'amount' => $amount,
                'orderId' => $transactionCode,
                'orderInfo' => 'Payment_for_booking_' . $bookingId,
                'returnUrl' => $returnUrl,
                'notifyUrl' => $notifyUrl,
            ];
        }

        if ($gateway === 'Sepay') {
            // SePay không cần returnUrl/notifyUrl theo kiểu redirect; webhook được
            // cấu hình trên my.sepay.vn trỏ về /api/transactions/sepay/webhook.
            return [
                'amount' => $amount,
                'orderId' => $transactionCode,
                'orderInfo' => 'Payment_for_booking_' . $bookingId,
            ];
        }

        return [];
    }

    private function getBaseUrl()
    {
        $appUrl = getenv('APP_URL');
        if (!empty($appUrl)) {
            return rtrim($appUrl, '/');
        }

        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost:8000';
        return $scheme . '://' . $host;
    }

    private function resolveBookingAmount($booking)
    {
        $final = isset($booking['final_price']) ? (float) $booking['final_price'] : 0.0;
        if ($final > 0) {
            return (float) round($final);
        }

        $total = isset($booking['total_price']) ? (float) $booking['total_price'] : 0.0;
        return (float) round($total);
    }
}
