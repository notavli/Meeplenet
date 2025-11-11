<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserSessionGame extends Model
{
    protected $table = 'user_session_game';
    protected $fillable = ['user_id', 'session_id', 'game_id'];
    public $timestamps = false;
}
