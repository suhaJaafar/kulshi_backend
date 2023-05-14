<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use app\models\User;
use Illuminate\Support\Facades\Validator;
use App\Enums\ProviderEnum;

class Account extends Model
{
    use HasFactory;

    protected $table = 'accounts';
    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = true;

    protected $fillable = [
        'id',
        'user_id',
        'provider',
        'provider_id',
        'provider_token',
        'email',
        'phone',
        'picture',
        'scope',
    ];

    protected $casts = [
        'id' => 'string',
        'user_id' => 'integer',
    ];

    public static function boot()
    {
        parent::boot();

        static::creating(function ($account) {
            $account->validateUniqueProvider();
            $account->validateProvider();
        });

        static::updating(function ($account) {
            $account->validateUniqueProvider();
            $account->validateProvider();
        });
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    /**
     * The validation rules for the provider attribute.
     *
     * @var array
     */
    public static $providerRules = [
        'required',
        Rule::in([ProviderEnum::GOOGLE, ProviderEnum::FACEBOOK, ProviderEnum::PHONE]),
    ];

    protected function validateUniqueProvider()
    {
        $rules = [
            'provider' => 'required',
            'provider_id' => 'required|unique:accounts,provider_id,null,id,provider,' . $this->provider,
        ];

        $validator = Validator::make($this->attributes, $rules);

        if ($validator->fails()) {
            throw new \Exception($validator->errors()->first());
        }
    }

    /**
     * Validate the role attribute.
     */
    public function validateProvider()
    {
        $validator = validator([$this->provider => ''], ['provider' => static::$providerRules]);

        if ($validator->fails()) {
            throw new \InvalidArgumentException('Invalid provider value.');
        }
    }
}
