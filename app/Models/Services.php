<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @OA\Schema(
 *   title="Service",
 *   description="Service model",
 *
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="uid", type="integer"),
 *   @OA\Property(property="cate_id", type="integer"),
 *   @OA\Property(property="name", type="string"),
 *   @OA\Property(property="cover", type="string"),
 *   @OA\Property(property="duration", type="double"),
 *   @OA\Property(property="price", type="integer"),
 *   @OA\Property(property="off", type="integer"),
 *   @OA\Property(property="discount", type="double"),
 *   @OA\Property(property="descriptions", type="text"),
 *   @OA\Property(property="images", type="text"),
 *   @OA\Property(property="cover", type="text"),
 *   @OA\Property(property="status", type="text"),
 *   @OA\Property(property="extra_field", type="text"),
 *
 *   required={"cate_id", "off"."status"}
 * )
 */
class Services extends Model
{
    use HasFactory;

    protected $table = 'services';

    public $timestamps = true; //by default timestamp false

    protected $fillable = ['uid','cate_id','name','cover','duration','price','off','discount','descriptions','images','status','extra_field'];

    protected $hidden = [
        'updated_at', 'created_at',
    ];

    protected $casts = [
        'uid' => 'integer',
        'cate_id' => 'integer',
        'status' => 'integer',
    ];
}
