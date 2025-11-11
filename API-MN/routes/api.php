<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\userController;
use App\Http\Controllers\gameController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\CollectionController;
use App\Http\Controllers\FavouritesController;
use App\Http\Controllers\WishlistController;
use App\Http\Controllers\FollowController;
use App\Http\Controllers\GameReviewController;
use App\Http\Controllers\Auth\ForgotPasswordController;
use App\Http\Controllers\Auth\ResetPasswordController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\ImageUploadController;
use App\Http\Controllers\NewsController;
use App\Http\Controllers\RecomanacionController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\SessionController;

//==============================RUTES GAMES================================//
Route::get('/games', [gameController::class, 'showGames']);
Route::get('/games/{id}', [gameController::class, 'showGame']);
Route::delete('/games/{id}', [gameController::class, 'deleteGame']);
Route::post('/games', [gameController::class, 'insertGame']);
Route::put('/games/{id}', [gameController::class, 'updateGame']);
Route::get('/games/category/{id}', [GameController::class, 'getGamesByCategory']);


// Like and unlike news
Route::post('/news/{newsId}/like', [NewsController::class, 'likeNews']);
Route::delete('/news/{newsId}/like', [NewsController::class, 'unlikeNews']);
Route::get('/news/{newsId}/like/{userId}', [NewsController::class, 'hasLiked']);
Route::get('/news/{newsId}/likes-count', [NewsController::class, 'getLikesCount']);



//Poner imagenes en el body de una noticia
Route::post('/upload-image', [ImageUploadController::class, 'upload']);

//Poner imagen principal de una noticia
Route::post('/news/{id}/upload-image', [NewsController::class, 'uploadImage']);

//cambiar avatar de un usuario
Route::post('/users/{id}/avatar', [UserController::class, 'updateAvatar']);

//cambiar imagen de perfil de arriba
Route::put('/users/{id}/cover', [userController::class, 'updateCover']);

//==============================AUTH ROUTES================================//
Route::post('/auth/google', [UserController::class, 'handleGoogleLogin']);
Route::post('/login', [UserController::class, 'login']);

//==============================forget password================================//
Route::post('/forgot-password', [ForgotPasswordController::class, 'sendResetLinkEmail']);
Route::post('/reset-password', [ResetPasswordController::class, 'reset']);

//==============================CONTACT FORM ROUTE================================//
Route::post('/contact', [ContactController::class, 'store'])->name('contact.store');

//==============================PROTECTED ROUTES===========================//
Route::middleware('auth:sanctum')->group(function () {
    // Auth actions
    Route::post('/logout', [UserController::class, 'logout']);
    Route::get('/check-auth', [UserController::class, 'checkAuth']);

    // COLLECTION
    Route::get('profile/games/collection/{userId}', [CollectionController::class, 'index']);
    Route::post('profile/games/collection/{userId}/add/{gameId}', [CollectionController::class, 'addGameToCollection']);
    Route::delete('profile/games/collection/{userId}/remove/{gameId}', [CollectionController::class, 'removeGameFromCollection']);
    Route::get('/profile/games/game/{gameId}/users', [CollectionController::class, 'getCollectionsByGame']);

    // FAVOURITES
    Route::get('profile/games/favourites/{userId}', [FavouritesController::class, 'index']);
    Route::post('profile/games/favourites/{userId}/add/{gameId}', [FavouritesController::class, 'addGameToFavourites']);
    Route::delete('profile/games/favourites/{userId}/remove/{gameId}', [FavouritesController::class, 'removeGameFromFavourites']);

    // WISHLIST
    Route::get('profile/games/wishlist/{userId}', [WishlistController::class, 'index']);
    Route::post('profile/games/wishlist/{userId}/add/{gameId}', [WishlistController::class, 'addGameToWishlist']);
    Route::delete('profile/games/wishlist/{userId}/remove/{gameId}', [WishlistController::class, 'removeGameFromWishlist']);

    // FOLLOW
    Route::post('follow', [FollowController::class, 'follow']);
    Route::post('unfollow', [FollowController::class, 'unfollow']);
    Route::get('followers/{id}', [FollowController::class, 'getFollowers']);
    Route::get('following/{id}', [FollowController::class, 'getFollowing']);
    Route::post('isFollowing', [FollowController::class, 'isFollowing']);

    // GAME REVIEWS
    Route::get('game-reviews', [GameReviewController::class, 'index']);
    Route::get('game-reviews/game/{gameId}', [GameReviewController::class, 'reviewsByGame']);
    Route::get('game-reviews/user/{userId}', [GameReviewController::class, 'reviewsByUser']);
    Route::post('game-reviews', [GameReviewController::class, 'store']);
    Route::put('game-reviews/{id}', [GameReviewController::class, 'update']);
    Route::delete('game-reviews/{id}', [GameReviewController::class, 'delete']);

    Route::post('/recomanacions', [RecomanacionController::class, 'store']);
    Route::get('/recomanacions/seguits', [RecomanacionController::class, 'getSeguidoresYSeguidos']);
    Route::get('/recomanacions/recibidas', [RecomanacionController::class, 'recibidas']);

    //==============================RUTES NEWS================================//
    Route::get('/news', [NewsController::class, 'index']);
    Route::get('news/{id}', [NewsController::class, 'show']);
    Route::post('news', [NewsController::class, 'store']);
    Route::put('news/{id}', [NewsController::class, 'update']);
    Route::delete('news/{id}', [NewsController::class, 'destroy']);

    //==============================RUTES USERS================================//
    Route::get('/users', [userController::class, 'showUsers']);
    Route::get('/users/{id}', [userController::class, 'showUser']);
    Route::put('/users/{id}', [userController::class, 'updateUser']);
    Route::delete('/users/{id}', [userController::class, 'deleteUser']);
    Route::get('/check-admin', [UserController::class, 'checkAdminStatus']);



    Route::get('/notifications', [NotificationController::class, 'getNotifications']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'getUnreadCount']);

    Route::get('sessions', [SessionController::class, 'index']);
    Route::post('sessions', [SessionController::class, 'store']);
    Route::get('sessions/{id}', [SessionController::class, 'show']);
    Route::put('sessions/{id}', [SessionController::class, 'update']);
    Route::delete('sessions/{id}', [SessionController::class, 'destroy']);
    Route::get('/sessions/invited/{userId}', [SessionController::class, 'invitedSessions']);

    // Rutas adicionales
    Route::get('sessions/game/{gameId}', [SessionController::class, 'byGame']);
    Route::get('sessions/upcoming', [SessionController::class, 'upcoming']);
});
Route::post('/users', [userController::class, 'insertUser']);

//==============================ROUTES FOLLOW=================================//

Route::post('follow', [FollowController::class, 'follow']);
Route::post('unfollow', [FollowController::class, 'unfollow']);
Route::get('followers/{id}', [FollowController::class, 'getFollowers']);
Route::get('following/{id}', [FollowController::class, 'getFollowing']);

Route::post('isFollowing', [FollowController::class, 'isFollowing']);


//=============================================================================//

//==============================ROUTE MESSAGE=================================//
Route::post('/messages', [MessageController::class, 'store']);
Route::get('/messages/history/{from}/{to}', [MessageController::class, 'showHistory']);
Route::get('/messages/{userId}', [MessageController::class, 'getLatestChats']);

//=============================================================================//
