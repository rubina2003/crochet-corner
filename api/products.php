<?php
declare(strict_types=1);

require_once __DIR__ . '/config/bootstrap.php';

requireMethod(['GET']);
$pdo = getDb();

$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$category = isset($_GET['category']) ? trim((string) $_GET['category']) : '';
$featured = isset($_GET['featured']) ? trim((string) $_GET['featured']) : '';
$query = isset($_GET['q']) ? trim((string) $_GET['q']) : '';

$conditions = [];
$params = [];

if ($id > 0) {
    $conditions[] = 'p.id = :id';
    $params[':id'] = $id;
}

if ($category !== '') {
    $conditions[] = 'c.slug = :category';
    $params[':category'] = $category;
}

if ($featured === '1') {
    $conditions[] = 'p.is_featured = 1';
}

if ($query !== '') {
    $conditions[] = '(p.name LIKE :q OR c.name LIKE :q2)';
    $like = '%' . $query . '%';
    $params[':q'] = $like;
    $params[':q2'] = $like;
}

$where = $conditions ? ('WHERE ' . implode(' AND ', $conditions)) : '';

$sql = "
    SELECT
        p.id,
        p.category_id,
        c.slug AS category_slug,
        c.name AS category_name,
        p.name,
        p.price,
        p.price_unit,
        p.image,
        p.is_featured
    FROM products p
    INNER JOIN categories c ON c.id = p.category_id
    $where
    ORDER BY p.id ASC
";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll();

$products = array_map(static function (array $row): array {
    return [
        'id' => (int) $row['id'],
        'category_id' => (int) $row['category_id'],
        'category_slug' => $row['category_slug'],
        'category_name' => $row['category_name'],
        'name' => $row['name'],
        'price' => (int) $row['price'],
        'price_unit' => $row['price_unit'],
        'image' => $row['image'],
        'is_featured' => (bool) $row['is_featured'],
    ];
}, $rows);

if ($id > 0) {
    if (count($products) === 0) {
        jsonError('Product not found', 404);
    }
    jsonResponse(['product' => $products[0]]);
}

jsonResponse(['products' => $products]);
