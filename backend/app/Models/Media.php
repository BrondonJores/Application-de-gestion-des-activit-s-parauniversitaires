<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['cible_type', 'cible_id', 'path', 'legende', 'ordre', 'est_public', 'uploaded_by'])]
class Media extends Model
{
    protected $table = 'medias';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'est_public' => 'boolean',
            'ordre' => 'integer',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function auteur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
