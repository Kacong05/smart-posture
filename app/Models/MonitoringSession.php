<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MonitoringSession extends Model
{
    protected $fillable = [
        'patient_id',
        'device_a_id',
        'device_b_id',
        'started_at',
        'ended_at',
        'duration_minutes',
        'avg_score',
        'alert_count',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'ended_at' => 'datetime',
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function deviceA()
    {
        return $this->belongsTo(Device::class, 'device_a_id');
    }

    public function deviceB()
    {
        return $this->belongsTo(Device::class, 'device_b_id');
    }

    public function readings()
    {
        return $this->hasMany(PostureReading::class, 'session_id');
    }

    public function alerts()
    {
        return $this->hasMany(Alert::class, 'session_id');
    }
}
