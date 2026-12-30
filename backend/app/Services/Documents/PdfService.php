<?php

namespace App\Services\Documents;

use Dompdf\Dompdf;
use Dompdf\Options;

// Rendu HTML vers PDF (A4, police DejaVu = accents FR).
class PdfService
{
    public function htmlVersPdf(string $html, string $orientation = 'portrait'): string
    {
        $options = new Options([
            'isRemoteEnabled' => false,
            // Scripts <script type="text/php"> : gabarits internes uniquement (pagination).
            'isPhpEnabled' => true,
            'defaultFont' => 'DejaVu Sans',
            'chroot' => [storage_path('app'), public_path()],
        ]);

        $pdf = new Dompdf($options);
        $pdf->loadHtml($html, 'UTF-8');
        $pdf->setPaper('A4', $orientation);
        $pdf->render();

        return $pdf->output();
    }
}
