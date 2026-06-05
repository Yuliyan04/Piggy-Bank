<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/models/Collection.php';
require_once dirname(__DIR__, 2) . '/models/Coin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') Response::methodNotAllowed();

$token = trim($_GET['token'] ?? '');
if (!$token) Response::error('Share token is required.');

$collection = Collection::findByToken($token);
if (!$collection) Response::notFound('Collection not found or not publicly accessible.');

/* Fetch coins without an ownership check - collection is confirmed public/shared */
$stmt = getDB()->prepare(
    'SELECT * FROM coins WHERE collection_id = ? ORDER BY created_at DESC'
);
$stmt->execute([$collection['id']]);
$coins = $stmt->fetchAll();

Response::success(['collection' => $collection, 'coins' => $coins]);
