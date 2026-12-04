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
        Schema::create('contact_messages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 255);
            $table->string('email', 255);
            $table->string('phone', 50)->nullable();
            $table->string('department', 50)->default('info');
            $table->string('recipient_email', 255)->default('info@lovetalkpodcast.in');
            $table->string('subject', 255);
            $table->text('message');
            $table->string('status', 50)->default('new');
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();

            $table->index(['department', 'status']);
            $table->index('email');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contact_messages');
    }
};
