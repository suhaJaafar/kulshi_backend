<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @OA\Schema(
 *   title="Address",
 *   description="Address model",
 *   @OA\Property(property="uid", type="string", example="32378232323"),
 *   @OA\Property(property="title", type="string", example="My home"),
 *   @OA\Property(property="address", type="string", example="Example street 123"),
 *   @OA\Property(property="house", type="string", example="11"),
 *   @OA\Property(property="landmark", type="string", example="Central park"),
 *   @OA\Property(property="pincode", type="string", example="123456"),
 *   @OA\Property(property="lat", type="string", example="1.234567"),
 *   @OA\Property(property="lng", type="string", example="1.234567"),
 *   @OA\Property(property="status", type="string", example="1"),
 *   @OA\Property(property="extra_field", type="string", example="Extra field"),
 *   required={"title","address","house","landmark","pincode","lat","lng","status"}
 * )
 */
class Address extends Model
{
    use HasFactory;

    protected $table = 'address';

    public $timestamps = true; //by default timestamp false

    protected $fillable = ['uid','title','address','house','landmark','pincode','lat','lng','status','extra_field'];

    protected $hidden = [
        'updated_at', 'created_at',
    ];
}
