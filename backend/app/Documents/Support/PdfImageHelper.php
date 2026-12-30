<?php

namespace App\Documents\Support;

use Illuminate\Support\Facades\Storage;

/**
 * Convertit une image stockée sur un disque Laravel en URI data: base64
 * compatible Dompdf (avec redimensionnement optionnel et conversion JPEG
 * lorsque GD est disponible, ou fallback natif JPEG/PNG sans GD).
 */
class PdfImageHelper
{
    private const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

    public static function toDataUri(string $disk, ?string $path, int $maxDimension = 600): ?string
    {
        if ($path === null || $path === '' || ! Storage::disk($disk)->exists($path)) {
            return null;
        }

        $raw = Storage::disk($disk)->get($path);
        if ($raw === null || $raw === '') {
            return null;
        }

        $mime = self::detectMime($disk, $path, $raw);
        if ($mime === null || ! in_array($mime, self::ALLOWED_MIMES, true)) {
            return null;
        }

        // Tente un redimensionnement / conversion JPEG via GD pour garantir
        // la compatibilité Dompdf (PNG alpha, WebP) et limiter la mémoire.
        if (function_exists('imagecreatetruecolor') && function_exists('imagejpeg')) {
            $transcoded = self::transcodeToJpeg($raw, $mime, $maxDimension);
            if ($transcoded !== null) {
                return 'data:image/jpeg;base64,'.base64_encode($transcoded);
            }
        }

        // Sans GD : JPEG et PNG sont supportés directement par Dompdf en data URI.
        if ($mime === 'image/jpeg' || $mime === 'image/png') {
            return 'data:'.$mime.';base64,'.base64_encode($raw);
        }

        // WebP sans GD n'est pas supporté nativement par Dompdf.
        return null;
    }

    /**
     * Essaie successivement plusieurs disques Laravel (utile si une ancienne photo
     * a été enregistrée sur `public` plutôt que `local`).
     *
     * @param  list<string>  $disks
     */
    public static function toDataUriFromDisks(array $disks, ?string $path, int $maxDimension = 600): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        foreach ($disks as $disk) {
            $uri = self::toDataUri($disk, $path, $maxDimension);
            if ($uri !== null) {
                return $uri;
            }
        }

        return null;
    }

    private static function detectMime(string $disk, string $path, string $raw): ?string
    {
        // En priorité : détection sur les octets réels (fiable même sous Windows).
        if (function_exists('finfo_open')) {
            $finfo = @finfo_open(FILEINFO_MIME_TYPE);
            if ($finfo !== false) {
                $detected = @finfo_buffer($finfo, $raw);
                finfo_close($finfo);
                if (is_string($detected) && in_array($detected, self::ALLOWED_MIMES, true)) {
                    return $detected;
                }
            }
        }

        $info = @getimagesizefromstring($raw);
        if (is_array($info) && isset($info['mime']) && is_string($info['mime'])) {
            return $info['mime'];
        }

        $mime = Storage::disk($disk)->mimeType($path);

        return is_string($mime) ? $mime : null;
    }

    private static function transcodeToJpeg(string $raw, string $mime, int $maxDimension): ?string
    {
        $source = @imagecreatefromstring($raw);
        if ($source === false) {
            return null;
        }

        $origWidth = imagesx($source);
        $origHeight = imagesy($source);
        if ($origWidth <= 0 || $origHeight <= 0) {
            imagedestroy($source);

            return null;
        }

        $scale = min(1.0, $maxDimension / max($origWidth, $origHeight));
        $targetWidth = max(1, (int) round($origWidth * $scale));
        $targetHeight = max(1, (int) round($origHeight * $scale));

        $canvas = imagecreatetruecolor($targetWidth, $targetHeight);
        if ($canvas === false) {
            imagedestroy($source);

            return null;
        }

        // Fond blanc pour les images avec canal alpha (PNG/WebP).
        $white = imagecolorallocate($canvas, 255, 255, 255);
        imagefilledrectangle($canvas, 0, 0, $targetWidth, $targetHeight, $white);
        imagecopyresampled($canvas, $source, 0, 0, 0, 0, $targetWidth, $targetHeight, $origWidth, $origHeight);

        ob_start();
        $ok = imagejpeg($canvas, null, 86);
        $jpeg = ob_get_clean();

        imagedestroy($source);
        imagedestroy($canvas);

        return ($ok && is_string($jpeg) && $jpeg !== '') ? $jpeg : null;
    }
}
