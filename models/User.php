<?php
class User {
    public static function findByEmail(string $email): ?array {
        $stmt = getDB()->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        return $stmt->fetch() ?: null;
    }

    public static function findById(int $id): ?array {
        $stmt = getDB()->prepare(
            'SELECT id, email, username, created_at FROM users WHERE id = ? LIMIT 1'
        );
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public static function create(string $email, string $password, string $username): int {
        $hash = password_hash($password, PASSWORD_BCRYPT);
        $stmt = getDB()->prepare(
            'INSERT INTO users (email, password_hash, username) VALUES (?, ?, ?)'
        );
        $stmt->execute([$email, $hash, $username]);
        return (int) getDB()->lastInsertId();
    }

    public static function emailExists(string $email): bool {
        $stmt = getDB()->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        return (bool) $stmt->fetch();
    }
}
