<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/models/Listing.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    /* If coin_id provided, return all listings for that coin (owner view) */
    if (!empty($_GET['coin_id'])) {
        $userId = requireAuth();
        $coinId = (int) $_GET['coin_id'];
        Response::success(['listings' => Listing::findByCoin($coinId)]);
    }

    $filters = [
        'type'    => $_GET['type']    ?? '',
        'country' => $_GET['country'] ?? '',
        'period'  => $_GET['period']  ?? '',
    ];
    $listings = Listing::findPublic(array_filter($filters));
    $options  = Listing::filterOptions();
    Response::success(['listings' => $listings, 'filter_options' => $options]);

} elseif ($method === 'POST') {
    require_once dirname(__DIR__, 2) . '/models/Coin.php';

    $userId = requireAuth();
    $body   = json_decode(file_get_contents('php://input'), true) ?? [];

    $coinId = (int) ($body['coin_id'] ?? 0);
    $type   = $body['type']           ?? '';
    $price  = is_numeric($body['price'] ?? '') ? (float) $body['price'] : null;
    $notes  = trim($body['notes']     ?? '');

    if (!$coinId) Response::error('coin_id is required.');
    if (!in_array($type, ['sale', 'trade', 'wanted'])) Response::error('type must be sale, trade, or wanted.');

    $coin = Coin::findById($coinId, $userId);
    if (!$coin) Response::notFound('Coin not found.');

    /* Replace only if same type already exists for this coin */
    $existing = Listing::findByCoinAndType($coinId, $type);
    if ($existing) Listing::delete($existing['id'], $userId);

    $id = Listing::create($coinId, $userId, $type, $price, $notes);
    Response::success(['id' => $id], 201, 'Listing created');

} else {
    Response::methodNotAllowed();
}
