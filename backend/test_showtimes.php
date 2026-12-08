<?php
require_once 'models/Showtime.php';
$s = new Showtime();
// Lấy các suất chiếu hôm nay
$today = date('Y-m-d');
$data = $s->getAll(['date' => $today], 1, 100);

$schedule = [];
if (isset($data['data'])) {
    foreach ($data['data'] as $show) {
        $cinema = $show['cinema_name'];
        $movie = $show['movie_title'];
        $time = date('H:i', strtotime($show['start_time']));
        if (!isset($schedule[$cinema])) $schedule[$cinema] = [];
        if (!isset($schedule[$cinema][$movie])) $schedule[$cinema][$movie] = [];
        $schedule[$cinema][$movie][] = $time;
    }
} else { // Maybe it returns array directly instead of ['data']
    foreach ($data as $show) {
        if (!isset($show['cinema_name'])) continue;
        $cinema = $show['cinema_name'];
        $movie = $show['movie_title'];
        $time = date('H:i', strtotime($show['start_time']));
        if (!isset($schedule[$cinema])) $schedule[$cinema] = [];
        if (!isset($schedule[$cinema][$movie])) $schedule[$cinema][$movie] = [];
        $schedule[$cinema][$movie][] = $time;
    }
}
print_r($schedule);
