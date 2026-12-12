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
const MAX_PRO_STUNDE = 5;                // Anfragen je Absender (gehashte IP) und Stunde

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

/* Kurze Fehlertexte je Sprache, damit der Besucher weiß, was zu tun ist */
const FEHLER = [
    'de' => [400 => 'Das hat nicht geklappt. Bitte laden Sie die Seite neu und versuchen Sie es noch einmal.', 413 => 'Die Anhänge sind zu groß. Erlaubt sind bis zu 5 Dateien mit zusammen 10 MB.', 415 => 'Dieser Dateityp geht leider nicht. Erlaubt sind JPG, PNG und PDF.', 422 => 'Bitte prüfen Sie Name und E-Mail-Adresse.', 429 => 'Sie haben in kurzer Zeit mehrere Anfragen gesendet. Bitte versuchen Sie es später noch einmal.', 500 => 'Der Versand hat nicht funktioniert. Bitte schreiben Sie uns direkt an info@rackrail-solutions.com.'],
    'en' => [400 => 'That did not work. Please reload the page and try again.', 413 => 'The attachments are too large. Up to 5 files with 10 MB in total are allowed.', 415 => 'This file type is not supported. JPG, PNG and PDF are allowed.', 422 => 'Please check your name and email address.', 429 => 'You have sent several requests in a short time. Please try again later.', 500 => 'Sending failed. Please email us directly at info@rackrail-solutions.com.'],
    'ru' => [400 => 'Не получилось. Пожалуйста, обновите страницу и попробуйте ещё раз.', 413 => 'Вложения слишком большие. Допускается до 5 файлов общим объёмом 10 МБ.', 415 => 'Этот тип файла не поддерживается. Допускаются JPG, PNG и PDF.', 422 => 'Пожалуйста, проверьте имя и адрес электронной почты.', 429 => 'Вы отправили несколько запросов за короткое время. Пожалуйста, повторите попытку позже.', 500 => 'Отправка не удалась. Пожалуйста, напишите нам напрямую: info@rackrail-solutions.com.'],
    'ar' => [400 => 'لم ينجح ذلك. يرجى إعادة تحميل الصفحة والمحاولة مرة أخرى.', 413 => 'المرفقات كبيرة جداً. يُسمح بما يصل إلى 5 ملفات بحجم إجمالي 10 ميغابايت.', 415 => 'نوع الملف هذا غير مدعوم. المسموح: JPG وPNG وPDF.', 422 => 'يرجى التحقق من الاسم وعنوان البريد الإلكتروني.', 429 => 'لقد أرسلت عدة طلبات في وقت قصير. يرجى المحاولة لاحقاً.', 500 => 'فشل الإرسال. يرجى مراسلتنا مباشرة على info@rackrail-solutions.com.'],
    'it' => [400 => 'Non ha funzionato. Ricarichi la pagina e riprovi.', 413 => 'Gli allegati sono troppo grandi. Sono ammessi fino a 5 file per un totale di 10 MB.', 415 => 'Questo tipo di file non è supportato. Sono ammessi JPG, PNG e PDF.', 422 => 'Controlli nome e indirizzo e-mail.', 429 => 'Ha inviato diverse richieste in poco tempo. Riprovi più tardi.', 500 => 'Invio non riuscito. Ci scriva direttamente a info@rackrail-solutions.com.'],
    'es' => [400 => 'No ha funcionado. Recargue la página e inténtelo de nuevo.', 413 => 'Los archivos adjuntos son demasiado grandes. Se permiten hasta 5 archivos con un total de 10 MB.', 415 => 'Este tipo de archivo no es compatible. Se permiten JPG, PNG y PDF.', 422 => 'Compruebe su nombre y su dirección de correo electrónico.', 429 => 'Ha enviado varias solicitudes en poco tiempo. Inténtelo de nuevo más tarde.', 500 => 'El envío ha fallado. Escríbanos directamente a info@rackrail-solutions.com.'],
    'fr' => [400 => 'Cela n\'a pas fonctionné. Veuillez recharger la page et réessayer.', 413 => 'Les pièces jointes sont trop volumineuses. Jusqu\'à 5 fichiers, 10 Mo au total.', 415 => 'Ce type de fichier n\'est pas accepté. JPG, PNG et PDF sont autorisés.', 422 => 'Veuillez vérifier votre nom et votre adresse e-mail.', 429 => 'Vous avez envoyé plusieurs demandes en peu de temps. Veuillez réessayer plus tard.', 500 => 'L\'envoi a échoué. Écrivez-nous directement à info@rackrail-solutions.com.'],
];

function antwort(bool $ok, int $status = 200, string $text = ''): void {
    http_response_code($status);
    $out = ['ok' => $ok];
    if ($text === '' && !$ok) {
        $l = isset($_POST['sprache']) && is_string($_POST['sprache']) ? substr($_POST['sprache'], 0, 2) : 'de';
        $text = FEHLER[$l][$status] ?? FEHLER['de'][$status] ?? '';
    }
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
if ($t0 < 10000000) {
    // Neue Form: Sekunden auf der Seite (vom Browser gemessen), unabhängig von der Uhr des Besuchers
    if ($t0 < MIN_SEKUNDEN) { antwort(false, 400); }
} else {
    // Alte Form: Zeitstempel. Geht die Uhr des Besuchers vor (negative Differenz), nicht ablehnen.
    $diff = time() - $t0;
    if ($diff >= 0 && $diff < MIN_SEKUNDEN) { antwort(false, 400); }
}

/* Ratenbegrenzung: höchstens MAX_PRO_STUNDE Anfragen je Absender und Stunde.
   Gespeichert wird nur ein Hash der IP-Adresse mit Zeitstempeln, gelöscht nach einer Stunde. */
$rlDatei = sys_get_temp_dir() . '/rr_' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . __FILE__);
$jetzt   = time();
$treffer = array_values(array_filter((array) json_decode((string) @file_get_contents($rlDatei), true),
           static fn($t) => is_int($t) && $t > $jetzt - 3600));
if (count($treffer) >= MAX_PRO_STUNDE) { antwort(false, 429); }
$treffer[] = $jetzt;
@file_put_contents($rlDatei, json_encode($treffer), LOCK_EX);

$name    = feld('name', 120);
$firma   = feld('firma', 160);
$mail    = feld('email', 200);
$telefon = feld('telefon', 60);
$anlage  = feld('anlage', 120);
$text    = isset($_POST['nachricht']) && is_string($_POST['nachricht']) ? mb_substr(trim($_POST['nachricht']), 0, 5000) : '';
$einw    = isset($_POST['einwilligung']);

if ($name === '' || $text === '' || !$einw) { antwort(false, 422); }
if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) { antwort(false, 422); }
if (preg_match('/["<>,;\\\\]/', $mail . $name)) { antwort(false, 422); }   // nichts, was die Antwortadresse verbiegen kann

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
    'Reply-To: =?UTF-8?B?' . base64_encode($name) . '?= <' . $mail . '>',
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
