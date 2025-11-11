<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Game;
use App\Models\User;
use App\Models\SessionGame;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class SessionController extends Controller
{
    /**
     * Display a listing of the sessions.
     */
    public function index()
    {
        try {
            $sessions = SessionGame::with([
                'creator:id,username', 
                'game:id,name'
            ])
            ->orderBy('session_date', 'desc')
            ->paginate(10);
            
            $response = [
                'success' => true,
                'data' => $sessions->items(),
                'pagination' => [
                    'current_page' => $sessions->currentPage(),
                    'per_page' => $sessions->perPage(),
                    'total' => $sessions->total(),
                    'last_page' => $sessions->lastPage()
                ]
            ];
            
            return response()->json($response);
            
        } catch (\Exception $e) {
            \Log::error('Error fetching sessions: '.$e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al cargar las sesiones',
                'error' => env('APP_DEBUG') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Store a newly created session in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'game_id' => 'required|exists:games,id',
            'session_location' => 'required|string|max:255',
            'session_date' => 'required|date|after:now',
            'name' => 'required|string|max:255',
            'invited_users' => 'required|array|min:1',
            'invited_users.*' => 'exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $session = SessionGame::create([
            'creator_id' => Auth::id(),
            'game_id' => $request->game_id,
            'session_location' => $request->session_location,
            'session_date' => $request->session_date,
            'name' => $request->name,
        ]);

        // Preparar datos para el pivot con game_id
        $invitedUsers = $request->invited_users;
        $attachData = [];
        foreach ($invitedUsers as $userId) {
            $attachData[$userId] = ['game_id' => $request->game_id];
        }

        // Asociar usuarios invitados a la sesión
        $session->users()->attach($attachData);

        return response()->json([
            'success' => true,
            'data' => $session->load(['creator', 'game', 'users'])
        ], 201);
    }

    /**
     * Display the specified session.
     */
    public function show($id)
    {
        $session = SessionGame::with(['creator', 'game', 'users'])->find($id);

        if (!$session) {
            return response()->json([
                'success' => false,
                'message' => 'Session not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $session
        ]);
    }

    /**
     * Update the specified session in storage.
     */
    public function update(Request $request, $id)
    {
        $session = SessionGame::find($id);

        if (!$session) {
            return response()->json([
                'success' => false,
                'message' => 'Session not found'
            ], 404);
        }

        if ($session->creator_id !== Auth::id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized to update this session'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'game_id' => 'sometimes|exists:games,id',
            'session_location' => 'sometimes|string|max:255',
            'session_date' => 'sometimes|date|after:now',
            'name' => 'sometimes|string|max:255',
            'invited_users' => 'sometimes|array|min:1',
            'invited_users.*' => 'exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $session->update($request->only(['game_id', 'session_location', 'session_date', 'name']));

        // Actualizar usuarios invitados si se envían
        if ($request->has('invited_users')) {
            $invitedUsers = $request->invited_users;
            $attachData = [];
            $gameId = $request->game_id ?? $session->game_id;

            foreach ($invitedUsers as $userId) {
                $attachData[$userId] = ['game_id' => $gameId];
            }

            // Sincronizar invitados: elimina los que no están y añade nuevos
            $session->users()->sync($attachData);
        }

        return response()->json([
            'success' => true,
            'data' => $session->fresh(['creator', 'game', 'users'])
        ]);
    }

    /**
     * Remove the specified session from storage.
     */
    public function destroy($id)
    {
        $session = SessionGame::find($id);

        if (!$session) {
            return response()->json([
                'success' => false,
                'message' => 'Session not found'
            ], 404);
        }

        if ($session->creator_id !== Auth::id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized to delete this session'
            ], 403);
        }

        $session->delete();

        return response()->json([
            'success' => true,
            'message' => 'Session deleted successfully'
        ]);
    }

    /**
     * Get sessions by game ID
     */
    public function byGame($gameId)
    {
        $sessions = SessionGame::where('game_id', $gameId)
                    ->with(['creator', 'game'])
                    ->orderBy('session_date', 'desc')
                    ->get();

        return response()->json([
            'success' => true,
            'data' => $sessions
        ]);
    }

    /**
     * Get upcoming sessions
     */
    public function upcoming()
    {
        $sessions = SessionGame::where('session_date', '>=', now())
                    ->with(['creator', 'game'])
                    ->orderBy('session_date', 'asc')
                    ->get();

        return response()->json([
            'success' => true,
            'data' => $sessions
        ]);
    }
public function invitedSessions($userId)
{
    $sessions = SessionGame::whereHas('users', function ($query) use ($userId) {
        $query->where('user_id', $userId);
    })->with(['game', 'creator'])->get();

    return response()->json($sessions);
}
}
