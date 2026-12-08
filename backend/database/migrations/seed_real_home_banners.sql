-- Real movie backdrops from TMDB. Safe to re-run without duplicating banners.
USE galaxy_cinema;

INSERT INTO home_posters (title, image_url, target_url, display_order, is_active)
SELECT 'Deadpool & Wolverine', 'https://image.tmdb.org/t/p/w1280/yDHYTfA3R0jFYba16jBB1ef8oIt.jpg',
       CONCAT('/movie/', id), 1, 1
FROM movies m WHERE title = 'Deadpool & Wolverine'
AND NOT EXISTS (SELECT 1 FROM home_posters WHERE title = 'Deadpool & Wolverine');

INSERT INTO home_posters (title, image_url, target_url, display_order, is_active)
SELECT 'Inside Out 2', 'https://image.tmdb.org/t/p/w1280/xg27NrXi7VXCGUr7MG75UqLl6Vg.jpg',
       CONCAT('/movie/', id), 2, 1
FROM movies m WHERE title = 'Inside Out 2'
AND NOT EXISTS (SELECT 1 FROM home_posters WHERE title = 'Inside Out 2');

INSERT INTO home_posters (title, image_url, target_url, display_order, is_active)
SELECT 'Alien: Romulus', 'https://image.tmdb.org/t/p/w1280/9SSEUrSqhljBMzRe4aBTh17rUaC.jpg',
       CONCAT('/movie/', id), 3, 1
FROM movies m WHERE title = 'Alien: Romulus'
AND NOT EXISTS (SELECT 1 FROM home_posters WHERE title = 'Alien: Romulus');
