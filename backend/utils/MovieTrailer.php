<?php

class MovieTrailer
{
    public static function normalize($value): ?string
    {
        if ($value === null || $value === '') return null;
        if (!is_string($value)) throw new InvalidArgumentException('Link trailer không hợp lệ.');
        $value = trim($value);
        if ($value === '') return null;
        if (!preg_match('~^[a-z][a-z0-9+.-]*://~i', $value)) $value = 'https://' . $value;
        $parts = parse_url($value);
        if (!$parts || !in_array(strtolower($parts['scheme'] ?? ''), ['http', 'https'], true)
            || isset($parts['user']) || isset($parts['pass']) || isset($parts['port'])) {
            throw new InvalidArgumentException('Vui lòng nhập link video YouTube hợp lệ.');
        }
        $host = strtolower($parts['host'] ?? '');
        $path = $parts['path'] ?? '';
        parse_str($parts['query'] ?? '', $query);
        $id = null;
        if (in_array($host, ['youtu.be', 'www.youtu.be'], true)) {
            $id = trim($path, '/');
        } elseif (in_array($host, ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'], true)) {
            if ($path === '/watch') $id = $query['v'] ?? null;
            elseif (preg_match('~^/(?:embed|shorts|live)/([A-Za-z0-9_-]{11})/?$~', $path, $matches)) $id = $matches[1];
        }
        if (!is_string($id) || !preg_match('/^[A-Za-z0-9_-]{11}$/', $id)) {
            throw new InvalidArgumentException('Link trailer phải là video YouTube hợp lệ, không dùng link mẫu như watch?v=9.');
        }
        $url = 'https://www.youtube.com/watch?v=' . $id;
        $time = $query['t'] ?? $query['start'] ?? null;
        if (is_string($time) && preg_match('/^\d+s?$/', $time) && (int)$time > 0) $url .= '&t=' . (int)$time;
        return $url;
    }

    public static function validate($value, ?callable $fetch = null): ?string
    {
        $url = self::normalize($value);
        if ($url === null) return null;
        $endpoint = 'https://www.youtube.com/oembed?format=json&url=' . rawurlencode($url);
        if ($fetch) {
            [$status, $body] = $fetch($endpoint);
        } else {
            $curl = curl_init($endpoint);
            curl_setopt_array($curl, [
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_CONNECTTIMEOUT => 4,
                CURLOPT_TIMEOUT => 10,
                CURLOPT_FOLLOWLOCATION => false,
                CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
                CURLOPT_USERAGENT => 'CinemaUnite-TrailerValidator/1.0',
            ]);
            $body = curl_exec($curl);
            $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
            curl_close($curl);
        }
        if (in_array($status, [400, 401, 404, 410], true)) {
            throw new InvalidArgumentException('Video trailer không tồn tại, đã bị xóa hoặc đang ở chế độ riêng tư.');
        }
        $metadata = is_string($body) ? json_decode($body, true) : null;
        if ($status !== 200 || empty($metadata['title']) || ($metadata['provider_name'] ?? '') !== 'YouTube') {
            throw new RuntimeException('Chưa thể xác minh video với YouTube. Vui lòng thử lại, hoặc để trống trailer.', 503);
        }
        return $url;
    }
}
