<?php
require 'vendor/autoload.php'; // Africa's Talking SDK
use africastalking\SDK\AfricasTalking;

// 🔐 Set your Africa's Talking credentials
$username = "sandbox"; // or your live username
$apiKey   = "gfEsNUTUd"; // <-- insert your actual API key

// Initialize SDK
$AT = new AfricasTalking($username, $apiKey);
$sms = $AT->sms();


/**
 * Function to send SMS
 */
function sendSMS($phone, $message) {
    global $sms;

    try {
        $result = $sms->send([
            'to'      => $phone,
            'message' => $message
        ]);
        return json_encode($result); // return API response
    } catch (Exception $e) {
        return "Error: " . $e->getMessage();
    }
}

/**
 * Function to log SMS to database
 */
function logSMS($conn, $phone, $message, $response) {
    $stmt = $conn->prepare("INSERT INTO sms_logs (phone, message, response, sent_at) VALUES (?, ?, ?, NOW())");
    $stmt->bind_param("sss", $phone, $message, $response);
    $stmt->execute();
}
?>