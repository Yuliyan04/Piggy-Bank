<?php
/**
 * PHP built-in server router.
 * Run with: php -S localhost:8000 router.php
 */

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

// Serve PHP API files directly
if (str_starts_with($uri, '/api/')) {
    return false;
}

// Serve any existing static file (css, js, images, uploads)
if ($uri !== '/' && file_exists(__DIR__ . $uri)) {
    return false;
}

// Everything else -> SPA shell
include __DIR__ . '/index.html';
