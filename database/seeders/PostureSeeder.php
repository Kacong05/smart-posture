<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class PostureSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create devices
        $deviceA = DB::table('devices')->insertGetId([
            'device_id' => 'ESP32-A01',
            'name' => 'Upper Back Sensor',
            'type' => 'sensor_a',
            'location' => 'T4-T6',
            'is_online' => true,
            'last_seen_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $deviceB = DB::table('devices')->insertGetId([
            'device_id' => 'ESP32-B01',
            'name' => 'Lower Back Sensor',
            'type' => 'sensor_b',
            'location' => 'L2-L4',
            'is_online' => true,
            'last_seen_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 2. Create patients
        $patients = [
            [
                'name' => 'Ahmad Rizky',
                'email' => 'ahmad@example.com',
                'birth_date' => '1995-05-15',
                'gender' => 'male',
                'medical_notes' => 'Office worker, 8 hours/day sitting',
            ],
            [
                'name' => 'Siti Nurhaliza',
                'email' => 'siti@example.com',
                'birth_date' => '1998-08-20',
                'gender' => 'female',
                'medical_notes' => 'Student, frequent laptop use',
            ],
            [
                'name' => 'Budi Santoso',
                'email' => 'budi@example.com',
                'birth_date' => '1992-03-10',
                'gender' => 'male',
                'medical_notes' => 'Programmer, history of back pain',
            ],
        ];

        $patientIds = [];
        foreach ($patients as $patient) {
            $patientIds[] = DB::table('patients')->insertGetId([
                ...$patient,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 3. Create sessions for last 7 days
        foreach ($patientIds as $patientId) {
            for ($day = 6; $day >= 0; $day--) {
                $date = Carbon::now()->subDays($day);
                $sessionCount = rand(1, 3);

                for ($s = 0; $s < $sessionCount; $s++) {
                    $startedAt = $date->copy()->setHour(rand(8, 16))->setMinute(rand(0, 59));
                    $duration = rand(30, 180);
                    $endedAt = $startedAt->copy()->addMinutes($duration);
                    $avgScore = rand(65, 95);
                    $alertCount = rand(0, 8);

                    $sessionId = DB::table('monitoring_sessions')->insertGetId([
                        'patient_id' => $patientId,
                        'device_a_id' => $deviceA,
                        'device_b_id' => $deviceB,
                        'started_at' => $startedAt,
                        'ended_at' => $endedAt,
                        'duration_minutes' => $duration,
                        'avg_score' => $avgScore,
                        'alert_count' => $alertCount,
                        'created_at' => $startedAt,
                        'updated_at' => $endedAt,
                    ]);

                    // 4. Create posture readings (sample every 5 minutes)
                    $readingTime = $startedAt->copy();
                    while ($readingTime->lt($endedAt)) {
                        // Sensor A readings
                        DB::table('posture_readings')->insert([
                            'session_id' => $sessionId,
                            'device_id' => $deviceA,
                            'pitch' => rand(-20, 25) + (rand(0, 100) / 100),
                            'roll' => rand(-10, 10) + (rand(0, 100) / 100),
                            'yaw' => rand(-5, 5) + (rand(0, 100) / 100),
                            'score' => rand(60, 95),
                            'status' => ['good', 'good', 'good', 'warning', 'bad'][rand(0, 4)],
                            'recorded_at' => $readingTime,
                            'created_at' => $readingTime,
                            'updated_at' => $readingTime,
                        ]);

                        // Sensor B readings
                        DB::table('posture_readings')->insert([
                            'session_id' => $sessionId,
                            'device_id' => $deviceB,
                            'pitch' => rand(-15, 20) + (rand(0, 100) / 100),
                            'roll' => rand(-8, 8) + (rand(0, 100) / 100),
                            'yaw' => rand(-5, 5) + (rand(0, 100) / 100),
                            'score' => rand(65, 95),
                            'status' => ['good', 'good', 'good', 'warning', 'bad'][rand(0, 4)],
                            'recorded_at' => $readingTime,
                            'created_at' => $readingTime,
                            'updated_at' => $readingTime,
                        ]);

                        $readingTime->addMinutes(5);
                    }

                    // 5. Create alerts
                    for ($a = 0; $a < $alertCount; $a++) {
                        $alertTime = $startedAt->copy()->addMinutes(rand(0, $duration));
                        $deviceId = rand(0, 1) ? $deviceA : $deviceB;
                        $sensor = $deviceId === $deviceA ? 'A' : 'B';
                        
                        $alertTypes = [
                            ['warn', 'Forward Head Detected', "Sensor {$sensor} detected forward head posture. Please adjust."],
                            ['warn', 'Lumbar Slouch', "Sensor {$sensor} detected slouching. Sit upright."],
                            ['amber', 'Posture Deviation', "Sensor {$sensor} shows slight deviation from optimal posture."],
                            ['info', 'Break Reminder', 'Consider taking a short break and stretching.'],
                        ];
                        
                        $alert = $alertTypes[rand(0, count($alertTypes) - 1)];

                        DB::table('alerts')->insert([
                            'session_id' => $sessionId,
                            'device_id' => $deviceId,
                            'type' => $alert[0],
                            'title' => $alert[1],
                            'message' => $alert[2],
                            'is_read' => rand(0, 1),
                            'triggered_at' => $alertTime,
                            'created_at' => $alertTime,
                            'updated_at' => $alertTime,
                        ]);
                    }
                }

                // 6. Create daily summary
                $daySessions = DB::table('monitoring_sessions')
                    ->where('patient_id', $patientId)
                    ->whereDate('started_at', $date)
                    ->get();

                $totalMinutes = $daySessions->sum('duration_minutes');
                $avgScore = $daySessions->avg('avg_score');
                $goodMinutes = round($totalMinutes * ($avgScore / 100));
                $badMinutes = $totalMinutes - $goodMinutes;
                $totalAlerts = $daySessions->sum('alert_count');

                DB::table('daily_summaries')->insert([
                    'patient_id' => $patientId,
                    'date' => $date->toDateString(),
                    'total_minutes' => $totalMinutes,
                    'good_posture_minutes' => $goodMinutes,
                    'bad_posture_minutes' => $badMinutes,
                    'avg_score' => round($avgScore, 2),
                    'alert_count' => $totalAlerts,
                    'session_count' => $daySessions->count(),
                    'created_at' => $date,
                    'updated_at' => $date,
                ]);
            }
        }

        $this->command->info('✅ Posture monitoring data seeded successfully!');
        $this->command->info("📊 Created " . count($patientIds) . " patients with 7 days of data");
    }
}
