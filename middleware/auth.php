<?php
function getAuthorizationHeader(): string {
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        return $_SERVER['HTTP_AUTHORIZATION'];
    }
    if (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        return $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }
    if (function_exists('apache_request_headers')) {
        foreach (apache_request_headers() as $key => $value) {
            if (strcasecmp($key, 'Authorization') === 0) {
                return $value;
            }
        }
    }
    return '';
}

function requireAuth(): int {
    $header = getAuthorizationHeader();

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
