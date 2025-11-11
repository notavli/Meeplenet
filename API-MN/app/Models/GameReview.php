<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GameReview extends Model
{
    use HasFactory;

    // Si usas nombre de tabla diferente a la convención de Laravel
    protected $table = 'gameReviews';

    // Permitir asignación masiva en estos campos
    protected $fillable = [
        'user_id',
        'game_id',
        'rating',
        'review_text',
    ];

    // Relaciones
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function game()
    {
        return $this->belongsTo(Game::class);
    }
}
