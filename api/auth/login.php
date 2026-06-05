<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/models/User.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') Response::methodNotAllowed();

$body     = json_decode(file_get_contents('php://input'), true) ?? [];
$email    = trim($body['email']    ?? '');
$password =       $body['password'] ?? '';

if (!$email || !$password) {
    Response::error('Email and password are required.');
}

$user = User::findByEmail($email);

if (!$user || !password_verify($password, $user['password_hash'])) {
    Response::error('Invalid email or password.', 401);
}

$token = JWT::encode(['user_id' => $user['id']]);

Response::success([
    'token' => $token,
    'user'  => ['id' => $user['id'], 'email' => $user['email'], 'username' => $user['username']],
]);
