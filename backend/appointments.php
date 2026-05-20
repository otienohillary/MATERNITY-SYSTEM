<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT * FROM appointments ORDER BY appointment_date DESC");
    echo json_encode($stmt->fetchAll());
    
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("INSERT INTO appointments (patient_name, phone, visit_type, appointment_date) 
                           VALUES (?, ?, ?, ?)");
    $stmt->execute([
        $data['patientName'],
        $data['phone'],
        $data['visitType'],
        $data['appointmentDate']
    ]);
    
    echo json_encode(['success' => true, 'message' => '✅ Appointment booked!']);
    
} elseif ($method === 'DELETE') {
    $id = basename($_SERVER['REQUEST_URI']);
    $stmt = $pdo->prepare("DELETE FROM appointments WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(['success' => true, 'message' => 'Cancelled',]);
}
?>