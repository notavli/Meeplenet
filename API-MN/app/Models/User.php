<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens; // Importar el trait HasApiTokens
use App\Notifications\CustomResetPassword;


class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'username', 
        'email',
        'birthday',
        'bio', 
        'avatar',
        'imageProfile',
        'password',
        'is_admin', // Campo para definir si es admin	

    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function gamesInCollection():BelongsToMany
    {
      return $this->belongsToMany(Game::class, 'collection', 'user_id', 'game_id');
    }

    public function gamesInWishlist():BelongsToMany
    {
      return $this->belongsToMany(Game::class, 'wishlist', 'user_id', 'game_id');
    }

    public function gamesInFavourites():BelongsToMany
    {
      return $this->belongsToMany(Game::class, 'favourites', 'user_id', 'game_id');
    }


    //FUNCIONES FOLLOWS
    public function followers()
    {
        return $this->belongsToMany(User::class, 'follows', 'followed_id', 'follower_id')
                    ->withTimestamps();
    }
    
    public function following()
    {
        return $this->belongsToMany(User::class, 'follows', 'follower_id', 'followed_id')
                    ->withTimestamps();
    }

    //relación con la tabla gameReviews
    public function gameReviews()
    {
        return $this->hasMany(GameReview::class);
    }

    public function sendPasswordResetNotification($token)
    {
        $this->notify(new CustomResetPassword($token));
    }
    public function sentRecomanacions()
    {
        return $this->hasMany(Recomanacion::class, 'sender_id');
    }
    
    public function receivedRecomanacions()
    {
        return $this->hasMany(Recomanacion::class, 'receiver_id');
    }
    
 

    public function likedNews()
{
    return $this->belongsToMany(News::class, 'news_likes')->withTimestamps();
}
public function receivedMessages()
{
    return $this->hasMany(Message::class, 'to');
}

public function sentMessages()
{
    return $this->hasMany(Message::class, 'from');
}
public function sessions()
{
    return $this->belongsToMany(SessionGame::class, 'user_session_games', 'user_id', 'session_id')
                ->withPivot('game_id');
}

}
