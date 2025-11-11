<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class FavouritesController extends Controller
{
    public function index($userId)
    {
        // Obtener el usuario con el ID proporcionado
        $user = User::find($userId);

        // Verificar si el usuario existe
        if (!$user) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        // Obtener los juegos de la colección del usuario
        $games = $user->gamesInFavourites()->with('category')->get();

        // Verificar si el usuario no tiene juegos en su colección
        if ($games->isEmpty()) {
            return response()->json(['message' => 'No hay juegos en la lista de favoritos']);
        }

        $games->each(function ($game) {
          $game->category_name = $game->category ? $game->category->name : null;
        });
        // Retornar los juegos de la colección
        return response()->json($games);
    }

        /**
     * Agregar un juego a la colección del usuario.
     */
    public function addGameToFavourites($userId, $gameId)
    {
        $user = User::findOrFail($userId);

        if ($user->gamesInFavourites()->where('game_id', $gameId)->exists()) {
            return response()->json(['message' => 'El juego ya está en tu lista de favoritos'], 409);
        }
        $user->gamesInFavourites()->attach($gameId);

        return response()->json(['message' => 'Juego agregado a la lista de favoritos']);
    }

    /**
     * Eliminar un juego de la colección del usuario.
     */
    public function removeGameFromFavourites($userId, $gameId)
    {
        $user = User::findOrFail($userId);

        if (!$user->gamesInFavourites()->where('game_id', $gameId)->exists()) {
            return response()->json(['message' => 'El juego no existe en tu lista de favoritos'], 409);
        }

        $user->gamesInFavourites()->detach($gameId);

        return response()->json(['message' => 'Juego eliminado de la lista de favoritos']);
    }
}
