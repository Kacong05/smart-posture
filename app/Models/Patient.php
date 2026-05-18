<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Patient extends Model
{
    protected $fillable = [
        'name',
        'email',
        'birth_date',
        'gender',
        'medical_notes',
    ];

    protected $casts = [
        'birth_date' => 'date',
    ];

    public function sessions()
    {
        return $this->hasMany(MonitoringSession::class);
    }

    public function dailySummaries()
    {
        return $this->hasMany(DailySummary::class);
    }
}
