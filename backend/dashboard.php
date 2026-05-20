<?php
require_once 'config.php';

$totalMothers = $pdo->query("SELECT COUNT(*) FROM patients")->fetchColumn();
$totalAncVisits = $pdo->query("SELECT SUM(anc_count) FROM anc_records")->fetchColumn();
$upcomingVisits = $pdo->query("SELECT COUNT(*) FROM anc_records WHERE next_visit > CURDATE()")->fetchColumn();

$patients = $pdo->query("
    SELECT p.name, p.patient_no, a.last_anc, a.next_visit, a.anc_count 
    FROM patients p 
    LEFT JOIN anc_records a ON p.patient_no = a.patient_no 
    ORDER BY p.created_at DESC LIMIT 8
")->fetchAll();

echo json_encode([
    'stats' => [
        'totalMothers' => (int)$totalMothers,
        'totalAncVisits' => (int)$totalAncVisits,
        'upcomingVisits' => (int)$upcomingVisits
    ],
    'patients' => $patients
]);
?>