<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('announcements', function (Blueprint $table): void {
            $table->string('kind')->default('general');
            $table->string('status')->default('published');
            $table->foreignId('approved_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->dateTime('published_at')->nullable()->change();
        });

        Schema::table('assets', function (Blueprint $table): void {
            $table->text('path')->nullable()->change();
            $table->text('external_url')->nullable();
            $table->dateTime('published_at')->nullable();
        });

        Schema::table('report_exports', function (Blueprint $table): void {
            $table->string('format')->default('csv');
            $table->unsignedBigInteger('row_count')->nullable();
            $table->unsignedBigInteger('file_size_bytes')->nullable();
            $table->dateTime('completed_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('report_exports', function (Blueprint $table): void {
            $table->dropColumn(['format', 'row_count', 'file_size_bytes', 'completed_at']);
        });

        Schema::table('assets', function (Blueprint $table): void {
            $table->dropColumn(['external_url', 'published_at']);
            $table->text('path')->nullable(false)->change();
        });

        Schema::table('announcements', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('approved_by');
            $table->dropColumn(['kind', 'status']);
            $table->dateTime('published_at')->nullable(false)->change();
        });
    }
};
