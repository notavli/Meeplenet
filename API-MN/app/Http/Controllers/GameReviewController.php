<?php

namespace App\Http\Controllers;

use App\Models\GameReview;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class GameReviewController extends Controller
{
    // Mostrar todas las reseñas (útil para test o admin)
    public function index()
    {
        return GameReview::with(['user', 'game'])->get();
    }

    // Mostrar reseñas de un juego específico
    public function reviewsByGame($gameId)
    {
        return GameReview::with('user')
            ->where('game_id', $gameId)
            ->get();
    }

    // Mostrar reseñas de un usuario específico
    public function reviewsByUser($userId)
    {
        return GameReview::with('game')
            ->where('user_id', $userId)
            ->get();
    }

    // Crear una reseña
    public function store(Request $request)
    {
        // Validar los datos
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
            'game_id' => 'required|exists:games,id',
            'rating' => 'required|integer|min:0|max:10',
            'review_text' => 'nullable|string|max:1000',
        ], [
            // Mensajes personalizados de error
            'user_id.required' => 'El ID del usuario es obligatorio.',
            'user_id.exists' => 'El usuario no existe.',
            'game_id.required' => 'El ID del juego es obligatorio.',
            'game_id.exists' => 'El juego no existe.',
            'rating.required' => 'La valoración es obligatoria.',
            'rating.integer' => 'La valoración debe ser un número entero.',
            'rating.min' => 'La valoración mínima es 0.',
            'rating.max' => 'La valoración máxima es 10.',
        ]);
    
        // Si la validación falla, devolver error
        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors(),
                'status' => 400
            ], 400);
        }
    
        $data = $validator->validated();
    
        // Comprobar si ya existe una reseña para este user+game
        if (GameReview::where('user_id', $data['user_id'])->where('game_id', $data['game_id'])->exists()) {
            return response()->json([
                'message' => 'Este usuario ya ha reseñado este juego.',
                'status' => 409
            ], 409);
        }
    
        // Crear la reseña
        $review = GameReview::create($data);
    
        // Respuesta exitosa
        return response()->json([
            'message' => 'Reseña creada correctamente',
            'review' => $review,
            'status' => 201
        ], 201);
    }

    public function update(Request $request, $id)
    {
        // Buscar la reseña
        $review = GameReview::find($id);
    
        if (!$review) {
            return response()->json([
                'message' => 'Reseña no encontrada',
                'status' => 404
            ], 404);
        }
    
        // Validar los datos
        $validator = Validator::make($request->all(), [
            'rating' => 'required|integer|min:0|max:10',
            'review_text' => 'nullable|string|max:1000',
        ], [
            'rating.required' => 'La valoración es obligatoria.',
            'rating.integer' => 'La valoración debe ser un número entero.',
            'rating.min' => 'La valoración mínima es 0.',
            'rating.max' => 'La valoración máxima es 10.',
        ]);
    
        // Si la validación falla, devolver error
        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors(),
                'status' => 400
            ], 400);
        }
    
        // Actualizar los datos
        $review->update($validator->validated());
    
        // Respuesta exitosa
        return response()->json([
            'message' => 'Reseña actualizada correctamente',
            'review' => $review,
            'status' => 200
        ], 200);
    }



  // Eliminar una reseña
  public function delete($id)
  {
      $review = GameReview::findOrFail($id);
      $review->delete();

      return response()->json(['message' => 'Reseña eliminada.']);
  }




}
