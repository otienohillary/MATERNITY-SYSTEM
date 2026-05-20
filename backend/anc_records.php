<?php
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $stmt = $pdo->prepare("UPDATE anc_records 
                           SET last_anc = ?, next_visit = ?, anc_count = anc_count + 1 
                           WHERE patient_no = ?");
    $stmt->execute([$data['lastANCdate'], $data['nextVisitDate'], $data['patientNo']]);
    
    echo json_encode(['success' => true, 'message' => '✅ ANC Visit Recorded!']);
}
?>