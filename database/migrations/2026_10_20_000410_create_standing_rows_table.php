<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('standing_rows', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('snapshot_id')->constrained('standing_snapshots')->restrictOnDelete();
            $table->foreignId('entry_id')->constrained('competition_entries')->restrictOnDelete();
            $table->unsignedBigInteger('rank');
            $table->decimal('points', 16, 4);
            $table->json('metrics');
            $table->json('tiebreak_values');
            $table->text('manual_reason')->nullable();
            $table->timestamps();

            $table->unique(['snapshot_id', 'entry_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('standing_rows');
    }
};
