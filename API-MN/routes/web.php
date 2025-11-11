<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use Illuminate\Http\Request;

Route::get('/', function () {
    return view('welcome');
});

Route::middleware('web')->group(function () {
    Route::post('/login', [UserController::class, 'login']);
    Route::post('/logout', [UserController::class, 'logout']);
    Route::get('/check-auth', [UserController::class, 'checkAuth']);
    Route::get('/auth/google', [UserController::class, 'redirectToGoogle']);
    Route::get('/auth/google/callback', [UserController::class, 'handleGoogleCallback']);
});


Route::get('/reset-password/{token}', function ($token, Request $request) {
    $email = $request->query('email');
    
    return view('emails.reset-password', compact('token', 'email'));
})->name('password.reset');
