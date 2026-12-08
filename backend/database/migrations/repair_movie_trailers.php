<?php
// CLI only. Updates trailer URLs only; preserves custom video links and all movie details.
if (PHP_SAPI !== 'cli') exit('CLI only');
require_once __DIR__ . '/../../utils/MovieTrailer.php';
require_once __DIR__ . '/../../config/Database.php';

$catalog = json_decode(file_get_contents(__DIR__ . '/../data/movie_trailers.json'), true, 512, JSON_THROW_ON_ERROR);
$apply = in_array('--apply', $argv, true);
$db = Database::getInstance()->getConnection();
$changes = [];
foreach ($catalog as $entry) {
    $query = $db->prepare('SELECT id, title, trailer_url FROM movies WHERE title = :title');
    $query->execute(['title' => $entry['title']]);
    foreach ($query->fetchAll(PDO::FETCH_ASSOC) as $movie) {
        try {
            if (MovieTrailer::normalize($movie['trailer_url']) !== null) continue;
        } catch (InvalidArgumentException $e) {
            // Invalid legacy seed URL: eligible for repair.
        }
        if ($movie['trailer_url'] === null && $entry['url'] === null) continue;
        $replacement = MovieTrailer::validate($entry['url']);
        $changes[] = ['id' => $movie['id'], 'old' => $movie['trailer_url'], 'url' => $replacement];
        echo $movie['title'] . ': ' . ($replacement ?? 'Chưa có trailer chính thức') . PHP_EOL;
    }
}
if ($apply) {
    $db->beginTransaction();
    try {
        $update = $db->prepare('UPDATE movies SET trailer_url = :url WHERE id = :id AND trailer_url <=> :old');
        foreach ($changes as $change) $update->execute($change);
        $db->commit();
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}
echo ($apply ? 'Applied ' : 'Dry run: ') . count($changes) . ' trailer repairs.' . PHP_EOL;
