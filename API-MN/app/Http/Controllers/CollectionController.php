<?php

namespace App\Http\Controllers;

use App\Models\Game;
use App\Models\User;

class CollectionController extends Controller
{
    public function index($userId)
    {
        $user = User::find($userId);

        if (!$user) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        $games = $user->gamesInCollection()->with('category')->get();

        if ($games->isEmpty()) {
            return response()->json(['message' => 'No hay juegos en la colección']);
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
    public function addGameToCollection($userId, $gameId)
    {
        $user = User::findOrFail($userId);

        if ($user->gamesInCollection()->where('game_id', $gameId)->exists()) {
            return response()->json(['message' => 'El juego ya está en tu colección'], 409);
        }
        $user->gamesInCollection()->attach($gameId);

        return response()->json(['message' => 'Juego agregado a la colección']);
    }

    /**
     * Eliminar un juego de la colección del usuario.
     */
    public function removeGameFromCollection($userId, $gameId)
    {
        $user = User::findOrFail($userId);

        if (!$user->gamesInCollection()->where('game_id', $gameId)->exists()) {
            return response()->json(['message' => 'El juego no existe en tu colección'], 409);
        }

        $user->gamesInCollection()->detach($gameId);

        return response()->json(['message' => 'Juego eliminado de la colección']);
    }

    /**
     * Obtener todos los usuarios que tienen un juego en su colección.
     */
    public function getCollectionsByGame($gameId)
    {
        $game = Game::findOrFail($gameId);
        return response()->json($game->users);
    }
}
