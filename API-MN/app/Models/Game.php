<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Game extends Model
{
    protected $fillable = [
        'name',
        'img',
        'min_player',
        'max_player',
        'playingtime',
        'rating',
        'category_id',
    ];

    // Relación con la tabla categories
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function usersInCollection(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'collection', 'game_id', 'user_id');
    }

    public function usersInWishlist(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'wishlist', 'game_id', 'user_id');
    }

    public function usersInFavourites(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'favourites', 'game_id', 'user_id');
    }

    // Relación con la tabla gameReviews
    public function reviews()
{
    return $this->hasMany(GameReview::class);
}
}
