<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Partner extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'phone',
        'email',
        'paid_amount',
        'partnership_percentage',
        'notes',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'paid_amount' => 'decimal:2',
            'partnership_percentage' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }
}
