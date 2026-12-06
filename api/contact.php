<?php
declare(strict_types=1);

require_once __DIR__ . '/config/bootstrap.php';

requireMethod(['POST']);
$body = readJsonBody();

$fullName = trim((string) ($body['full_name'] ?? ''));
$email = strtolower(trim((string) ($body['email'] ?? '')));
$message = trim((string) ($body['message'] ?? ''));

if ($fullName === '') {
    jsonError('Full name is required.', 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonError('Please provide a valid email address.', 422);
}
if ($message === '') {
    jsonError('Message cannot be empty.', 422);
}

$pdo = getDb();
$stmt = $pdo->prepare(
    'INSERT INTO contact_messages (full_name, email, message) VALUES (:full_name, :email, :message)'
);
$stmt->execute([
    ':full_name' => $fullName,
    ':email' => $email,
    ':message' => $message,
]);

jsonResponse([
    'ok' => true,
    'message' => 'Thank you for reaching out! We will get back to you soon.',
], 201);
