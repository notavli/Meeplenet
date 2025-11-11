<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class News extends Model
{
    use HasFactory;

    protected $table = 'news';

    protected $fillable = [
        'title', 'body', 'image', 'user_id','last_edited_by'
    ];

    // Relación con el modelo User (un usuario tiene muchas noticias)
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function lastEditedUser()
{
    return $this->belongsTo(User::class, 'last_edited_by');
}

public function likedByUsers()
{
    return $this->belongsToMany(User::class, 'news_likes')->withTimestamps();
}

}

