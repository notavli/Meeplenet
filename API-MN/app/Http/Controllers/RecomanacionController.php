<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Recomanacion;
class RecomanacionController extends Controller
{
public function store(Request $request)
{
    try {
        $validatedData = $request->validate([
            'receiver_id' => 'required|integer|exists:users,id',
            'message' => 'nullable|string|max:500',
            'game_id' => 'required|exists:games,id', // Asegúrate que existe en la tabla games
        ]);

        if ($validatedData['receiver_id'] == auth()->id()) {
            return response()->json([
                'error' => 'No puedes recomendarte a ti mismo'
            ], 422);
        }

        $recomanacio = Recomanacion::create([
            'sender_id' => auth()->id(),
            'receiver_id' => $validatedData['receiver_id'],
            'game_id' => $validatedData['game_id'], // Añade esto
            'message' => $validatedData['message'] ?? null,
        ]);

        // Carga las relaciones para la respuesta
        $recomanacio->load('sender', 'game');

        return response()->json([
            'success' => true,
            'data' => $recomanacio
        ], 201);

    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'success' => false,
            'errors' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        \Log::error('Error creating recommendation: '.$e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Error interno del servidor al crear la recomendación',
            'error_details' => env('APP_DEBUG') ? $e->getMessage() : null
        ], 500);
    }
}

    public function getSeguidoresYSeguidos(Request $request) 
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['error' => 'Usuario no autenticado'], 401);
        }

        return response()->json([
            'seguidos' => $user->following()->get(), // Usa () para ejecutar la query
            'seguidores' => $user->followers()->get()
        ]);
    }
    public function recibidas()
    {
        $userId = auth()->id();
    
        $recommendations = Recomanacion::where('receiver_id', $userId)
            ->with(['sender', 'game'])
            ->latest()
            ->get();
    
        return response()->json([
            'success' => true,
            'notifications' => [
                'recommendations' => $recommendations,
                'followers' => [], // De momento vacío, o carga con Eloquent si tienes
                'messages' => []   // Igual
            ]
        ]);
    }
}


