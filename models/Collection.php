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

    public static function create(int $userId, string $name, string $description, string $visibility): int {
        $stmt = getDB()->prepare(
            'INSERT INTO collections (user_id, name, description, visibility) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$userId, $name, $description, $visibility]);
        return (int) getDB()->lastInsertId();
    }

    public static function update(int $id, int $userId, array $data): bool {
        $stmt = getDB()->prepare(
            'UPDATE collections SET name = ?, description = ?, visibility = ? WHERE id = ? AND user_id = ?'
        );
        $stmt->execute([$data['name'], $data['description'], $data['visibility'], $id, $userId]);
        return $stmt->rowCount() > 0;
    }

    public static function delete(int $id, int $userId): bool {
        $stmt = getDB()->prepare('DELETE FROM collections WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
        return $stmt->rowCount() > 0;
    }
}
