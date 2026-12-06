<?php
declare(strict_types=1);

require_once __DIR__ . '/config/bootstrap.php';

$method = requireMethod(['GET', 'POST']);
$pdo = getDb();

if ($method === 'GET') {
    $userId = requireAuth();

    $ordersStmt = $pdo->prepare("
        SELECT id, customer_name, customer_email, phone, shipping_address, total_amount, status, created_at
        FROM orders
        WHERE user_id = :user_id
        ORDER BY created_at DESC, id DESC
    ");
    $ordersStmt->execute([':user_id' => $userId]);
    $orders = $ordersStmt->fetchAll();

    if (count($orders) === 0) {
        jsonResponse(['orders' => []]);
    }

    $orderIds = array_map(static fn(array $o): int => (int) $o['id'], $orders);
    $placeholders = implode(',', array_fill(0, count($orderIds), '?'));

    $itemsStmt = $pdo->prepare("
        SELECT order_id, product_id, product_name, unit_price, quantity
        FROM order_items
        WHERE order_id IN ($placeholders)
        ORDER BY id ASC
    ");
    $itemsStmt->execute($orderIds);
    $allItems = $itemsStmt->fetchAll();

    $itemsByOrder = [];
    foreach ($allItems as $item) {
        $oid = (int) $item['order_id'];
        $itemsByOrder[$oid][] = [
            'product_id' => $item['product_id'] !== null ? (int) $item['product_id'] : null,
            'product_name' => $item['product_name'],
            'unit_price' => (int) $item['unit_price'],
            'quantity' => (int) $item['quantity'],
        ];
    }

    $result = array_map(static function (array $o) use ($itemsByOrder): array {
        $oid = (int) $o['id'];
        return [
            'id' => $oid,
            'customer_name' => $o['customer_name'],
            'customer_email' => $o['customer_email'],
            'phone' => $o['phone'],
            'shipping_address' => $o['shipping_address'],
            'total_amount' => (int) $o['total_amount'],
            'status' => $o['status'],
            'created_at' => $o['created_at'],
            'items' => $itemsByOrder[$oid] ?? [],
        ];
    }, $orders);

    jsonResponse(['orders' => $result]);
}

// POST: place order (guest or logged-in user)
$body = readJsonBody();

$customerName = trim((string) ($body['customer_name'] ?? ''));
$customerEmail = strtolower(trim((string) ($body['customer_email'] ?? '')));
$phone = trim((string) ($body['phone'] ?? ''));
$shippingAddress = trim((string) ($body['shipping_address'] ?? ''));
$rawItems = $body['items'] ?? [];

if ($customerName === '') {
    jsonError('Full name is required.', 422);
}
if (!filter_var($customerEmail, FILTER_VALIDATE_EMAIL)) {
    jsonError('A valid email address is required.', 422);
}
if ($phone === '') {
    jsonError('Phone number is required.', 422);
}
if ($shippingAddress === '') {
    jsonError('Shipping address is required.', 422);
}
if (!is_array($rawItems) || count($rawItems) === 0) {
    jsonError('Your cart is empty.', 422);
}

$requestedQuantities = [];
foreach ($rawItems as $entry) {
    if (!is_array($entry)) {
        continue;
    }
    $pid = (int) ($entry['product_id'] ?? 0);
    $qty = (int) ($entry['quantity'] ?? 0);
    if ($pid > 0 && $qty > 0) {
        $requestedQuantities[$pid] = ($requestedQuantities[$pid] ?? 0) + $qty;
    }
}

if (count($requestedQuantities) === 0) {
    jsonError('No valid items in order.', 422);
}

$productIds = array_keys($requestedQuantities);
$placeholders = implode(',', array_fill(0, count($productIds), '?'));
$prodStmt = $pdo->prepare("SELECT id, name, price FROM products WHERE id IN ($placeholders)");
$prodStmt->execute($productIds);
$dbProducts = $prodStmt->fetchAll();

$productMap = [];
foreach ($dbProducts as $p) {
    $productMap[(int) $p['id']] = $p;
}

if (count($productMap) !== count($productIds)) {
    jsonError('One or more products in your order no longer exist.', 422);
}

$totalAmount = 0;
$lineItems = [];
foreach ($requestedQuantities as $pid => $qty) {
    $prod = $productMap[$pid];
    $unitPrice = (int) $prod['price'];
    $totalAmount += $unitPrice * $qty;
    $lineItems[] = [
        'product_id' => $pid,
        'product_name' => $prod['name'],
        'unit_price' => $unitPrice,
        'quantity' => $qty,
    ];
}

$userId = currentUserId();

$pdo->beginTransaction();
try {
    $orderStmt = $pdo->prepare("
        INSERT INTO orders (user_id, customer_name, customer_email, phone, shipping_address, total_amount, status)
        VALUES (:user_id, :customer_name, :customer_email, :phone, :shipping_address, :total_amount, 'pending')
    ");
    $orderStmt->execute([
        ':user_id' => $userId,
        ':customer_name' => $customerName,
        ':customer_email' => $customerEmail,
        ':phone' => $phone,
        ':shipping_address' => $shippingAddress,
        ':total_amount' => $totalAmount,
    ]);

    $orderId = (int) $pdo->lastInsertId();

    $itemStmt = $pdo->prepare("
        INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
        VALUES (:order_id, :product_id, :product_name, :unit_price, :quantity)
    ");

    foreach ($lineItems as $li) {
        $itemStmt->execute([
            ':order_id' => $orderId,
            ':product_id' => $li['product_id'],
            ':product_name' => $li['product_name'],
            ':unit_price' => $li['unit_price'],
            ':quantity' => $li['quantity'],
        ]);
    }

    if ($userId !== null) {
        $clearStmt = $pdo->prepare('DELETE FROM cart_items WHERE user_id = :user_id');
        $clearStmt->execute([':user_id' => $userId]);
    }

    $pdo->commit();

    jsonResponse([
        'order' => [
            'id' => $orderId,
            'customer_name' => $customerName,
            'customer_email' => $customerEmail,
            'phone' => $phone,
            'shipping_address' => $shippingAddress,
            'total_amount' => $totalAmount,
            'status' => 'pending',
            'items' => $lineItems,
        ],
    ], 201);
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
