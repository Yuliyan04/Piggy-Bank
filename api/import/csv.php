<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/models/Collection.php';
require_once dirname(__DIR__, 2) . '/models/Coin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') Response::methodNotAllowed();

$userId = requireAuth();
$body   = json_decode(file_get_contents('php://input'), true) ?? [];

$collectionId = (int) ($body['collection_id'] ?? 0);
$rows         = $body['rows']                 ?? [];

if (!$collectionId)              Response::error('collection_id is required.');
if (!is_array($rows) || !$rows)  Response::error('No rows provided.');
if (count($rows) > 500)          Response::error('Maximum 500 rows per import.');

$collection = Collection::findById($collectionId, $userId);
if (!$collection) Response::notFound('Collection not found.');

$validGrades = ['Poor', 'Fair', 'Good', 'Fine', 'VF', 'EF', 'UNC'];

$db = getDB();
$db->beginTransaction();

$inserted = 0;
$errors   = [];

foreach ($rows as $i => $row) {
    $rowNum = $i + 2;

    $data = [
        'name'              => trim($row['name']              ?? ''),
        'country'           => trim($row['country']           ?? ''),
        'country_code'      => strtoupper(trim($row['country_code'] ?? '')),
        'historical_period' => trim($row['historical_period'] ?? ''),
        'estimated_value'   => is_numeric($row['estimated_value'] ?? '') ? (float) $row['estimated_value'] : null,
        'currency'          => trim($row['currency']          ?? 'USD') ?: 'USD',
        'condition_grade'   => in_array($row['condition_grade'] ?? '', $validGrades) ? $row['condition_grade'] : null,
        'tags'              => trim($row['tags']              ?? ''),
        'notes'             => trim($row['notes']             ?? ''),
    ];

    if (!$data['name'] && !$data['country']) {
        $errors[] = "Row $rowNum skipped: name or country is required.";
        continue;
    }

    try {
        Coin::create($collectionId, $data);
        $inserted++;
    } catch (Exception $e) {
        $errors[] = "Row $rowNum: " . $e->getMessage();
    }
}

if ($inserted > 0) {
    $db->commit();
} else {
    $db->rollBack();
    if (!$errors) $errors[] = 'No valid rows found.';
}

Response::success(
    ['inserted' => $inserted, 'errors' => $errors],
    200,
    "$inserted coin(s) imported"
);
