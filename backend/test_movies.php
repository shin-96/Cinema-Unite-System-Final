<?php
require_once 'models/Movie.php';
$m = new Movie();
$data = $m->getAll([], 1, 100);
foreach ($data as $movie) {
    echo $movie['title'] . " - " . $movie['status'] . "\n";
}
