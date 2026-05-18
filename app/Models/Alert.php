<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Alert extends Model
{
    protected $fillable = [
        'session_id',
        'device_id',
        'type',
        'title',
        'message',
        'is_read',
        'triggered_at',
    ];

    protected $casts = [
        'is_read' => 'boolean',
        'triggered_at' => 'datetime',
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
