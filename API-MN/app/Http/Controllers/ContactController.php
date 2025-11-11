<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Mail\ContactFormMail;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|min:2',
            'email' => 'required|email',
            'subject' => 'required',
            'message' => 'required|min:10|max:250',
            'check' => 'accepted'
        ]);

        Mail::to('meeplenet1@gmail.com')->send(new ContactFormMail($validated));

        return response()->json(['message' => 'Formulario enviado correctamente.']);
    }
}
