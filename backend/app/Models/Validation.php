<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['activite_id', 'valideur_id', 'decision', 'commentaire'])]
class Validation extends Model
{
    protected $table = 'validations';

    public $timestamps = false;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date_decision' => 'datetime',
        ];
    }

    /** @return BelongsTo<Activite, $this> */
    public function activite(): BelongsTo
    {
        return $this->belongsTo(Activite::class, 'activite_id');
    }

    /** @return BelongsTo<User, $this> */
    public function valideur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'valideur_id');
    }
}
