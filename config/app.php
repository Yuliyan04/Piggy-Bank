<?php
require_once __DIR__ . '/env.php';

define('BASE_PATH', env('BASE_PATH', 'auto'));

define('JWT_SECRET', env('JWT_SECRET', 'CHANGE_THIS_TO_A_LONG_RANDOM_SECRET_STRING'));
define('JWT_EXPIRES_IN', (int) env('JWT_EXPIRES_IN', 60 * 60 * 24 * 7));

define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('UPLOAD_URL_PATH', '/uploads/');

define('ALLOWED_IMAGE_TYPES', ['image/jpeg', 'image/png', 'image/webp']);
define('MAX_IMAGE_SIZE', 5 * 1024 * 1024);
