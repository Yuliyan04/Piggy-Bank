<?php
/**
 * Standardised JSON response helpers.
 * Each function sends headers, outputs JSON, and terminates the script.
 */
class Response {
    public static function success(mixed $data = null, int $status = 200, string $message = 'OK'): never {
        http_response_code($status);
        echo json_encode(['success' => true, 'message' => $message, 'data' => $data]);
        exit;
    }

    public static function error(string $message, int $status = 400, mixed $errors = null): never {
        http_response_code($status);
        echo json_encode(['success' => false, 'message' => $message, 'errors' => $errors]);
        exit;
    }

    public static function notFound(string $message = 'Resource not found'): never {
        self::error($message, 404);
    }

    public static function unauthorized(string $message = 'Unauthorized'): never {
        self::error($message, 401);
    }

    public static function forbidden(string $message = 'Forbidden'): never {
        self::error($message, 403);
    }

    public static function methodNotAllowed(): never {
        self::error('Method not allowed', 405);
    }
}
