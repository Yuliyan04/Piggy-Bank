<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/models/Collection.php';

$userId = requireAuth();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    Response::success(Collection::findByUser($userId));

} elseif ($method === 'POST') {
    $body        = json_decode(file_get_contents('php://input'), true) ?? [];
    $name        = trim($body['name']        ?? '');
    $description = trim($body['description'] ?? '');
    $visibility  = $body['visibility']       ?? 'private';

    if (!$name) Response::error('Collection name is required.');
    if (strlen($name) > 255) Response::error('Name must be at most 255 characters.');
    if (!in_array($visibility, ['private', 'shared', 'public'])) $visibility = 'private';

    $id         = Collection::create($userId, $name, $description, $visibility);
    $collection = Collection::findById($id, $userId);
    Response::success($collection, 201, 'Collection created');

} else {
    Response::methodNotAllowed();
}
