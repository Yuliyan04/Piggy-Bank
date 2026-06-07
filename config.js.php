<?php
require_once __DIR__ . '/config/app.php';
header('Content-Type: application/javascript; charset=utf-8');

if (BASE_PATH === 'auto') {
    $base = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME']));
    if ($base === '/' || $base === '.') $base = '';
} else {
    $base = rtrim(BASE_PATH, '/');
}

echo 'window.APP_CONFIG = ' . json_encode([
    'basePath'    => $base,
    'offlineMode' => (bool) OFFLINE_MODE,
]) . ';';
