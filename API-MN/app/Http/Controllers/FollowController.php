<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;

class FollowController extends Controller
{
    public function follow(Request $request)
    {
        $followerId = $request->input('follower_id');
        $followedId = $request->input('followed_id');
    
        // Evitar que se siga a sí mismo
        if ($followerId == $followedId) {
            return response()->json(['message' => 'No puedes seguirte a ti mismo.'], 400);
        }
    
        $follower = User::findOrFail($followerId);
    
        // Verificar si ya lo sigue
        if ($follower->following()->where('followed_id', $followedId)->exists()) {
            return response()->json(['message' => 'Ya sigues a este usuario.'], 400);
        }
    
        $follower->following()->attach($followedId); // created_at registra la fecha
    
        return response()->json(['message' => 'Usuario seguido correctamente.']);
    }
    

    public function unfollow(Request $request)
    {
        $followerId = $request->input('follower_id');
        $followedId = $request->input('followed_id');
    
        $follower = User::findOrFail($followerId);
    
        $follower->following()->detach($followedId);
    
        return response()->json(['message' => 'Has dejado de seguir a este usuario.']);
    }
    
    public function getFollowers($id)
    {
        $user = User::findOrFail($id);
        $followers = $user->followers;
        if ($followers->isEmpty()) {
          return response()->json(['message' => 'El usuario no tiene seguidores.']);
        }
        return response()->json($user->followers);
    }

    public function getFollowing($id)
    {
        $user = User::findOrFail($id);
        $following = $user->following;
        if ($following->isEmpty()) {
          return response()->json(['message' => 'El usuario no sigue a nadie.']);
        }
        return response()->json($user->following);
    }

    public function isFollowing(Request $request)
    {
        $followerId = $request->input('follower_id');
        $followedId = $request->input('followed_id');
        
        $follower = User::findOrFail($followerId);
        
        // Verifica si el usuario ya sigue al otro
        $isFollowing = $follower->following()->where('followed_id', $followedId)->exists();
    
        return response()->json(['isFollowing' => $isFollowing]);
    }
    
}
