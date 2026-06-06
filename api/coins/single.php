<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/models/Coin.php';
require_once dirname(__DIR__, 2) . '/utils/Upload.php';

$userId = requireAuth();
$method = $_SERVER['REQUEST_METHOD'];
$id     = (int) ($_GET['id'] ?? 0);

if (!$id) Response::error('Coin ID is required.');

$coin = Coin::findById($id, $userId);
if (!$coin) Response::notFound('Coin not found.');

if ($method === 'GET') {
    Response::success($coin);

} elseif ($method === 'POST') {
    /* PUT via POST because HTML forms cannot send PUT + multipart */
    $data = [
        'name'             => trim($_POST['name']              ?? $coin['name']),
        'country'          => trim($_POST['country']           ?? $coin['country']),
        'country_code'     => strtoupper(trim($_POST['country_code'] ?? $coin['country_code'])),
        'historical_period'=> trim($_POST['historical_period'] ?? $coin['historical_period']),
        'estimated_value'  => is_numeric($_POST['estimated_value'] ?? '') ? (float) $_POST['estimated_value'] : $coin['estimated_value'],
        'currency'         => trim($_POST['currency']          ?? $coin['currency']),
        'condition_grade'  => $_POST['condition_grade']        ?: $coin['condition_grade'],
        'tags'             => trim($_POST['tags']              ?? $coin['tags']),
        'notes'            => trim($_POST['notes']             ?? $coin['notes']),
        'obverse_image'    => $coin['obverse_image'],
        'reverse_image'    => $coin['reverse_image'],
    ];

    try {
        if (!empty($_FILES['obverse_image']['name'])) {
            if ($coin['obverse_image']) Upload::delete($coin['obverse_image']);
            $data['obverse_image'] = Upload::save($_FILES['obverse_image'], 'obv');
        }
        if (!empty($_FILES['reverse_image']['name'])) {
            if ($coin['reverse_image']) Upload::delete($coin['reverse_image']);
            $data['reverse_image'] = Upload::save($_FILES['reverse_image'], 'rev');
        }
    } catch (RuntimeException $e) {
        Response::error($e->getMessage());
    }

    Coin::update($id, $userId, $data);
    Response::success(Coin::findById($id, $userId));

} elseif ($method === 'DELETE') {
    $deleted = Coin::delete($id, $userId);
    if ($deleted) {
        if ($deleted['obverse_image']) Upload::delete($deleted['obverse_image']);
        if ($deleted['reverse_image']) Upload::delete($deleted['reverse_image']);
    }
    Response::success(null, 200, 'Coin deleted');

} else {
    Response::methodNotAllowed();
}
