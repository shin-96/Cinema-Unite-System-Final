<?php
/**
 * Payment Service
 */

class PaymentService
{
    public static function isVNPaySandbox()
    {
        try {
            $url = strtolower((string) self::requiredConfig('VNP_URL'));
            $host = parse_url($url, PHP_URL_HOST) ?: '';
            return strpos($host, 'sandbox.') !== false || strpos($host, 'test.') !== false;
        } catch (Exception $e) {
            return false;
        }
    }

    public static function createMoMoPayment($amount, $orderId, $orderInfo, $returnUrl, $notifyUrl)
    {
        $amount = (int) round($amount);
        $endpoint = 'https://test-payment.momo.vn/v2/gateway/api/create';

        $partnerCode = self::requiredConfig('MOMO_PARTNER_CODE');
        $accessKey   = self::requiredConfig('MOMO_ACCESS_KEY');
        $secretKey   = self::requiredConfig('MOMO_SECRET_KEY');

        $requestId = uniqid();
        // captureWallet returns qrCodeUrl for QR-based flow.
        $requestType = 'captureWallet';
        $extraData = '';

        $raw = "accessKey=$accessKey"
            . "&amount=$amount"
            . "&extraData=$extraData"
            . "&ipnUrl=$notifyUrl"
            . "&orderId=$orderId"
            . "&orderInfo=$orderInfo"
            . "&partnerCode=$partnerCode"
            . "&redirectUrl=$returnUrl"
            . "&requestId=$requestId"
            . "&requestType=$requestType";

        $signature = hash_hmac('sha256', $raw, $secretKey);

        $payload = [
            'partnerCode' => $partnerCode,
            'accessKey'   => $accessKey,
            'requestId'   => $requestId,
            'amount'      => $amount,
            'orderId'     => $orderId,
            'orderInfo'   => $orderInfo,
            'redirectUrl' => $returnUrl,
            'ipnUrl'      => $notifyUrl,
            'requestType' => $requestType,
            'extraData'   => $extraData,
            'signature'   => $signature
        ];

        $response = self::postJson($endpoint, $payload);
        if (!is_array($response)) {
            throw new Exception('MoMo response is invalid', 502);
        }
        if (!empty($response['qrCodeUrl']) || !empty($response['payUrl'])) {
            return [
                'pay_url' => $response['payUrl'] ?? null,
                'qr_code_url' => $response['qrCodeUrl'] ?? null,
            ];
        }

        $message = $response['message'] ?? 'MoMo did not return payment url';
        throw new Exception('MoMo error: ' . $message, 502);
    }

    private static function postJson($url, $data)
    {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
            CURLOPT_POSTFIELDS     => json_encode($data)
        ]);

        $result = curl_exec($ch);
        if ($result === false) {
            $error = curl_error($ch);
            curl_close($ch);
            throw new Exception('Payment gateway request failed: ' . $error, 502);
        }
        curl_close($ch);

        return json_decode($result, true);
    }
    public static function createVNPayPayment($amount, $orderId, $orderInfo, $returnUrl, $notifyUrl = null, $bankCode = null)
    {
        $amount = (int) round($amount);
        $tmnCode = self::requiredConfig('VNP_TMNCODE');
        $hashSecret = self::requiredConfig('VNP_HASH_SECRET');
        $vnpUrl = self::requiredConfig('VNP_URL');

        $timeZone = new DateTimeZone('Asia/Ho_Chi_Minh');
        $now = new DateTime('now', $timeZone);
        $expire = new DateTime('+15 minutes', $timeZone);

        $params = [
            'vnp_Version'   => '2.1.0',
            'vnp_Command'   => 'pay',
            'vnp_TmnCode'   => $tmnCode,
            'vnp_Amount'    => (string) intval(round($amount * 100)),
            'vnp_CurrCode'  => 'VND',
            'vnp_TxnRef'    => $orderId,
            'vnp_OrderInfo' => $orderInfo,
            'vnp_OrderType' => 'other',
            'vnp_Locale'    => 'vn',
            'vnp_ReturnUrl' => $returnUrl,
            'vnp_IpAddr'    => self::getClientIp(),
            'vnp_CreateDate'=> $now->format('YmdHis'),
            'vnp_ExpireDate'=> $expire->format('YmdHis')
        ];

        if (!empty($bankCode)) {
            $params['vnp_BankCode'] = $bankCode;
        }

        // Sort params and build two strings: hashing and URL query must both be urlencoded according to VNPay v2.1.0
        ksort($params);

        $hashDataArr = [];
        $queryArr = [];
        foreach ($params as $key => $value) {
            if ($value === null || $value === '') {
                continue;
            }
            // rawurlencode encodes spaces as %20 (RFC 3986) — VNPAY requires %20, not +
            $encodedKey   = rawurlencode($key);
            $encodedValue = rawurlencode($value);
            $hashDataArr[] = $encodedKey . '=' . $encodedValue;
            $queryArr[]    = $encodedKey . '=' . $encodedValue;
        }

        $hashData = implode('&', $hashDataArr);
        $query = implode('&', $queryArr);

        $secureHash = hash_hmac('sha512', $hashData, $hashSecret);

        return $vnpUrl . '?' . $query . '&vnp_SecureHash=' . $secureHash;
    }

    private static function getClientIp()
    {
        $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
        if (strpos($ip, ':') !== false || $ip === '127.0.0.1') {
            $ip = '13.111.12.3'; // Use a valid public IP format for VNPay Sandbox
        }
        return $ip;
    }

    private static function requiredConfig($key)
    {
        if (defined($key)) {
            return constant($key);
        }

        $value = getenv($key);
        if ($value !== false && $value !== '') {
            return trim($value);
        }

        if (isset($_ENV[$key]) && $_ENV[$key] !== '') {
            return trim($_ENV[$key]);
        }

        throw new Exception('Missing payment config: ' . $key, 500);
    }

    public static function verifyMomoPayment($data) {
        $secretKey = self::requiredConfig('MOMO_SECRET_KEY');
        $accessKey = self::requiredConfig('MOMO_ACCESS_KEY');
        $requiredFields = [
            'amount', 'message', 'orderId', 'orderInfo',
            'orderType', 'partnerCode', 'requestId', 'responseTime',
            'resultCode', 'transId', 'signature'
        ];

        foreach ($requiredFields as $field) {
            if (!array_key_exists($field, $data)) {
                error_log('MoMo verify missing field: ' . $field);
                return false;
            }
        }

        // MoMo IPN signature must include accessKey and payType when payType exists in payload.
        $raw = "accessKey=" . $accessKey
            . "&amount=" . $data['amount']
            . "&extraData=" . ($data['extraData'] ?? "")
            . "&message=" . $data['message']
            . "&orderId=" . $data['orderId']
            . "&orderInfo=" . $data['orderInfo']
            . "&orderType=" . $data['orderType']
            . "&partnerCode=" . $data['partnerCode']
            . "&payType=" . ($data['payType'] ?? "")
            . "&requestId=" . $data['requestId']
            . "&responseTime=" . $data['responseTime']
            . "&resultCode=" . $data['resultCode']
            . "&transId=" . $data['transId'];

        $signature = hash_hmac('sha256', $raw, $secretKey);
        $isValid = hash_equals($signature, (string)$data['signature']);
        if (!$isValid) {
            error_log('MoMo signature verification failed for orderId=' . (string)($data['orderId'] ?? ''));
        }

        return $isValid;
    }

    public static function verifyVNPayPayment($data) {
        $hashSecret = self::requiredConfig('VNP_HASH_SECRET');
        $secureHash = $data['vnp_SecureHash'] ?? null;

        if (empty($secureHash)) {
            error_log('VNPay: missing vnp_SecureHash');
            return false;
        }

        $params = $data;
        unset($params['vnp_SecureHash'], $params['vnp_SecureHashType']);
        ksort($params);

        $hashDataArr = [];
        foreach ($params as $key => $value) {
            if ($value === null || $value === '') {
                continue;
            }
            $hashDataArr[] = rawurlencode($key) . '=' . rawurlencode($value);
        }

        $hashData = implode('&', $hashDataArr);
        $calculatedHash = hash_hmac('sha512', $hashData, $hashSecret);

        $isValid = hash_equals($calculatedHash, $secureHash) || hash_equals(strtolower($calculatedHash), strtolower($secureHash));
        if (!$isValid) {
            error_log('VNPay signature verification failed: calculated=' . $calculatedHash . ' provided=' . $secureHash);
        }

        return $isValid;
    }

    // ============================================================
    // SePay - VietQR bank transfer (test mode), ported from SportHub
    // Flow: backend tao ma QR VietQR (so tai khoan + so tien + ma giao dich
    // trong noi dung chuyen khoan). Khi tien den, SePay goi webhook den
    // backend, backend doi soat ma + so tien roi xac nhan don.
    // ============================================================

    public static function isSepayTestMode()
    {
        return strtolower((string) self::sepayConfig('SEPAY_MODE', 'test')) !== 'live';
    }

    public static function isSepayEnabled()
    {
        $flag = strtolower(trim((string) self::sepayConfig('SEPAY_ENABLED', '1')));
        return !in_array($flag, ['0', 'false', 'no', 'off', ''], true);
    }

    public static function getSepayConfig()
    {
        $isTest = self::isSepayTestMode();
        return [
            'enabled' => self::isSepayEnabled(),
            'mode' => $isTest ? 'test' : 'live',
            'is_test_mode' => $isTest,
            'api_key' => (string) self::sepayConfig('SEPAY_API_KEY', ''),
            'account_number' => (string) self::sepayConfig('SEPAY_ACCOUNT_NUMBER', $isTest ? '0000000001' : ''),
            'virtual_account' => (string) self::sepayConfig('SEPAY_VIRTUAL_ACCOUNT', ''),
            'gateway' => (string) self::sepayConfig('SEPAY_GATEWAY', $isTest ? 'Vietcombank' : ''),
            'bank_name' => (string) self::sepayConfig('SEPAY_BANK_NAME', $isTest ? 'Vietcombank (SePay Test)' : ''),
            'account_name' => (string) self::sepayConfig('SEPAY_ACCOUNT_NAME', $isTest ? 'HO KINH DOANH TEST 86B3' : ''),
            'bin' => (string) self::sepayConfig('SEPAY_BIN', $isTest ? '970436' : ''),
        ];
    }

    public static function isSepayConfigured()
    {
        $c = self::getSepayConfig();
        return $c['enabled']
            && strlen($c['api_key']) >= 16
            && preg_match('/^[A-Za-z0-9]{4,30}$/', $c['account_number'])
            && ($c['virtual_account'] === '' || preg_match('/^[A-Za-z0-9]{1,19}$/', $c['virtual_account']));
    }

    public static function getSepayTransferInfo()
    {
        $c = self::getSepayConfig();
        return [
            'mode' => $c['mode'],
            'is_test_mode' => $c['is_test_mode'],
            'bank_name' => $c['bank_name'],
            'gateway' => $c['gateway'],
            'account_number' => $c['account_number'],
            'virtual_account' => $c['virtual_account'],
            'account_name' => $c['account_name'],
            'bin' => $c['bin'],
        ];
    }

    /**
     * Mã giao dịch SePay: 'SH' + 20 ký tự hex viết hoa (giống SportHub).
     * Mã này được nhúng vào nội dung chuyển khoản để webhook đối soát.
     */
    public static function generateSepayRequestCode()
    {
        return 'SH' . strtoupper(substr(bin2hex(random_bytes(10)), 0, 20));
    }

    /**
     * Tạo thông tin thanh toán SePay cho frontend hiển thị QR + thông tin chuyển khoản.
     */
    public static function createSepayPayment($amount, $requestCode)
    {
        if (!self::isSepayEnabled()) {
            throw new Exception('Phương thức thanh toán ngân hàng (SePay) chưa được bật', 503);
        }
        $info = self::getSepayConfig();
        $amount = (int) round($amount);
        $qrData = self::buildVietQrData($amount, $requestCode, $info['bin'], $info['account_number']);

        return [
            'mode' => $info['mode'],
            'is_test_mode' => $info['is_test_mode'],
            'gateway' => $info['gateway'],
            'bank_name' => $info['bank_name'],
            'account_number' => $info['account_number'],
            'account_name' => $info['account_name'],
            'bin' => $info['bin'],
            'amount' => $amount,
            'content' => $requestCode,
            'qr_data' => $qrData,
            'transaction_code' => $requestCode,
        ];
    }

    /**
     * Xác thực webhook từ SePay (port từ BankWebhookService của SportHub).
     * Trả về ['code' => mã giao dịch tìm được trong nội dung (null nếu không khớp),
     *          'amount' => số tiền, 'event_id' => ..., ...].
     * Ném Exception khi: sai API key, dữ liệu giao dịch không hợp lệ.
     */
    public static function verifySepayWebhook($authorization, $event)
    {
        $config = self::getSepayConfig();

        if (!self::isSepayConfigured() || $authorization === null || trim((string) $authorization) === '') {
            error_log('SePay webhook rejected: not configured or missing auth header');
            throw new Exception('Webhook ngân hàng không được xác thực', 401);
        }

        $authTrimmed = trim((string) $authorization);
        $token = $authTrimmed;
        if (stripos($authTrimmed, 'Apikey ') === 0) {
            $token = trim(substr($authTrimmed, 7));
        } elseif (stripos($authTrimmed, 'Bearer ') === 0) {
            $token = trim(substr($authTrimmed, 7));
        }

        if (!self::hashEqualsSafe($config['api_key'], $token)) {
            error_log('SePay webhook rejected: api key mismatch');
            throw new Exception('Webhook ngân hàng không được xác thực', 401);
        }

        $event = is_array($event) ? $event : [];
        $id = isset($event['id']) ? (int) $event['id'] : 0;
        $gateway = $event['gateway'] ?? null;
        $accountNumber = $event['accountNumber'] ?? null;
        $transferType = $event['transferType'] ?? null;
        $transferAmount = $event['transferAmount'] ?? null;
        $code = $event['code'] ?? null;
        $content = $event['content'] ?? null;
        $referenceCode = $event['referenceCode'] ?? null;
        $subAccount = $event['subAccount'] ?? null;

        $amountInt = is_numeric($transferAmount) ? (int) $transferAmount : 0;

        $expectedGateway = $config['gateway'];
        $gatewayValid = empty($expectedGateway) || strcasecmp($expectedGateway, 'ANY') === 0
            || ($gateway !== null && strcasecmp($expectedGateway, (string) $gateway) === 0)
            || ($config['is_test_mode'] && $gateway !== null
                && (strcasecmp((string) $gateway, 'Vietcombank') === 0 || strcasecmp((string) $gateway, 'OCB') === 0));

        $expectedAccount = $config['account_number'];
        $accountValid = empty($expectedAccount) || strcasecmp($expectedAccount, 'ANY') === 0
            || ($accountNumber !== null && strcasecmp($expectedAccount, (string) $accountNumber) === 0)
            || ($config['is_test_mode'] && $accountNumber !== null
                && (strcasecmp((string) $accountNumber, '0000000001') === 0
                    || strcasecmp((string) $accountNumber, 'SBSEPAY032MB7ULDXFP') === 0));

        $expectedVa = $config['virtual_account'];
        $vaValid = empty($expectedVa) || strcasecmp($expectedVa, 'ANY') === 0
            || ($subAccount !== null && $subAccount !== '' && strcasecmp($expectedVa, (string) $subAccount) === 0)
            || ($config['is_test_mode'] && $subAccount !== null
                && strcasecmp((string) $subAccount, 'SBSEPAY032MB7ULDXFP') === 0);

        $validEvent = $id > 0
            && $amountInt > 0 && $amountInt == $transferAmount
            && strcasecmp((string) $transferType, 'in') === 0
            && $gatewayValid && $accountValid && $vaValid;

        if (!$validEvent) {
            error_log('SePay webhook rejected: invalid event gatewayValid=' . var_export($gatewayValid, true)
                . ' accountValid=' . var_export($accountValid, true)
                . ' vaValid=' . var_export($vaValid, true));
            throw new Exception('Thông tin giao dịch ngân hàng không hợp lệ', 422);
        }

        $text = strtoupper((string) ($code ?? '') . ' ' . (string) ($content ?? ''));
        if (strlen($text) > 2200 || ($referenceCode !== null && strlen((string) $referenceCode) > 100)) {
            throw new Exception('Nội dung giao dịch quá dài', 422);
        }

        $matchedCode = null;
        if (preg_match_all('/(?<![A-Z0-9])(SH[A-F0-9]{20})(?![A-Z0-9])/', $text, $m)) {
            foreach ($m[1] as $found) {
                if ($matchedCode !== null && strcasecmp($matchedCode, $found) !== 0) {
                    throw new Exception('Giao dịch chứa nhiều mã thanh toán', 422);
                }
                $matchedCode = $found;
            }
        }

        return [
            'code' => $matchedCode,
            'amount' => $amountInt,
            'event_id' => $id,
            'gateway' => $gateway,
            'reference_code' => $referenceCode,
            'is_test_mode' => $config['is_test_mode'],
        ];
    }

    /**
     * Tạo chuỗi dữ liệu VietQR (chuẩn EMVCo/NAPAS) từ số tiền + mã giao dịch.
     * Port từ hàm buildBankQrData của SportHub (frontend).
     */
    public static function buildVietQrData($amount, $requestCode, $bin = null, $account = null)
    {
        $amount = (int) round($amount);
        if ($amount <= 0 || strlen((string) $amount) > 13) {
            throw new Exception('Invalid VietQR amount', 400);
        }
        if (!preg_match('/^(?:SH[A-F0-9]{20})$/i', (string) $requestCode)) {
            throw new Exception('Invalid SePay request code', 400);
        }

        $config = self::getSepayConfig();
        $bin = $bin ?: $config['bin'];
        $account = $account ?: $config['account_number'];

        $field = function ($tag, $value) {
            return $tag . str_pad((string) strlen($value), 2, '0', STR_PAD_LEFT) . $value;
        };

        // Cấu trúc NAPAS chuyển khoản đến tài khoản
        $beneficiary = $field('00', $bin) . $field('01', $account);
        $merchant = $field('00', 'A000000727') . $field('01', $beneficiary) . $field('02', 'QRIBFTTA');
        $payload = $field('00', '01') . $field('01', '12') . $field('38', $merchant)
            . $field('53', '704') . $field('54', (string) $amount) . $field('58', 'VN')
            . $field('62', $field('08', $requestCode)) . '6304';

        return $payload . self::vietQrCrc16($payload);
    }

    private static function vietQrCrc16($value)
    {
        $crc = 0xFFFF;
        $bytes = unpack('C*', $value);
        foreach ($bytes as $byte) {
            $crc ^= ($byte << 8);
            for ($bit = 0; $bit < 8; $bit++) {
                $crc = ($crc & 0x8000) ? (($crc << 1) ^ 0x1021) : ($crc << 1);
                $crc &= 0xFFFF;
            }
        }
        return strtoupper(str_pad(dechex($crc), 4, '0', STR_PAD_LEFT));
    }

    private static function hashEqualsSafe($expected, $actual)
    {
        $expected = (string) $expected;
        $actual = (string) $actual;
        if ($expected === '' || $actual === '') {
            return false;
        }
        return hash_equals($expected, $actual);
    }

    /**
     * Đọc cấu hình SePay. Ưu tiên biến môi trường (để không phải commit secret),
     * sau đó đến constant, cuối cùng là giá trị mặc định.
     */
    private static function sepayConfig($key, $default = '')
    {
        $value = getenv($key);
        if ($value !== false && $value !== '') {
            return trim($value);
        }
        if (isset($_ENV[$key]) && $_ENV[$key] !== '') {
            return trim($_ENV[$key]);
        }
        if (defined($key)) {
            return constant($key);
        }
        return $default;
    }

}
