<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Database\Eloquent\Model;
use App\Models\Account;
use App\Enums\RoleEnum;
use App\Enums\GenderEnum;


class User extends Authenticatable
{
    use HasFactory;

    protected $table = 'users';
    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = true;

    protected $fillable = [
        'id',
        'given_name',
        'family_name',
        'gender',
        'role',
    ];

    protected $casts = [
        'id' => 'string',
    ];

    public static function boot()
    {
        parent::boot();

        static::creating(function ($user) {
            $user->validateRole();
        });

        static::updating(function ($user) {
            $user->validateRole();
        });
    }

    /**
     * The validation rules for the role attribute.
     *
     * @var array
     */
    public static $roleRules = [
        'required',
        Rule::in([RoleEnum::USER, RoleEnum::SHOP, RoleEnum::ADMIN]),
    ];

    /**
     * The validation rules for the gender attribute.
     * 
     * @var array
     */
    public static $genderRules = [
        'required',
        Rule::in(GenderEnum::MALE, GenderEnum::FEMALE),
    ];

    public function accounts()
    {
        return $this->hasMany(Account::class, 'user_id', 'id');
    }

    public function getDisplayNameAttribute()
    {
        if (!empty($this->family_name)) {
            return $this->given_name . ' ' . $this->family_name;
        }

        return $this->given_name;
    }

    /**
     * Validate the role attribute.
     */
    public function validateRole()
    {
        $validator = validator([$this->role => ''], ['role' => static::$roleRules]);

        if ($validator->fails()) {
            throw new \InvalidArgumentException('Invalid role value.');
        }
    }

    /**
     * Validate the gender attribute.
     */
    public function validateGender()
    {
        $validator = validator([$this->gender => ''], ['gender' => static::$genderRules]);

        if ($validator->fails()) {
            throw new \InvalidArgumentException('Invalid gender value.');
        }
    }
}
