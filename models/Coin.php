<?php
class Coin {
    public static function findByCollection(int $collectionId, int $userId): array {
        $stmt = getDB()->prepare('
            SELECT coins.*
            FROM coins
            JOIN collections ON collections.id = coins.collection_id
            WHERE coins.collection_id = ? AND collections.user_id = ?
            ORDER BY coins.created_at DESC
        ');
        $stmt->execute([$collectionId, $userId]);
        return $stmt->fetchAll();
    }

    public static function findById(int $id, int $userId): ?array {
        $stmt = getDB()->prepare('
            SELECT coins.*
            FROM coins
            JOIN collections ON collections.id = coins.collection_id
            WHERE coins.id = ? AND collections.user_id = ?
            LIMIT 1
        ');
        $stmt->execute([$id, $userId]);
        return $stmt->fetch() ?: null;
    }

    public static function create(int $collectionId, array $data): int {
        $stmt = getDB()->prepare('
            INSERT INTO coins
                (collection_id, name, country, country_code, historical_period,
                 estimated_value, currency, condition_grade,
                 obverse_image, reverse_image, tags, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ');
        $stmt->execute([
            $collectionId,
            $data['name']             ?? null,
            $data['country']          ?? null,
            $data['country_code']     ?? null,
            $data['historical_period'] ?? null,
            $data['estimated_value']  ?? null,
            $data['currency']         ?? 'USD',
            $data['condition_grade']  ?? null,
            $data['obverse_image']    ?? null,
            $data['reverse_image']    ?? null,
            $data['tags']             ?? null,
            $data['notes']            ?? null,
        ]);
        return (int) getDB()->lastInsertId();
    }

    public static function update(int $id, int $userId, array $data): bool {
        $fields = [];
        $params = [];

        $allowed = [
            'name', 'country', 'country_code', 'historical_period',
            'estimated_value', 'currency', 'condition_grade',
            'obverse_image', 'reverse_image', 'tags', 'notes',
        ];

        foreach ($allowed as $field) {
            if (array_key_exists($field, $data)) {
                $fields[] = "coins.$field = ?";
                $params[] = $data[$field];
            }
        }

        if (!$fields) return false;

        $params[] = $id;
        $params[] = $userId;

        $stmt = getDB()->prepare('
            UPDATE coins
            JOIN collections ON collections.id = coins.collection_id
            SET ' . implode(', ', $fields) . '
            WHERE coins.id = ? AND collections.user_id = ?
        ');
        $stmt->execute($params);
        return $stmt->rowCount() > 0;
    }

    public static function delete(int $id, int $userId): ?array {
        $coin = self::findById($id, $userId);
        if (!$coin) return null;

        $stmt = getDB()->prepare('
            DELETE coins FROM coins
            JOIN collections ON collections.id = coins.collection_id
            WHERE coins.id = ? AND collections.user_id = ?
        ');
        $stmt->execute([$id, $userId]);
        return $coin;
    }
}
