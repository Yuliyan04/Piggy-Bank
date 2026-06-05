<?php
/**
 * Reads the Authorization: Bearer header, validates the JWT,
 * and returns the authenticated user's id.
 * Calls Response::unauthorized() and exits if the token is missing or invalid.
 */
function requireAuth(): int {
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

    if (!str_starts_with($header, 'Bearer ')) {
        Response::unauthorized('No token provided');
    }

    $token   = substr($header, 7);
    $payload = JWT::decode($token);

    if (!$payload || empty($payload['user_id'])) {
        Response::unauthorized('Invalid or expired token');
    }

    return (int) $payload['user_id'];
}
