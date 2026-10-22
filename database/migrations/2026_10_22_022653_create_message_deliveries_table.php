<?php

declare(strict_types=1);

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
        Schema::create('message_deliveries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campaign_id')->constrained('message_campaigns')->restrictOnDelete();
            $table->foreignId('event_participant_id')->constrained('event_participants')->restrictOnDelete();
            $table->string('recipient');
            $table->string('idempotency_key')->unique();
            $table->string('status');
            $table->string('provider_id')->nullable();
            $table->unsignedBigInteger('attempts')->default(0);
            $table->dateTime('sent_at')->nullable();
            $table->text('error')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('message_deliveries');
    }
};
