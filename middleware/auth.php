<?php
function requireAuth(): int {
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

    if (!str_starts_with($header, 'Bearer ')) {
        Response::unauthorized('No token provided');
    }

    $token = substr($header, 7);
    $payload = JWT::decode($token);

    if (!$payload || empty($payload['user_id'])) {
        Response::unauthorized('Invalid or expired token');
    }

    return (int) $payload['user_id'];
}
