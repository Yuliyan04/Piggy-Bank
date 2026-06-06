<?php
class Listing {
    public static function findPublic(array $filters = []): array {
        $where  = ["collections.visibility = 'public'"];
        $params = [];

        if (!empty($filters['type'])) {
            $where[]  = 'l.type = ?';
            $params[] = $filters['type'];
        }
        if (!empty($filters['country'])) {
            $where[]  = 'coins.country = ?';
            $params[] = $filters['country'];
        }
        if (!empty($filters['period'])) {
            $where[]  = 'coins.historical_period = ?';
            $params[] = $filters['period'];
        }

        $stmt = getDB()->prepare('
            SELECT l.*,
                   coins.name             AS coin_name,
                   coins.country          AS coin_country,
                   coins.historical_period AS coin_period,
                   coins.obverse_image    AS coin_obverse,
                   coins.condition_grade  AS coin_grade,
                   users.username         AS seller_username,
                   users.email            AS seller_email
            FROM listings l
            JOIN coins       ON coins.id       = l.coin_id
            JOIN collections ON collections.id = coins.collection_id
            JOIN users       ON users.id       = l.user_id
            WHERE ' . implode(' AND ', $where) . '
            ORDER BY l.created_at DESC
            LIMIT 100
        ');
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public static function findByCoin(int $coinId): array {
        $stmt = getDB()->prepare('SELECT * FROM listings WHERE coin_id = ? ORDER BY created_at ASC');
        $stmt->execute([$coinId]);
        return $stmt->fetchAll();
    }

    public static function findByCoinAndType(int $coinId, string $type): ?array {
        $stmt = getDB()->prepare('SELECT * FROM listings WHERE coin_id = ? AND type = ? LIMIT 1');
        $stmt->execute([$coinId, $type]);
        return $stmt->fetch() ?: null;
    }

    public static function create(int $coinId, int $userId, string $type, ?float $price, string $notes): int {
        $stmt = getDB()->prepare(
            'INSERT INTO listings (coin_id, user_id, type, price, notes) VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->execute([$coinId, $userId, $type, $price, $notes]);
        return (int) getDB()->lastInsertId();
    }

    public static function delete(int $id, int $userId): bool {
        $stmt = getDB()->prepare('DELETE FROM listings WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
        return $stmt->rowCount() > 0;
    }

    public static function filterOptions(): array {
        $stmt = getDB()->prepare("
            SELECT DISTINCT coins.country, coins.historical_period
            FROM listings l
            JOIN coins       ON coins.id       = l.coin_id
            JOIN collections ON collections.id = coins.collection_id
            WHERE collections.visibility = 'public'
        ");
        $stmt->execute();
        $rows     = $stmt->fetchAll();
        $countries = array_unique(array_filter(array_column($rows, 'country')));
        $periods   = array_unique(array_filter(array_column($rows, 'historical_period')));
        sort($countries); sort($periods);
        return compact('countries', 'periods');
    }
}
