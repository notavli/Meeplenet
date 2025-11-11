<?php

namespace App\Http\Controllers;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Auth;

class Notification extends Controller
{
    public function getNotifications(Request $request)
    {
        $user = auth()->user();
    
        if (!$user) {
            return response()->json([
                'message' => 'Usuari no autenticat.'
            ], 401);
        }
    
        // Obtenir recomanacions rebudes
        $recomanacions = $user->receivedRecomanacions()
                              ->with('sender')
                              ->latest()
                              ->get();
    
        // Obtenir seguidors
        $seguidors = $user->followers()
                          ->with('follower')
                          ->latest()
                          ->get();
    
        return response()->json([
            'recomanacions' => $recomanacions,
            'seguidors' => $seguidors
        ], 200);
    }
    
}
