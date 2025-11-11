<?php

namespace App\Http\Controllers;

use App\Models\Message;
use Carbon\Carbon;
use Illuminate\Http\Request;
use App\Models\User;


class MessageController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Asegurarse de que el campo 'timestamp' esté en el formato correcto
        $timestamp = Carbon::parse($request->timestamp, 'UTC')
                            ->setTimezone(('Europe/Madrid'))
                            ->format('Y-m-d H:i:s');
        $message = new Message();
        $message->from = $request->from;
        $message->to = $request->to;
        $message->message = $request->message;
        $message->type = $request->type;
        $message->timestamp = $timestamp; // Fecha formateada
        $message->save();

        return response()->json(['message' => 'Mensaje guardado correctamente']);
    }

    /**
     * Display the specified resource.
     */
    public function showHistory($from, $to)
    {
        $messages = Message::where(function ($query) use ($from, $to) {
            $query->where('from', $from)->where('to', $to)
                  ->orWhere(function ($query) use ($from, $to) {
                      $query->where('from', $to)->where('to', $from);
                  });
        })
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json($messages);
    }

    public function getLatestChats($userId)
    {
        $messages = Message::where('from', $userId)
            ->orWhere('to', $userId)
            ->get();

        if ($messages->isEmpty()) {
            return response()->json([]);
        }

        $userIds = $messages->map(function ($msg) use ($userId) {
            return $msg->from == $userId ? $msg->to : $msg->from;
        })
        ->unique()
        ->values()
        ->all(); // <-- necesario para que whereIn funcione

        $users = User::whereIn('id', $userIds)->get();

        return response()->json($users);
    }



    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Message $message)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Message $message)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Message $message)
    {
        //
    }
}
