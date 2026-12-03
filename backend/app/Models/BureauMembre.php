<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['bureau_id', 'user_id', 'poste'])]
class BureauMembre extends Model
{
    protected $table = 'bureau_membres';

    public $timestamps = false;

    /** @return BelongsTo<Bureau, $this> */
    public function bureau(): BelongsTo
    {
        return $this->belongsTo(Bureau::class, 'bureau_id');
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
