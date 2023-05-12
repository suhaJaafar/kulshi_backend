<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Role;
use app\models\User;
class Account extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'type',
        'provider_id',
        'provider_name',
    ];

    protected $primaryKey = 'id';
    protected $hidden = [
        'provider_id',

    ];
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function role()
    {
        return $this->belongsTo(Role::class, 'type', 'name');
    }
}
