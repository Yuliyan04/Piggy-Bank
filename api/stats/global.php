<?php
require_once __DIR__ . '/../bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') Response::methodNotAllowed();

$db = getDB();

/* Map data across all public collections */
$stmt = $db->prepare("
    SELECT coins.country_code,
           coins.country,
           COUNT(*)                          AS coin_count,
           COALESCE(SUM(coins.estimated_value), 0) AS total_value,
           GROUP_CONCAT(DISTINCT coins.historical_period ORDER BY coins.historical_period SEPARATOR ', ') AS periods
    FROM coins
    JOIN collections ON collections.id = coins.collection_id
    WHERE collections.visibility = 'public'
      AND coins.country_code IS NOT NULL AND coins.country_code != ''
    GROUP BY coins.country_code, coins.country
    ORDER BY coin_count DESC
");
$stmt->execute();
$mapData = $stmt->fetchAll();

/* Top-level summary */
$stmt = $db->prepare("
    SELECT COUNT(DISTINCT coins.id)             AS total_coins,
           COUNT(DISTINCT collections.id)       AS total_collections,
           COUNT(DISTINCT collections.user_id)  AS total_collectors
    FROM collections
    JOIN coins ON coins.collection_id = collections.id
    WHERE collections.visibility = 'public'
");
$stmt->execute();
$summary = $stmt->fetch();

Response::success([
    'map_data'         => $mapData,
    'total_coins'      => (int) $summary['total_coins'],
    'total_collections'=> (int) $summary['total_collections'],
    'total_collectors' => (int) $summary['total_collectors'],
]);
