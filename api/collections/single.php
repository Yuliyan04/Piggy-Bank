<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/models/Collection.php';

$userId = requireAuth();
$method = $_SERVER['REQUEST_METHOD'];
$id     = (int) ($_GET['id'] ?? 0);

if (!$id) Response::error('Collection ID is required.');

$collection = Collection::findById($id, $userId);
if (!$collection) Response::notFound('Collection not found.');

if ($method === 'GET') {
    Response::success($collection);

} elseif ($method === 'PUT') {
    $body        = json_decode(file_get_contents('php://input'), true) ?? [];
    $name        = trim($body['name']        ?? $collection['name']);
    $description = trim($body['description'] ?? $collection['description'] ?? '');
    $visibility  = $body['visibility']       ?? $collection['visibility'];

    if (!$name) Response::error('Collection name is required.');
    if (!in_array($visibility, ['private', 'shared', 'public'])) $visibility = $collection['visibility'];

    Collection::update($id, $userId, compact('name', 'description', 'visibility'));
    Response::success(Collection::findById($id, $userId));

} elseif ($method === 'DELETE') {
    Collection::delete($id, $userId);
    Response::success(null, 200, 'Collection deleted');

} else {
    Response::methodNotAllowed();
}
