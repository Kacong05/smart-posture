<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('posture_readings', function (Blueprint $table) {
            // Deviation = sudut penyimpangan dari baseline (dihitung di ESP)
            $table->decimal('deviation', 6, 2)->nullable()->after('roll');
            // Timer state dari ESP: MONITOR, ACCUM, TRIGGERED, RECOVER
            $table->string('timer_state', 20)->nullable()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('posture_readings', function (Blueprint $table) {
            $table->dropColumn(['deviation', 'timer_state']);
        });
    }
};
