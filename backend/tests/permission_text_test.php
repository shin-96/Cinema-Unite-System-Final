<?php
require_once __DIR__ . '/../utils/PermissionText.php';
$cases = [null, '', 'bookings.cancel', 'Hủy booking', 'Tạo phim', 'Bán vé tại quầy', 'Xem các booking của chính mình', 'Quản lý quyền hạn', 'Hoàn tiền'];
$checks = 0;
foreach ($cases as $text) {
    if (repairPermissionText($text) !== $text) throw new RuntimeException('Changed valid text');
    $checks++;
    if ($text !== null) {
        $broken = '';
        foreach (str_split($text) as $byte) {
            $broken .= @iconv('Windows-1252', 'UTF-8', $byte) ?: iconv('ISO-8859-1', 'UTF-8', $byte);
        }
        if (repairPermissionText($broken) !== $text) throw new RuntimeException('Repair failed: ' . $text);
        $checks++;
    }
}
echo "$checks permission text checks passed.\n";
