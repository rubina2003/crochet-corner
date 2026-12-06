<?php
declare(strict_types=1);

require_once __DIR__ . '/config/bootstrap.php';

requireMethod(['GET']);
$pdo = getDb();

$slug = isset($_GET['slug']) ? trim((string) $_GET['slug']) : '';
$featured = isset($_GET['featured']) ? trim((string) $_GET['featured']) : '';

$conditions = [];
$params = [];

if ($slug !== '') {
    $conditions[] = 'c.slug = :slug';
    $params[':slug'] = $slug;
}

if ($featured === '1') {
    $conditions[] = 'c.featured_on_home = 1';
}

$where = $conditions ? ('WHERE ' . implode(' AND ', $conditions)) : '';

$sql = "
    SELECT
        c.id,
        c.slug,
        c.name,
        c.description,
        c.image,
        c.featured_on_home,
        c.sort_order,
        COUNT(p.id) AS product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    $where
    GROUP BY c.id
    ORDER BY c.sort_order ASC, c.id ASC
";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll();

$categories = array_map(static function (array $row): array {
    return [
        'id' => (int) $row['id'],
        'slug' => $row['slug'],
        'name' => $row['name'],
        'description' => $row['description'],
        'image' => $row['image'],
        'featured_on_home' => (bool) $row['featured_on_home'],
        'sort_order' => (int) $row['sort_order'],
        'product_count' => (int) $row['product_count'],
    ];
}, $rows);

if ($slug !== '') {
    if (count($categories) === 0) {
        jsonError('Category not found', 404);
    }
    jsonResponse([
        'categories' => $categories,
        'category' => $categories[0],
    ]);
}

jsonResponse(['categories' => $categories]);
