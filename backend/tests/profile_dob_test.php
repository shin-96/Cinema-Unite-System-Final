<?php
require_once __DIR__ . '/../utils/ProfileDob.php';
$today = new DateTimeImmutable('2026-10-23');
$cases = ['2027-03-10' => false, '2013-10-24' => false, '2013-10-23' => true, '2026-02-30' => false, '' => false, '1990-01-01' => true, '2000-02-29' => true, '1925-10-22' => false];
foreach ($cases as $value => $valid) {
    if ((profileDobError($value, $today) === null) !== $valid) throw new RuntimeException('DOB check failed: ' . $value);
}
echo count($cases) . " profile DOB checks passed.\n";
