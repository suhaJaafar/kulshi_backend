<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\User;
use App\Models\Address;
use App\Models\ChatRooms;
use App\Models\Services;

/**
 * @OA\Schema(
 *   title="ServicesProvider",
 *   description="Services Provider model",
 *
 *   @OA\Property(property="id", type="bigIncrements"),
 *   @OA\Property(property="name", type="string"),
 *   @OA\Property(property="bio", type="text"),
 *   @OA\Property(property="description", type="text"),
 *   @OA\Property(property="urls", type="text"),
 *   @OA\Property(property="emails", type="text"),
 *   @OA\Property(property="user_id", type="foreignId"),
 *
 *   required={"name"}
 * )
 */

class ServicesProvider extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'bio',
        'description',
        'urls',
        'emails',
        'user_id'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // public function favorites()
    // {
    //     return $this->hasMany(Favorite::class);
    // }

    public function address()
    {
        return $this->hasMany(Address::class);
    }

    // public function bundles()
    // {
    //     return $this->hasMany(Bundles::class);
    // }

    public function categories()
    {
        return $this->belongsToMany(Category::class);
    }

    // public function images()
    // {
    //     return $this->hasMany(Image::class);
    // }

    // public function orders()
    // {
    //     return $this->hasMany(Order::class);
    // }

    // public function openingHours()
    // {
    //     return $this->hasMany(OpeningHour::class);
    // }

    // public function professions()
    // {
    //     return $this->belongsToMany(Profession::class);
    // }

    public function services()
    {
        return $this->hasMany(Services::class);
    }

    // public function phoneNumbers()
    // {
    //     return $this->hasMany(PhoneNumber::class);
    // }

    public function chats()
    {
        return $this->hasMany(ChatRooms::class);
    }

    // public function shoppingCarts()
    // {
    //     return $this->hasMany(ShoppingCart::class);
    // }
}
