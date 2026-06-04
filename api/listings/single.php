<?php
require_once __DIR__ . '/../bootstrap.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/models/Listing.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') Response::methodNotAllowed();

$userId = requireAuth();
$id     = (int) ($_GET['id'] ?? 0);

if (!$id) Response::error('Listing ID is required.');

$deleted = Listing::delete($id, $userId);
if (!$deleted) Response::notFound('Listing not found or not yours.');

Response::success(null, 200, 'Listing removed');
