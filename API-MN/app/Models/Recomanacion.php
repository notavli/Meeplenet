<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;


class Recomanacion extends Model
{
    use HasFactory;

    protected $fillable = [
        'sender_id',
        'receiver_id',
        'game_id',
        'message'
    ];

    protected $casts = [
        'sender_id' => 'integer',
        'receiver_id' => 'integer'
    ];

    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function receiver()
    {
        return $this->belongsTo(User::class, 'receiver_id');
    }
public function game()
{
    return $this->belongsTo(Game::class);
}

}
