<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use App\Models\User;
use App\Models\Recomanacion;
use App\Models\Message;

class NotificationController extends Controller
{
    public function getNotifications(Request $request)
    {
        try {
            $user = Auth::user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no autenticado'
                ], 401);
            }

            // 1. Obtener y marcar mensajes no leídos
            $unreadMessages = $user->receivedMessages()
                ->where('read', false)
                ->get();

            if ($unreadMessages->isNotEmpty()) {
                Message::whereIn('id', $unreadMessages->pluck('id'))
                    ->update(['read' => true]);
            }

            // 2. Obtener todas las notificaciones
            $recommendations = $user->receivedRecomanacions()
            ->with(['sender:id,username', 'game:id,name']) // Cargamos ambas relaciones
            ->latest()
            ->get()
            ->map(function ($rec) {
                return [
                    'id' => $rec->id,
                    'sender' => optional($rec->sender)->only(['id', 'username']),
                    'message' => $rec->message,
                    'created_at' => $rec->created_at->toISOString(),
                    'gameName' => optional($rec->game)->name ?: 'un juego', // Aquí usamos el nombre del juego
                    'type' => 'recommendation'
                ];
            });

            $followers = $user->followers()
                ->select('users.id', 'users.username', 'follows.created_at as pivot_created_at')
                ->latest('follows.created_at')
                ->get()
                ->map(function ($follower) {
                    return [
                        'id' => $follower->id,
                        'username' => $follower->username,
                        'created_at' => $follower->pivot->created_at->toDateTimeString(),
                        'type' => 'follower'
                    ];
                });

            // 3. Obtener todos los mensajes (incluyendo los recién marcados como leídos)
            $messages = $user->receivedMessages()
                ->with(['sender:id,username'])
                ->latest()
                ->get()
                ->map(function ($message) {
                    return [
                        'id' => $message->id,
                        'sender' => optional($message->sender)->only(['id', 'username']),
                        'message' => $message->message,
                        'created_at' => $message->created_at->toDateTimeString(),
                        'type' => 'message',
                        'read' => $message->read
                    ];
                });

            return response()->json([
                'success' => true,
                'notifications' => [
                    'recommendations' => $recommendations,
                    'followers' => $followers,
                    'messages' => $messages
                ],
                'unread_count' => $unreadMessages->count() // Opcional: útil para el frontend
            ]);

        } catch (\Exception $e) {
            Log::error('Error en getNotifications: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }
    public function getUnreadCount(Request $request)
{
    $user = $request->user();
    
    if (!$user) {
        return response()->json([
            'success' => false,
            'message' => 'Usuario no autenticado'
        ], 401);
    }

    $unreadCount = Message::where('to', $user->id)
                        ->where('read', false)
                        ->count();

    return response()->json([
        'success' => true,
        'unread_count' => $unreadCount
    ]);
}
}