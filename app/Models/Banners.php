<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @OA\Schema(
 *   title="Banners",
 *   description="Banners model",
 *   
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="city_id", type="integer"),
 *   @OA\Property(property="cover", type="string"),
 *   @OA\Property(property="type", type="integer"),
 *   @OA\Property(property="value", type="string"),
 *   @OA\Property(property="title", type="string"),
 *   @OA\Property(property="from", type="date"),
 *   @OA\Property(property="to", type="date"),
 *   @OA\Property(property="status", type="integer"),
 *   @OA\Property(property="extra_field", type="string"),
 *   
 *   required={"city_id","cover","type","value","title","from","to","status"}
 * )
 */
class Banners extends Model
{
    use HasFactory;

    protected $table = 'banners';

    public $timestamps = true; //by default timestamp false

    protected $fillable = ['city_id','cover','type','value','title','from','to','status','extra_field'];

    protected $hidden = [
        'updated_at', 'created_at',
    ];
}
