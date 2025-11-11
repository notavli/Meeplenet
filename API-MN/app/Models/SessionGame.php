<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SessionGame extends Model
{
    protected $table = 'session_game';
    protected $fillable = [
        'creator_id',
        'game_id',
        'session_location',
        'session_date',
        'name'
    ];
    public function creator()
    {
        return $this->belongsTo(User::class, 'creator_id');
    }

    public function game()
    {
        return $this->belongsTo(Game::class);
    }



    public function users()
{
    return $this->belongsToMany(User::class, 'user_session_games', 'session_id', 'user_id')
        ->withPivot('game_id');
}
}
