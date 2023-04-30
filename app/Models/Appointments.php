<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @OA\Schema(
 *   title="Appointments",
 *   description="Appointments model",
 *   
 *   @OA\Property(property="uid", type="integer"),
 *   @OA\Property(property="freelancer_id", type="integer"),
 *   @OA\Property(property="salon_id", type="integer"),
 *   @OA\Property(property="specialist_id", type="integer"),
 *   @OA\Property(property="appointments_to", type="integer"),
 *   @OA\Property(property="address", type="string"),
 *   @OA\Property(property="items", type="string"),
 *   @OA\Property(property="coupon_id", type="integer"),
 *   @OA\Property(property="coupon", type="string"),
 *   @OA\Property(property="discount", type="number", format="double"),
 *   @OA\Property(property="distance_cost", type="number", format="double"),
 *   @OA\Property(property="total", type="number", format="double"),
 *   @OA\Property(property="serviceTax", type="number", format="double"),
 *   @OA\Property(property="grand_total", type="number", format="double"),
 *   @OA\Property(property="pay_method", type="integer"),
 *   @OA\Property(property="paid", type="string"),
 *   @OA\Property(property="save_date", type="date"),
 *   @OA\Property(property="slot", type="string"),
 *   @OA\Property(property="wallet_used", type="integer"),
 *   @OA\Property(property="wallet_price", type="number", format="double"),
 *   @OA\Property(property="notes", type="string"),
 *   @OA\Property(property="status", type="integer"),
 *   @OA\Property(property="extra_field", type="string"),
 *   
 *   required={"uid","freelancer_id","salon_id","specialist_id","appointments_to","address","items","coupon_id","coupon",
 *   "discount","distance_cost","total","serviceTax","grand_total","pay_method","paid","save_date","slot","wallet_used",
 *   "wallet_price","notes","status"}
 * )
 */
class Appointments extends Model
{
    use HasFactory;

    protected $table = 'appointments';

    public $timestamps = true; //by default timestamp false

    protected $fillable = ['uid','freelancer_id','salon_id','specialist_id','appointments_to','address','items','coupon_id','coupon',
    'discount','distance_cost','total','serviceTax','grand_total','pay_method','paid','save_date','slot','wallet_used',
    'wallet_price','notes','status','extra_field'];

    protected $hidden = [
        'updated_at',
    ];

    protected $casts = [
        'status' => 'integer',
    ];
}
