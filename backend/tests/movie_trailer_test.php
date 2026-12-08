<?php
if (PHP_SAPI !== 'cli') exit('CLI only');
require_once __DIR__ . '/../utils/MovieTrailer.php';
$checks = 0;
function checkTrailer($condition, $message) {
    global $checks;
    if (!$condition) throw new RuntimeException('FAIL: ' . $message);
    $checks++;
}
$id = 'OzY2r2JXsDM';
$canonical = 'https://www.youtube.com/watch?v=' . $id;
foreach (['https://youtu.be/' . $id, 'youtube.com/watch?v=' . $id . '&feature=share', 'https://www.youtube.com/embed/' . $id, 'https://youtube.com/shorts/' . $id] as $url) {
    checkTrailer(MovieTrailer::normalize($url) === $canonical, 'YouTube URL normalized');
}
checkTrailer(MovieTrailer::normalize(null) === null, 'Trailer may be empty');
checkTrailer(MovieTrailer::normalize('https://youtu.be/' . $id . '?t=819') === $canonical . '&t=819', 'Announcement timestamp preserved');
foreach (['https://youtube.com/watch?v=9', 'https://youtube.com/watch?v=abc', 'https://youtube.com.evil.example/watch?v=' . $id, 'https://user@youtube.com/watch?v=' . $id, 'javascript:alert(1)'] as $invalid) {
    try { MovieTrailer::normalize($invalid); throw new RuntimeException('Accepted invalid trailer'); }
    catch (InvalidArgumentException $e) { $checks++; }
}
$valid = fn($url) => [200, json_encode(['title' => 'Official Trailer', 'provider_name' => 'YouTube'])];
checkTrailer(MovieTrailer::validate($canonical, $valid) === $canonical, 'Available video accepted');
foreach ([400, 401, 404, 410] as $status) {
    try { MovieTrailer::validate($canonical, fn($url) => [$status, '']); throw new RuntimeException('Unavailable video accepted'); }
    catch (InvalidArgumentException $e) { $checks++; }
}
foreach ([0, 403, 429, 500] as $status) {
    try { MovieTrailer::validate($canonical, fn($url) => [$status, '']); throw new RuntimeException('Verification failure accepted'); }
    catch (RuntimeException $e) { checkTrailer($e->getCode() === 503, 'Temporary verification failure stays distinguishable'); }
}
echo "$checks trailer validation checks passed.\n";
