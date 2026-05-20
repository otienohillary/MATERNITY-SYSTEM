<?php
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['name']) || !isset($data['phone']) || !isset($data['password'])) {
    echo json_encode(['success' => false, 'message' => 'All fields required']);
    exit();
}

$stmt = $pdo->prepare("SELECT phone FROM patients WHERE phone = ?");
$stmt->execute([$data['phone']]);
if ($stmt->fetch()) {
    echo json_encode(['success' => false, 'message' => 'Phone already registered']);
    exit();
}

$patientNo = 'KCH' . rand(10000, 99999);

try {
    $stmt = $pdo->prepare("INSERT INTO patients (patient_no, name, age, gender, phone, address, password) 
                           VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        $patientNo,
        $data['name'],
        $data['age'] ?? null,
        $data['gender'] ?? 'Female',
        $data['phone'],
        $data['address'] ?? '',
        $data['password']
    ]);
    
    $stmt2 = $pdo->prepare("INSERT INTO anc_records (patient_no, name) VALUES (?, ?)");
    $stmt2->execute([$patientNo, $data['name']]);
    
    echo json_encode([
        'success' => true,
        'patientNo' => $patientNo,
        'message' => "✅ Registered! Your Patient No: $patientNo"
    ]);
} catch(PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Registration failed']);
}
?>