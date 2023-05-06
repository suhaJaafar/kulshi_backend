<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @OA\Schema(
 *   title="Category",
 *   description="Category model",
 *   
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="name", type="string"),
 *   @OA\Property(property="cover", type="string"),
 *   @OA\Property(property="status", type="integer"),
 *   @OA\Property(property="extra_field", type="string"),
 * 
 *   required={"name", "status", "cover"}
 * )
 */
class Category extends Model
{
    use HasFactory;

    protected $table = 'categories';

    public $timestamps = true; //by default timestamp false

    protected $fillable = ['name','cover','status','extra_field'];

    protected $hidden = [
        'updated_at', 'created_at',
    ];

    protected $casts = [
        'status' => 'integer',
    ];
}
