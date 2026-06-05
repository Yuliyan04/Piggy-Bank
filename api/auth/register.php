<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/models/User.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') Response::methodNotAllowed();

$body     = json_decode(file_get_contents('php://input'), true) ?? [];
$email    = trim($body['email']    ?? '');
$password =       $body['password'] ?? '';
$username = trim($body['username'] ?? '');

if (!$email || !$password || !$username) {
    Response::error('Email, password, and username are required.');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    Response::error('Enter a valid email address.');
}
if (strlen($password) < 6) {
    Response::error('Password must be at least 6 characters.');
}
if (strlen($username) < 2 || strlen($username) > 50) {
    Response::error('Username must be between 2 and 50 characters.');
}
if (User::emailExists($email)) {
    Response::error('An account with this email already exists.', 409);
}

$userId = User::create($email, $password, $username);
$token  = JWT::encode(['user_id' => $userId]);

Response::success(
    ['token' => $token, 'user' => ['id' => $userId, 'email' => $email, 'username' => $username]],
    201,
    'Account created successfully'
);
