<?php
class Collection {
    public static function findByUser(int $userId): array {
        $stmt = getDB()->prepare('
            SELECT c.*,
                   COUNT(coins.id)                         AS coin_count,
                   COALESCE(SUM(coins.estimated_value), 0) AS total_value
            FROM collections c
            LEFT JOIN coins ON coins.collection_id = c.id
            WHERE c.user_id = ?
            GROUP BY c.id
            ORDER BY c.created_at DESC
        ');
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public static function findById(int $id, int $userId): ?array {
        $stmt = getDB()->prepare('
            SELECT c.*,
                   COUNT(coins.id)                         AS coin_count,
                   COALESCE(SUM(coins.estimated_value), 0) AS total_value
            FROM collections c
            LEFT JOIN coins ON coins.collection_id = c.id
            WHERE c.id = ? AND c.user_id = ?
            GROUP BY c.id
            LIMIT 1
        ');
        $stmt->execute([$id, $userId]);
        return $stmt->fetch() ?: null;
    }

    public static function findByToken(string $token): ?array {
        $stmt = getDB()->prepare('
            SELECT c.*,
                   COUNT(coins.id)                         AS coin_count,
                   COALESCE(SUM(coins.estimated_value), 0) AS total_value,
                   users.username                          AS owner_username
            FROM collections c
            LEFT JOIN coins ON coins.collection_id = c.id
            JOIN users ON users.id = c.user_id
            WHERE c.share_token = ?
              AND c.visibility IN ("shared", "public")
            GROUP BY c.id
            LIMIT 1
        ');
        $stmt->execute([$token]);
        return $stmt->fetch() ?: null;
    }

    public static function findPublicByUser(int $userId): array {
        $stmt = getDB()->prepare('
            SELECT c.*,
                   COUNT(coins.id)                         AS coin_count,
                   COALESCE(SUM(coins.estimated_value), 0) AS total_value
            FROM collections c
            LEFT JOIN coins ON coins.collection_id = c.id
            WHERE c.user_id = ? AND c.visibility = "public"
            GROUP BY c.id
            ORDER BY c.created_at DESC
        ');
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public static function create(int $userId, string $name, string $description, string $visibility): int {
        $token = $visibility === 'shared' ? bin2hex(random_bytes(16)) : null;
        $stmt  = getDB()->prepare(
            'INSERT INTO collections (user_id, name, description, visibility, share_token) VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->execute([$userId, $name, $description, $visibility, $token]);
        return (int) getDB()->lastInsertId();
    }

    public static function update(int $id, int $userId, array $data): bool {
        $check = getDB()->prepare('SELECT share_token FROM collections WHERE id = ? AND user_id = ?');
        $check->execute([$id, $userId]);
        $existing = $check->fetchColumn();

        if ($data['visibility'] === 'shared') {
            $token = $existing ?: bin2hex(random_bytes(16));
        } elseif ($data['visibility'] === 'private') {
            $token = null;
        } else {
            $token = $existing ?: null;
        }

        $stmt = getDB()->prepare(
            'UPDATE collections SET name = ?, description = ?, visibility = ?, share_token = ? WHERE id = ? AND user_id = ?'
        );
        $stmt->execute([$data['name'], $data['description'], $data['visibility'], $token, $id, $userId]);
        return $stmt->rowCount() > 0;
    }

    public static function delete(int $id, int $userId): bool {
        $stmt = getDB()->prepare('DELETE FROM collections WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
        return $stmt->rowCount() > 0;
    }
}
