<?php
/**
 * ORA Infrastructure LLP — Lead Capture Mailer
 * Sends consultation inquiries directly to leads@ora-infra.com
 *
 * NOTE ON PHP mail():
 * - On cPanel / Apache shared hosting with local Sendmail/Postfix + SPF/DKIM
 *   records configured for ora-infra.com, PHP mail() works out of the box.
 * - If your server disables mail() or sends to spam, switch to authenticated
 *   SMTP (e.g. PHPMailer with your ora-infra.com mailbox credentials).
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed.']);
    exit;
}

// Honeypot anti-spam check (bots often fill hidden fields)
$honeypot = trim((string)($_POST['website'] ?? ''));
if ($honeypot !== '') {
    echo json_encode(['ok' => true, 'message' => 'Thank you. Your inquiry has been received.']);
    exit;
}

function clean_header_value(string $val): string
{
    return trim(str_replace(["\r", "\n", "%0a", "%0d"], '', $val));
}

function clean_text(string $val): string
{
    return trim(strip_tags($val));
}

$name      = clean_header_value((string)($_POST['name'] ?? ''));
$emailRaw  = clean_header_value((string)($_POST['email'] ?? ''));
$phone     = clean_text((string)($_POST['phone'] ?? ''));
$villaType = clean_text((string)($_POST['villa_type'] ?? ''));
$message   = clean_text((string)($_POST['message'] ?? ''));

$email = filter_var($emailRaw, FILTER_VALIDATE_EMAIL);

if ($name === '' || $email === false || $phone === '') {
    http_response_code(422);
    echo json_encode([
        'ok'      => false,
        'message' => 'Please enter your full name, a valid email address, and your phone number.'
    ]);
    exit;
}

$to      = 'leads@ora-infra.com';
$subject = 'New Villa Consultation Lead: ' . $name;

$bodyLines = [
    'New Lead Received from www.ora-infra.com',
    '========================================',
    'Name:         ' . $name,
    'Email:        ' . $email,
    'Phone:        ' . $phone,
    'City / Villa: ' . ($villaType !== '' ? $villaType : 'Not specified'),
    '',
    'Project Notes:',
    ($message !== '' ? $message : 'No additional notes provided.'),
    '',
    '----------------------------------------',
    'Submitted At: ' . date('Y-m-d H:i:s T'),
    'IP Address:   ' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'),
];
$body = implode("\r\n", $bodyLines);

// Use a domain-matched From header so SPF/DMARC checks pass on the mail server
$headers = [
    'From: ORA Infrastructure Website <no-reply@ora-infra.com>',
    'Reply-To: ' . $name . ' <' . $email . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: PHP/' . phpversion(),
];

$sent = @mail($to, $subject, $body, implode("\r\n", $headers));

if ($sent) {
    echo json_encode([
        'ok'      => true,
        'message' => 'Thank you! Your villa inquiry has been sent to our team at leads@ora-infra.com.'
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'ok'      => false,
        'message' => 'We could not send your inquiry via server mail(). Please email leads@ora-infra.com or call +91 4972700576.'
    ]);
}
