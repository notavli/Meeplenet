<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Game;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class GameController extends Controller
{
    //Función para mostrar todos los juegos
    public function showGames()
    {
        $games = Game::with('category')->get();

        if ($games->isEmpty()) {
            return response()->json(['message' => 'No hay juegos disponibles'], 200);
        }

        $games->each(function ($game) {
          $game->category_name = $game->category ? $game->category->name : null;
        });
        return response()->json($games, 200);
    }


    //Función para consultar un nuevo juego -------------------------------------------

    public function showGame($id)
    {
        $game = Game::with('category')->find($id);

        if (!$game) {
            return response()->json(['message' => 'Juego no encontrado'], 404);
        }

        if ($game->category) {
            $game->category_name = $game->category->name;
        }

        return response()->json($game, 200);
    }


    //Función para insetar un nuevo juego -------------------------------------------

    public function insertGame(Request $request)
    {
        // Validar los datos
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'img' => 'nullable|max:255',
            'min_player' => 'required|integer|min:1',
            'max_player' => 'required|integer|min:1',
            'playingtime' => 'required|integer|min:1',
            'rating' => 'required|numeric|min:0|max:10',
            'category_id' => 'nullable|exists:categories,id', // Validar que category_id exista en la tabla categories
        ], ['category_id.exists' => 'La categoría seleccionada no existe en la base de datos.']);

        // Si la validación falla, se envía un mensaje de error
        if ($validator->fails()) {
            $data = [
                'message' => 'Error de validación',
                'errors' => $validator->errors(),
                'status' => 400
            ];
            return response()->json($data, 400);
        }

        // Crear el nuevo juego
        $game = Game::create([
            'name' => $request->name,
            'img' => $request->img,
            'min_player' => $request->min_player,
            'max_player' => $request->max_player,
            'playingtime' => $request->playingtime,
            'rating' => $request->rating,
            'category_id' => $request->category_id,
        ]);

        // Si no se pudo crear el juego, devolver un mensaje de error
        if (!$game) {
            return response()->json(['message' => 'Error al crear el juego'], 500);
        }

        // Si se creó el juego, devolver un mensaje de éxito
        return response()->json([
            'message' => 'Juego creado correctamente',
            'game' => $game
        ], 201);
    }


    public function updateGame($id, Request $request)
    {
        $game = Game::find($id);

        if (!$game) {
            return response()->json(['message' => 'Juego no encontrado'], 404);
        }

        // Validar solo los campos que se envían en la petición
        $validator = Validator::make($request->all(), [
            'name' => 'string|max:255',
            'img' => 'nullable|max:255',
            'min_player' => 'integer|min:1',
            'max_player' => 'integer|min:1|gte:min_player',
            'playingtime' => 'integer|min:1',
            'rating' => 'numeric|min:0|max:10',
            'category_id' => 'nullable|exists:categories,id',
        ], [
            'name.required' => 'El nombre del juego es obligatorio.',
            'name.max' => 'El nombre del juego no puede tener más de 255 caracteres.',
            'min_player.min' => 'Debe haber al menos 1 jugador mínimo.',
            'max_player.min' => 'Debe haber al menos 1 jugador máximo.',
            'playingtime.min' => 'El tiempo de juego debe ser de al menos 1 minuto.',
            'rating.min' => 'La valoración mínima es 0.',
            'rating.max' => 'La valoración máxima es 10.',
            'category_id.exists' => 'La categoría seleccionada no existe en la base de datos.'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors(),
                'status' => 400
            ], 400);
        }

        // Actualizar solo los valores que se envían en la solicitud
        if ($request->has('name')) {
            $game->name = $request->name;
        }
        if ($request->has('img')) {
            $game->img = $request->img;
        }
        if ($request->has('min_player')) {
            $game->min_player = $request->min_player;
        }
        if ($request->has('max_player')) {
            $game->max_player = $request->max_player;
        }
        if ($request->has('playingtime')) {
            $game->playingtime = $request->playingtime;
        }
        if ($request->has('rating')) {
            $game->rating = $request->rating;
        }
        if ($request->has('category_id')) {
            $game->category_id = $request->category_id;
        }

        $game->save();

        return response()->json(['message' => 'Juego actualizado correctamente'], 200);
    }




    //Función para eliminar un nuevo juego -------------------------------------------

    public function deleteGame($id)
    {
        $game = Game::find($id);

        if (!$game) {
            return response()->json(['message' => 'Juego no encontrado'], 404);
        }

        $game->delete();

        return response()->json(['message' => 'Juego eliminado correctamente'], 200);
    }

    /**
     * Undocumented function
     *
     * @param integer $id
     * @return void
     */
    public function getGamesByCategory(int $id)
    {
        $category = Category::with('games')->find($id);

        if (!$category) {
            return response()->json([
                'success' => false,
                'message' => 'Categoría no encontrada.',
            ], 404);
        }

        if ($category->games->isEmpty()) {
            return response()->json([
                'success' => true,
                'message' => 'No hay juegos en esta categoría.',
                'data' => [],
            ]);
        }

        $gamesWithCategoryName = $category->games->map(function ($game) use ($category) {
            $game->category_name = $category->name;
            return $game;
        });

        return response()->json([
            'success' => true,
            'message' => 'Juegos obtenidos correctamente.',
            'data' => $gamesWithCategoryName,
        ]);
    }
}
