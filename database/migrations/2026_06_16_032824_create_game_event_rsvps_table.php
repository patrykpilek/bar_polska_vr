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
        Schema::create('game_event_rsvps', function (Blueprint $table) {
            $table->id();
            $table->foreignId('game_event_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('token', 64)->unique();
            $table->string('response', 10)->default('pending');
            $table->timestamp('responded_at')->nullable();
            $table->timestamp('token_expires_at')->nullable();
            $table->timestamp('invitation_sent_at')->nullable();
            $table->timestamps();

            $table->unique(['game_event_id', 'user_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('game_event_rsvps');
    }
};
