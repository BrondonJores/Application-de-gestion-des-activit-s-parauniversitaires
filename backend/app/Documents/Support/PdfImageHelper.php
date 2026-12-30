<?php

namespace App\Documents\Support;

use Illuminate\Support\Facades\Storage;

/**
 * Convertit une image stockée sur un disque Laravel en URI data: base64
 * compatible Dompdf (avec redimensionnement optionnel et conversion JPEG
 * pour éviter les écrans blancs sur PNG/WebP ou les dépassements mémoire).
 */
class PdfImageHelper
{
    private const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

    public static function toDataUri(string $disk, ?string $path, int $maxDimension = 600): ?string
    {
        if ($path === null || $path === '' || ! Storage::disk($disk)->exists($path)) {
            return null;
        }

        $mime = Storage::disk($disk)->mimeType($path);
        if (! in_array($mime, self::ALLOWED_MIMES, true)) {
            return null;
        }

        $raw = Storage::disk($disk)->get($path);
        if ($raw === null || $raw === '') {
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

        // Sans GD : JPEG fonctionne nativement dans Dompdf.
        if ($mime === 'image/jpeg') {
            return 'data:image/jpeg;base64,'.base64_encode($raw);
        }

        // PNG/WebP sans GD ne sont pas rendus de façon fiable par Dompdf.
        return null;
    }

    private static function transcodeToJpeg(string $raw, string $mime, int $maxDimension): ?string
    {
        $source = match ($mime) {
            'image/jpeg' => function_exists('imagecreatefromstring') ? @imagecreatefromstring($raw) : false,
            'image/png' => function_exists('imagecreatefrompng') ? @imagecreatefromstring($raw) : false,
            'image/webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromstring($raw) : false,
            default => false,
        };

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
