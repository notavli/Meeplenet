<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('gameReviews', function (Blueprint $table) {
            $table->id(); // PK autoincremental
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('game_id');
            $table->tinyInteger('rating'); // Valoración 0-10
            $table->text('review_text')->nullable(); // Reseña opcional
            $table->timestamps(); // created_at y updated_at

            // Claves foráneas
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('game_id')->references('id')->on('games')->onDelete('cascade');

            // Evita duplicados del mismo user para el mismo game
            $table->unique(['user_id', 'game_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gameReviews');
    }
};

