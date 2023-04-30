<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @OA\Schema(
 *   title="Address",
 *   description="Address model",
 *   
 *   @OA\Property(property="uid", type="integer"),
 *   @OA\Property(property="title", type="string"),
 *   @OA\Property(property="address", type="string"),
 *   @OA\Property(property="house", type="string"),
 *   @OA\Property(property="landmark", type="string"),
 *   @OA\Property(property="pincode", type="string"),
 *   @OA\Property(property="lat", type="string"),
 *   @OA\Property(property="lng", type="string"),
 *   @OA\Property(property="status", type="integer"),
 *   @OA\Property(property="extra_field", type="string"),
 *   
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
