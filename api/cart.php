<?php
declare(strict_types=1);

require_once __DIR__ . '/config/bootstrap.php';

$method = requireMethod(['GET', 'POST', 'PUT', 'DELETE']);
$userId = requireAuth();
$pdo = getDb();

function fetchCartItems(PDO $pdo, int $userId): array
{
    $stmt = $pdo->prepare("
        SELECT
            ci.product_id,
            ci.quantity,
            p.name,
            p.price,
            p.price_unit,
            p.image,
            c.slug AS category_slug
        FROM cart_items ci
        INNER JOIN products p ON p.id = ci.product_id
        INNER JOIN categories c ON c.id = p.category_id
        WHERE ci.user_id = :user_id
        ORDER BY ci.created_at ASC, ci.id ASC
    ");
    $stmt->execute([':user_id' => $userId]);
    $rows = $stmt->fetchAll();

    return array_map(static function (array $row): array {
        return [
            'product_id' => (int) $row['product_id'],
            'quantity' => (int) $row['quantity'],
            'name' => $row['name'],
            'price' => (int) $row['price'],
            'price_unit' => $row['price_unit'],
            'image' => $row['image'],
            'category_slug' => $row['category_slug'],
        ];
    }, $rows);
}

function upsertCartItem(PDO $pdo, int $userId, int $productId, int $quantity): void
{
    if ($productId <= 0 || $quantity <= 0) {
        return;
    }

    $exists = $pdo->prepare('SELECT id FROM products WHERE id = :id LIMIT 1');
    $exists->execute([':id' => $productId]);
    if (!$exists->fetch()) {
        return;
    }

    $stmt = $pdo->prepare("
        INSERT INTO cart_items (user_id, product_id, quantity)
        VALUES (:user_id, :product_id, :quantity)
        ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)
    ");
    $stmt->execute([
        ':user_id' => $userId,
        ':product_id' => $productId,
        ':quantity' => $quantity,
    ]);
}

if ($method === 'GET') {
    jsonResponse(['items' => fetchCartItems($pdo, $userId)]);
}

if ($method === 'POST') {
    $body = readJsonBody();

    if (isset($body['items']) && is_array($body['items'])) {
        foreach ($body['items'] as $item) {
            if (!is_array($item)) {
                continue;
            }
            $pid = (int) ($item['product_id'] ?? 0);
            $qty = (int) ($item['quantity'] ?? 1);
            upsertCartItem($pdo, $userId, $pid, $qty);
        }
        jsonResponse(['items' => fetchCartItems($pdo, $userId)]);
    }

    $productId = (int) ($body['product_id'] ?? 0);
    $quantity = isset($body['quantity']) ? (int) $body['quantity'] : 1;

    if ($productId <= 0 || $quantity <= 0) {
        jsonError('Valid product_id and positive quantity are required.', 422);
    }

    $exists = $pdo->prepare('SELECT id FROM products WHERE id = :id LIMIT 1');
    $exists->execute([':id' => $productId]);
    if (!$exists->fetch()) {
        jsonError('Product not found.', 404);
    }

    upsertCartItem($pdo, $userId, $productId, $quantity);
    jsonResponse(['items' => fetchCartItems($pdo, $userId)], 201);
}

if ($method === 'PUT') {
    $body = readJsonBody();
    $productId = (int) ($body['product_id'] ?? 0);
    $quantity = (int) ($body['quantity'] ?? 0);

    if ($productId <= 0) {
        jsonError('Valid product_id is required.', 422);
    }

    if ($quantity <= 0) {
        $del = $pdo->prepare('DELETE FROM cart_items WHERE user_id = :user_id AND product_id = :product_id');
        $del->execute([':user_id' => $userId, ':product_id' => $productId]);
    } else {
        $upd = $pdo->prepare('UPDATE cart_items SET quantity = :quantity WHERE user_id = :user_id AND product_id = :product_id');
        $upd->execute([
            ':quantity' => $quantity,
            ':user_id' => $userId,
            ':product_id' => $productId,
        ]);
    }

    jsonResponse(['items' => fetchCartItems($pdo, $userId)]);
}

// DELETE
$productId = isset($_GET['product_id']) ? (int) $_GET['product_id'] : 0;
if ($productId > 0) {
    $del = $pdo->prepare('DELETE FROM cart_items WHERE user_id = :user_id AND product_id = :product_id');
    $del->execute([':user_id' => $userId, ':product_id' => $productId]);
} else {
    $del = $pdo->prepare('DELETE FROM cart_items WHERE user_id = :user_id');
    $del->execute([':user_id' => $userId]);
}

jsonResponse(['items' => fetchCartItems($pdo, $userId)]);
