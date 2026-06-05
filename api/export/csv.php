<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/models/Collection.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') Response::methodNotAllowed();

$userId       = requireAuth();
$collectionId = (int) ($_GET['collection_id'] ?? 0);

if (!$collectionId) Response::error('collection_id is required.');

$collection = Collection::findById($collectionId, $userId);
if (!$collection) Response::notFound('Collection not found.');

$stmt = getDB()->prepare('
    SELECT name, country, country_code, historical_period,
           estimated_value, currency, condition_grade, tags, notes
    FROM coins
    WHERE collection_id = ?
    ORDER BY created_at ASC
');
$stmt->execute([$collectionId]);
$coins = $stmt->fetchAll();

$filename = preg_replace('/[^a-z0-9_-]/i', '_', $collection['name']) . '_export.csv';

/* Override the JSON header set in bootstrap.php */
header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="' . $filename . '"');
header('Cache-Control: no-cache, no-store');

$out = fopen('php://output', 'w');

fputcsv($out, [
    'name', 'country', 'country_code', 'historical_period',
    'estimated_value', 'currency', 'condition_grade', 'tags', 'notes',
]);

foreach ($coins as $coin) {
    fputcsv($out, [
        $coin['name']              ?? '',
        $coin['country']           ?? '',
        $coin['country_code']      ?? '',
        $coin['historical_period'] ?? '',
        $coin['estimated_value']   ?? '',
        $coin['currency']          ?? '',
        $coin['condition_grade']   ?? '',
        $coin['tags']              ?? '',
        $coin['notes']             ?? '',
    ]);
}

fclose($out);
exit;
