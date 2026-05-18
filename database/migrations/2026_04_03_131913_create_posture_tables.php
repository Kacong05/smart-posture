<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Tabel devices (ESP32 sensors)
        Schema::create('devices', function (Blueprint $table) {
            $table->id();
            $table->string('device_id')->unique();
            $table->string('name');
            $table->enum('type', ['sensor_a', 'sensor_b'])->default('sensor_a');
            $table->string('location')->nullable(); // e.g., "T4-T6", "L2-L4"
            $table->boolean('is_online')->default(false);
            $table->timestamp('last_seen_at')->nullable();
            $table->timestamps();
        });

        // Tabel patients
        Schema::create('patients', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->date('birth_date')->nullable();
            $table->enum('gender', ['male', 'female', 'other'])->nullable();
            $table->text('medical_notes')->nullable();
            $table->timestamps();
        });

        // Tabel monitoring_sessions (monitoring sessions)
        Schema::create('monitoring_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained()->onDelete('cascade');
            $table->foreignId('device_a_id')->nullable()->constrained('devices')->onDelete('set null');
            $table->foreignId('device_b_id')->nullable()->constrained('devices')->onDelete('set null');
            $table->timestamp('started_at');
            $table->timestamp('ended_at')->nullable();
            $table->integer('duration_minutes')->nullable();
            $table->decimal('avg_score', 5, 2)->nullable();
            $table->integer('alert_count')->default(0);
            $table->timestamps();
        });

        // Tabel posture_readings (real-time sensor data)
        Schema::create('posture_readings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('monitoring_sessions')->onDelete('cascade');
            $table->foreignId('device_id')->constrained()->onDelete('cascade');
            $table->decimal('pitch', 6, 2);
            $table->decimal('roll', 6, 2);
            $table->decimal('yaw', 6, 2)->nullable();
            $table->integer('score')->nullable();
            $table->enum('status', ['good', 'warning', 'bad'])->default('good');
            $table->timestamp('recorded_at');
            $table->timestamps();
            
            $table->index(['session_id', 'recorded_at']);
        });

        // Tabel alerts
        Schema::create('alerts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('monitoring_sessions')->onDelete('cascade');
            $table->foreignId('device_id')->constrained()->onDelete('cascade');
            $table->enum('type', ['warn', 'amber', 'info'])->default('warn');
            $table->string('title');
            $table->text('message');
            $table->boolean('is_read')->default(false);
            $table->timestamp('triggered_at');
            $table->timestamps();
            
            $table->index(['session_id', 'triggered_at']);
        });

        // Tabel daily_summaries
        Schema::create('daily_summaries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained()->onDelete('cascade');
            $table->date('date');
            $table->integer('total_minutes')->default(0);
            $table->integer('good_posture_minutes')->default(0);
            $table->integer('bad_posture_minutes')->default(0);
            $table->decimal('avg_score', 5, 2)->nullable();
            $table->integer('alert_count')->default(0);
            $table->integer('session_count')->default(0);
            $table->timestamps();
            
            $table->unique(['patient_id', 'date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('daily_summaries');
        Schema::dropIfExists('alerts');
        Schema::dropIfExists('posture_readings');
        Schema::dropIfExists('monitoring_sessions');
        Schema::dropIfExists('patients');
        Schema::dropIfExists('devices');
    }
};
