<?php
$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

if (str_starts_with($uri, '/api/')) {
    return false;
}

if ($uri !== '/' && file_exists(__DIR__ . $uri)) {
    return false;
}

include __DIR__ . '/index.html';
