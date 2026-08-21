<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('qr_codes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('workspace_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->enum('type', ['static', 'dynamic'])->default('dynamic');
            $table->enum('content_type', [
                'url', 'text', 'email', 'phone', 'wifi', 'vcard', 'sms'
            ])->default('url');
            $table->text('target_url');
            $table->string('short_code', 20)->unique();
            $table->json('style')->nullable();
            $table->string('image_path')->nullable();
            $table->unsignedBigInteger('scan_count')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('qr_codes');
    }
};