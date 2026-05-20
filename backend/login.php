<?php
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['patientNo']) || !isset($data['password'])) {
    echo json_encode(['success' => false, 'message' => 'Patient No and password required']);
    exit();
}

$stmt = $pdo->prepare("SELECT * FROM patients WHERE patient_no = ? AND password = ?");
$stmt->execute([$data['patientNo'], $data['password']]);
$user = $stmt->fetch();

if ($user) {
    echo json_encode([
        'success' => true,
        'name' => $user['name'],
        'patientNo' => $user['patient_no'],
        'message' => "✅ Welcome back, {$user['name']}!"
    ]);
} else {
    echo json_encode(['success' => false, 'message' => '❌ Invalid Patient No or Password']);
}
?>