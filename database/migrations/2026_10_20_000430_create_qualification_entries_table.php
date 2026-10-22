<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('qualification_entries', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('qualification_id')->constrained('qualifications')->restrictOnDelete();
            $table->foreignId('entry_id')->constrained('competition_entries')->restrictOnDelete();
            $table->foreignId('standing_snapshot_id')->nullable()->constrained('standing_snapshots')->restrictOnDelete();
            $table->text('reason')->nullable();
            $table->timestamps();

            $table->unique(['qualification_id', 'entry_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('qualification_entries');
    }
};
