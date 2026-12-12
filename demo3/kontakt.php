<?php
/*
 * RackRail Solutions: Kontaktformular für Alfahosting (PHP 8).
 * Nimmt die Anfrage entgegen und sendet sie samt Anhängen per E-Mail.
 * Es wird nichts auf dem Server gespeichert. Antwort immer als JSON.
 *
 * Vor dem Livegang anpassen:
 *   EMPFAENGER  Postfach, das die Anfragen bekommt
 *   ABSENDER    Adresse der eigenen Domain (der Hoster verlangt einen Absender der eigenen Domain)
 */
declare(strict_types=1);
ini_set('display_errors', '0');
date_default_timezone_set('Europe/Berlin');

const EMPFAENGER   = 'info@rackrail-solutions.com';
const ABSENDER     = 'formular@rackrail-solutions.com';
const MAX_GESAMT   = 10 * 1024 * 1024;   // 10 MB für alle Anhänge zusammen
const MAX_DATEIEN  = 5;
const MIN_SEKUNDEN = 3;                  // schneller ausgefüllt = vermutlich Bot
const ERLAUBT      = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'application/pdf' => 'pdf'];

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function antwort(bool $ok, int $status = 200, string $text = ''): void {
    http_response_code($status);
    $out = ['ok' => $ok];
    if ($text !== '') { $out['text'] = $text; }
    echo json_encode($out, JSON_UNESCAPED_UNICODE);
    exit;
}
function feld(string $name, int $max = 200): string {
    $v = isset($_POST[$name]) && is_string($_POST[$name]) ? $_POST[$name] : '';
    $v = trim(str_replace(["\r", "\n", "\0"], ' ', $v));   // keine Zeilenumbrüche: schützt die Kopfzeilen
    return mb_substr($v, 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { antwort(false, 405); }

/* Nur Anfragen von der eigenen Seite */
$host   = $_SERVER['HTTP_HOST'] ?? '';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== $host) { antwort(false, 403); }

/* Spam-Schutz: verstecktes Feld und Mindestzeit */
if (feld('website') !== '') { antwort(true); }               // Bot bekommt "ok", es wird nichts gesendet
$t0 = (int) feld('t0', 20);
if ($t0 <= 0 || time() - $t0 < MIN_SEKUNDEN) { antwort(false, 400); }

$name    = feld('name', 120);
$firma   = feld('firma', 160);
$mail    = feld('email', 200);
$telefon = feld('telefon', 60);
$anlage  = feld('anlage', 120);
$text    = isset($_POST['nachricht']) && is_string($_POST['nachricht']) ? mb_substr(trim($_POST['nachricht']), 0, 5000) : '';
$einw    = isset($_POST['einwilligung']);

if ($name === '' || $text === '' || !$einw) { antwort(false, 422); }
if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) { antwort(false, 422); }

/* Anhänge prüfen: Anzahl, Größe, echter Dateityp */
$anhaenge = [];
if (!empty($_FILES['anhang']) && is_array($_FILES['anhang']['name'])) {
    $f = $_FILES['anhang'];
    $summe = 0;
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    foreach ($f['name'] as $i => $orig) {
        if (($f['error'][$i] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) { continue; }
        if ($f['error'][$i] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'][$i])) { antwort(false, 400); }
        if (count($anhaenge) >= MAX_DATEIEN) { antwort(false, 413); }
        $summe += (int) $f['size'][$i];
        if ($summe > MAX_GESAMT) { antwort(false, 413); }
        $mime = $finfo->file($f['tmp_name'][$i]) ?: '';
        if (!isset(ERLAUBT[$mime])) { antwort(false, 415); }
        $basis = preg_replace('/[^A-Za-z0-9._-]+/', '_', pathinfo((string) $orig, PATHINFO_FILENAME)) ?: 'datei';
        $anhaenge[] = [
            'name' => mb_substr($basis, 0, 60) . '.' . ERLAUBT[$mime],
            'mime' => $mime,
            'data' => (string) file_get_contents($f['tmp_name'][$i]),
        ];
    }
}

/* E-Mail zusammenbauen */
$betreff = 'Anfrage über die Website: ' . ($anlage !== '' ? $anlage : 'allgemein');
$inhalt  = "Neue Anfrage über rackrail-solutions\n\n"
         . "Name:    $name\nFirma:   $firma\nE-Mail:  $mail\nTelefon: $telefon\nAnlage:  $anlage\n\n"
         . "Nachricht:\n$text\n\n"
         . 'Anhänge: ' . count($anhaenge) . "\n"
         . 'Eingang: ' . date('d.m.Y H:i') . "\n";

$grenze  = 'rr_' . bin2hex(random_bytes(12));
$kopf    = [
    'From: RackRail Solutions Website <' . ABSENDER . '>',
    'Reply-To: ' . mb_encode_mimeheader($name, 'UTF-8', 'Q') . ' <' . $mail . '>',
    'MIME-Version: 1.0',
    'Content-Type: multipart/mixed; boundary="' . $grenze . '"',
];
$body  = "--$grenze\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
       . chunk_split(base64_encode($inhalt)) . "\r\n";
foreach ($anhaenge as $a) {
    $body .= "--$grenze\r\nContent-Type: {$a['mime']}; name=\"{$a['name']}\"\r\n"
           . "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"{$a['name']}\"\r\n\r\n"
           . chunk_split(base64_encode($a['data'])) . "\r\n";
}
$body .= "--$grenze--\r\n";

$ok = mail(EMPFAENGER, mb_encode_mimeheader($betreff, 'UTF-8', 'Q'), $body, implode("\r\n", $kopf), '-f' . ABSENDER);
antwort($ok, $ok ? 200 : 500);
