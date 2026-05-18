<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DailySummary extends Model
{
    protected $fillable = [
        'patient_id',
        'date',
        'total_minutes',
        'good_posture_minutes',
        'bad_posture_minutes',
        'avg_score',
        'alert_count',
        'session_count',
    ];

    protected $casts = [
        'date' => 'date',
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }
}
