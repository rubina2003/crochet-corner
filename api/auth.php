<?php
declare(strict_types=1);

require_once __DIR__ . '/config/bootstrap.php';

$method = requireMethod(['GET', 'POST']);
$action = isset($_GET['action']) ? trim((string) $_GET['action']) : '';
$pdo = getDb();

if ($method === 'GET' && $action === 'me') {
    $userId = currentUserId();
    if ($userId === null) {
        jsonResponse(['user' => null]);
    }

    $stmt = $pdo->prepare('SELECT id, full_name, email FROM users WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $userId]);
    $user = $stmt->fetch();

    if (!$user) {
        unset($_SESSION['user_id']);
        jsonResponse(['user' => null]);
    }

    jsonResponse([
        'user' => [
            'id' => (int) $user['id'],
            'full_name' => $user['full_name'],
            'email' => $user['email'],
        ],
    ]);
}

if ($method !== 'POST') {
    jsonError('Invalid action or method', 400);
}

$body = readJsonBody();

if ($action === 'register') {
    $fullName = trim((string) ($body['full_name'] ?? ''));
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');

    if ($fullName === '' || mb_strlen($fullName) < 2) {
        jsonError('Full name must be at least 2 characters.', 422);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonError('Please provide a valid email address.', 422);
    }
    if (strlen($password) < 6) {
        jsonError('Password must be at least 6 characters.', 422);
    }

    $check = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
    $check->execute([':email' => $email]);
    if ($check->fetch()) {
        jsonError('An account with this email already exists.', 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $insert = $pdo->prepare(
        'INSERT INTO users (full_name, email, password_hash) VALUES (:full_name, :email, :password_hash)'
    );
    $insert->execute([
        ':full_name' => $fullName,
        ':email' => $email,
        ':password_hash' => $hash,
    ]);

    $userId = (int) $pdo->lastInsertId();
    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;

    jsonResponse([
        'user' => [
            'id' => $userId,
            'full_name' => $fullName,
            'email' => $email,
        ],
    ], 201);
}

if ($action === 'login') {
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
        jsonError('Email and password are required.', 422);
    }

    $stmt = $pdo->prepare('SELECT id, full_name, email, password_hash FROM users WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        jsonError('Invalid email or password.', 401);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];

    jsonResponse([
        'user' => [
            'id' => (int) $user['id'],
            'full_name' => $user['full_name'],
            'email' => $user['email'],
        ],
    ]);
}

if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            (bool) $params['secure'],
            (bool) $params['httponly']
        );
    }
    session_destroy();
    jsonResponse(['ok' => true]);
}

jsonError('Unknown auth action', 400);
