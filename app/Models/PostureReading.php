<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PostureReading extends Model
{
    protected $fillable = [
        'session_id',
        'device_id',
        'pitch',
        'roll',
        'yaw',
        'deviation',
        'score',
        'status',
        'timer_state',
        'recorded_at',
    ];

    protected $casts = [
        'pitch' => 'decimal:2',
        'roll' => 'decimal:2',
        'yaw' => 'decimal:2',
        'deviation' => 'decimal:2',
        'recorded_at' => 'datetime',
    ];

    public function session()
    {
        return $this->belongsTo(MonitoringSession::class, 'session_id');
    }

    public function device()
    {
        return $this->belongsTo(Device::class);
    }
}
