<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/models/Collection.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') Response::methodNotAllowed();

$userId       = requireAuth();
$collectionId = (int) ($_GET['id'] ?? 0);

if (!$collectionId) Response::error('Collection ID is required.');

$collection = Collection::findById($collectionId, $userId);
if (!$collection) Response::notFound('Collection not found.');

$db = getDB();

/* Basic aggregates */
$stmt = $db->prepare('
    SELECT COUNT(*)                          AS coin_count,
           COALESCE(SUM(estimated_value), 0) AS total_value,
           COUNT(DISTINCT country)           AS unique_countries,
           COUNT(DISTINCT historical_period) AS unique_periods
    FROM coins WHERE collection_id = ?
');
$stmt->execute([$collectionId]);
$basic = $stmt->fetch();

/* Condition breakdown */
$stmt = $db->prepare('
    SELECT condition_grade AS grade, COUNT(*) AS count
    FROM coins
    WHERE collection_id = ? AND condition_grade IS NOT NULL
    GROUP BY condition_grade
    ORDER BY FIELD(condition_grade,"Poor","Fair","Good","Fine","VF","EF","UNC")
');
$stmt->execute([$collectionId]);
$conditions = $stmt->fetchAll();

/* Value by country (top 10) */
$stmt = $db->prepare('
    SELECT country, COALESCE(SUM(estimated_value), 0) AS total, COUNT(*) AS count
    FROM coins WHERE collection_id = ? AND country IS NOT NULL
    GROUP BY country ORDER BY total DESC LIMIT 10
');
$stmt->execute([$collectionId]);
$byCountry = $stmt->fetchAll();

/* Value by period (top 10) */
$stmt = $db->prepare('
    SELECT historical_period AS period, COALESCE(SUM(estimated_value), 0) AS total, COUNT(*) AS count
    FROM coins WHERE collection_id = ? AND historical_period IS NOT NULL
    GROUP BY historical_period ORDER BY total DESC LIMIT 10
');
$stmt->execute([$collectionId]);
$byPeriod = $stmt->fetchAll();

/* Map data - coins grouped by ISO country code */
$stmt = $db->prepare('
    SELECT country_code,
           country,
           COUNT(*)                          AS coin_count,
           COALESCE(SUM(estimated_value), 0) AS total_value,
           GROUP_CONCAT(DISTINCT historical_period ORDER BY historical_period SEPARATOR ", ") AS periods
    FROM coins
    WHERE collection_id = ?
      AND country_code IS NOT NULL AND country_code != ""
    GROUP BY country_code, country
    ORDER BY coin_count DESC
');
$stmt->execute([$collectionId]);
$mapData = $stmt->fetchAll();

Response::success([
    'collection'          => $collection,
    'coin_count'          => (int)   $basic['coin_count'],
    'total_value'         => (float) $basic['total_value'],
    'unique_countries'    => (int)   $basic['unique_countries'],
    'unique_periods'      => (int)   $basic['unique_periods'],
    'condition_breakdown' => $conditions,
    'value_by_country'    => $byCountry,
    'value_by_period'     => $byPeriod,
    'map_data'            => $mapData,
]);
