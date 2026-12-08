<?php
function profileDobError($value, ?DateTimeImmutable $today = null): ?string
{
    if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) return 'Vui lòng nhập ngày sinh hợp lệ';
    $birth = DateTimeImmutable::createFromFormat('!Y-m-d', $value);
    if (!$birth || $birth->format('Y-m-d') !== $value) return 'Ngày sinh không hợp lệ';
    $today = $today ?? new DateTimeImmutable('today', new DateTimeZone('Asia/Ho_Chi_Minh'));
    if ($birth > $today) return 'Ngày sinh không được ở tương lai';
    $age = $birth->diff($today)->y;
    if ($age < 13) return 'Bạn phải đủ 13 tuổi để sử dụng tài khoản';
    if ($age > 100) return 'Ngày sinh không hợp lệ (tuổi tối đa 100)';
    return null;
}
