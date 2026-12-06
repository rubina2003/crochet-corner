<?php
declare(strict_types=1);

require_once __DIR__ . '/config/bootstrap.php';

$method = requireMethod(['GET', 'POST', 'DELETE']);
$userId = requireAuth();
$pdo = getDb();

function fetchWishlistItems(PDO $pdo, int $userId): array
{
    $stmt = $pdo->prepare("
        SELECT
            wi.product_id,
            p.name,
            p.price,
            p.price_unit,
            p.image,
            c.slug AS category_slug
        FROM wishlist_items wi
        INNER JOIN products p ON p.id = wi.product_id
        INNER JOIN categories c ON c.id = p.category_id
        WHERE wi.user_id = :user_id
        ORDER BY wi.created_at DESC, wi.id DESC
    ");
    $stmt->execute([':user_id' => $userId]);
    $rows = $stmt->fetchAll();

    return array_map(static function (array $row): array {
        return [
            'product_id' => (int) $row['product_id'],
            'name' => $row['name'],
            'price' => (int) $row['price'],
            'price_unit' => $row['price_unit'],
            'image' => $row['image'],
            'category_slug' => $row['category_slug'],
        ];
    }, $rows);
}

if ($method === 'GET') {
    jsonResponse(['items' => fetchWishlistItems($pdo, $userId)]);
}

if ($method === 'POST') {
    $body = readJsonBody();

    if (isset($body['product_ids']) && is_array($body['product_ids'])) {
        $check = $pdo->prepare('SELECT id FROM products WHERE id = :id LIMIT 1');
        $insert = $pdo->prepare('INSERT IGNORE INTO wishlist_items (user_id, product_id) VALUES (:user_id, :product_id)');

        foreach ($body['product_ids'] as $rawId) {
            $pid = (int) $rawId;
            if ($pid <= 0) {
                continue;
            }
            $check->execute([':id' => $pid]);
            if ($check->fetch()) {
                $insert->execute([':user_id' => $userId, ':product_id' => $pid]);
            }
        }

        jsonResponse(['items' => fetchWishlistItems($pdo, $userId)]);
    }

    $productId = (int) ($body['product_id'] ?? 0);
    if ($productId <= 0) {
        jsonError('Valid product_id is required.', 422);
    }

    $exists = $pdo->prepare('SELECT id FROM products WHERE id = :id LIMIT 1');
    $exists->execute([':id' => $productId]);
    if (!$exists->fetch()) {
        jsonError('Product not found.', 404);
    }

    $existing = $pdo->prepare('SELECT id FROM wishlist_items WHERE user_id = :user_id AND product_id = :product_id LIMIT 1');
    $existing->execute([':user_id' => $userId, ':product_id' => $productId]);

    if ($existing->fetch()) {
        $del = $pdo->prepare('DELETE FROM wishlist_items WHERE user_id = :user_id AND product_id = :product_id');
        $del->execute([':user_id' => $userId, ':product_id' => $productId]);
        $toggled = 'removed';
    } else {
        $ins = $pdo->prepare('INSERT INTO wishlist_items (user_id, product_id) VALUES (:user_id, :product_id)');
        $ins->execute([':user_id' => $userId, ':product_id' => $productId]);
        $toggled = 'added';
    }

    jsonResponse([
        'toggled' => $toggled,
        'items' => fetchWishlistItems($pdo, $userId),
    ]);
}

// DELETE
$productId = isset($_GET['product_id']) ? (int) $_GET['product_id'] : 0;
if ($productId <= 0) {
    jsonError('Valid product_id is required.', 422);
}

$del = $pdo->prepare('DELETE FROM wishlist_items WHERE user_id = :user_id AND product_id = :product_id');
$del->execute([':user_id' => $userId, ':product_id' => $productId]);

jsonResponse(['items' => fetchWishlistItems($pdo, $userId)]);
