<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
Schema::create('recomanacions', function (Blueprint $table) {
    $table->id();
    $table->unsignedBigInteger('sender_id'); // el que recomienda
    $table->unsignedBigInteger('receiver_id'); // el que recibe
    $table->unsignedBigInteger('game_id'); 

    $table->text('message')->nullable();
    $table->timestamps();

    $table->foreign('sender_id')->references('id')->on('users')->onDelete('cascade');
    $table->foreign('receiver_id')->references('id')->on('users')->onDelete('cascade');
    $table->foreign('game_id')->references('id')->on('games')->onDelete('cascade'); 
});
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recomanacions');
    }
};
