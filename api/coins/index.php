<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/models/Collection.php';
require_once dirname(__DIR__, 2) . '/models/Coin.php';
require_once dirname(__DIR__, 2) . '/utils/Upload.php';

$userId = requireAuth();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $collectionId = (int) ($_GET['collection_id'] ?? 0);
    if (!$collectionId) Response::error('collection_id is required.');
    Response::success(Coin::findByCollection($collectionId, $userId));

} elseif ($method === 'POST') {
    $collectionId = (int) ($_POST['collection_id'] ?? 0);
    if (!$collectionId) Response::error('collection_id is required.');

    if (!Collection::findById($collectionId, $userId)) Response::notFound('Collection not found.');

    $data = [
        'name'             => trim($_POST['name']              ?? ''),
        'country'          => trim($_POST['country']           ?? ''),
        'country_code'     => strtoupper(trim($_POST['country_code'] ?? '')),
        'historical_period'=> trim($_POST['historical_period'] ?? ''),
        'estimated_value'  => is_numeric($_POST['estimated_value'] ?? '') ? (float) $_POST['estimated_value'] : null,
        'currency'         => trim($_POST['currency']          ?? 'USD'),
        'condition_grade'  => $_POST['condition_grade']        ?: null,
        'tags'             => trim($_POST['tags']              ?? ''),
        'notes'            => trim($_POST['notes']             ?? ''),
    ];

    $validGrades = ['Poor', 'Fair', 'Good', 'Fine', 'VF', 'EF', 'UNC'];
    if ($data['condition_grade'] && !in_array($data['condition_grade'], $validGrades)) {
        $data['condition_grade'] = null;
    }

    try {
        if (!empty($_FILES['obverse_image']['name'])) {
            $data['obverse_image'] = Upload::save($_FILES['obverse_image'], 'obv');
        }
        if (!empty($_FILES['reverse_image']['name'])) {
            $data['reverse_image'] = Upload::save($_FILES['reverse_image'], 'rev');
        }
    } catch (RuntimeException $e) {
        Response::error($e->getMessage());
    }

    $id   = Coin::create($collectionId, $data);
    $coin = Coin::findById($id, $userId);
    Response::success($coin, 201, 'Coin added');

} else {
    Response::methodNotAllowed();
}
