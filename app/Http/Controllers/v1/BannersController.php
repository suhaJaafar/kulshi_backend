<?php

namespace App\Http\Controllers\v1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Banners;
use App\Models\Category;
use App\Models\User;
use App\Models\Cities;
use App\Models\Salon;
use App\Models\ProductCategory;
use App\Models\Products;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * @OA\Banners(
 *   url="/v1"
 * )
 */
class BannersController extends Controller
{
    /**
     * @OA\Get(
     *   path="/banners",
     *   summary="Get all Banners",
     *   tags={"Banners"},
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(
     *       type="array",
     *       @OA\Items(ref="#/components/schemas/Banners")
     *     )
     *   ),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */

     public function getAll(){
        $response = [];

        try {
        $data = Banners::all();
        if (!is_null($data)) {
            $response = $data;
        }
        } catch (\Exception $e) {
            Log::channel('database')->error('Error message: ' . $e->getMessage());
        }
        return response()->json($response, 200);
    }

    /**
     * @OA\Get(
     *   path="/banners/{id}",
     *   summary="Get banners by id",
     *   tags={"Banners"},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of banners that needs to be fetched",
     *     required=true,
     *   ),
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(ref="#/components/schemas/Banners")
     *   ),
     *   @OA\Response(
     *     response="404",
     *     description="Data not found."
     *   ),
     * )
     */
    public function getById($id){

        $data = Banners::where('id', $id)->get();

        // Data not found
        if (is_null($data)) {
            $response = [
                'message' => 'resource_not_found',
            ];
            return response()->json($response, 404);
        }

         // Success
        return response()->json($data, 200);
    }

    /**
     * @OA\Put(
     *   path="/banners",
     *   summary="Create banners",
     *   tags={"Banners"},
     *   security={{"jwt":{}}},
     *   @OA\RequestBody(
     *     description="Create banner",
     *     required=true,
     *     @OA\JsonContent(ref="#/components/schemas/Banners")
     *   ),
     *   @OA\Response(
     *     response=201,
     *     description="Success",
     *     @OA\JsonContent(ref="#/components/schemas/Banners")
     *   ),
     *   @OA\Response(response="400",description="Validation Error"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function create(Request $request){
        $validator = Validator::make($request->all(), [
            'city_id' => 'required',
            'cover' => 'required',
            'type' => 'required',
            'value' => 'required',
            'from' => 'required',
            'to' => 'required',
            'status' => 'required'
        ]);

        // Validation error
        if ($validator->fails()) {
            $response = [
                'message' => 'validation_error', $validator->errors(),
                'reason' => $validator->errors(),
            ];
            return response()->json($response, 400);
        }

        // Internal error
        $data = Banners::create($request->all());
        if (is_null($data)) {
            $response = [
                'message' => 'internal_server_error'
            ];
            return response()->json($response, 500);
        }
        // Success
        return response()->json($data, 201);
    }

    /**
     * @OA\Post(
     *   path="/banners/{id}",
     *   summary="Update banner by id",
     *   tags={"Banners"},
     *   security={{"jwt":{}}},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of service that needs to be updated",
     *     required=true,
     *   ),
     *   @OA\RequestBody(
     *     description="Update banner",
     *     required=true,
     *     @OA\JsonContent(ref="#/components/schemas/Banners")
     *   ),
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(ref="#/components/schemas/Banners")
     *   ),
     *   @OA\Response(response="404",description="Data not found"),
     *   @OA\Response(response="400",description="Validation Error"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function update(Request $request, $id){

        $data = Banners::find($id);

        // Data not found
        if (is_null($data)) {
            $response = [
                'message' => 'resource_not_found'
            ];
            return response()->json($response, 404);
        }
        $validator = Validator::make($request->all(), [
            'city_id' => 'string',
            'cover' => 'string',
            'type' => 'string',
            'value' => 'string',
            'from' => 'string',
            'to' => 'string',
            'status' => 'string'
        ]);

        // Validation error
        if ($validator->fails()) {
            $response = [
                'message' => 'validation_error', $validator->errors(),
                'reason' => $validator->errors(),
            ];
            return response()->json($response, 400);
        }

        $data->fill($request->all());
        $isSaved = $data->save();
        // Success
        if ($isSaved) {
            return response()->json($data, 200);
        }

        // Internal error
        $response = [
            'message' => 'internal_server_error'
        ];
        return response()->json($response, 500);
    }

    /**
     * @OA\Delete(
     *   path="/banners/{id}",
     *   summary="Delete banner by id",
     *   tags={"Banners"},
     *   security={{"jwt":{}}},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of banner that needs to be deleted",
     *     required=true,
     *   ),
     *   @OA\Response(response=204,description="successful operation"),
     *   @OA\Response(response="404",description="Data not found"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function delete($id){
        $data = Banners::find($id);

        // Data not found
        if (!$data) {
            $response = [
                'message' => 'resource_not_found'
            ];
            return response()->json($response, 404);
        }

        $isDeleted = $data->delete();
        // Success
        if ($isDeleted) {
            return response()->json(null, 204);
        }

        // Internal error
        $response = [
            'message' => 'internal_server_error'
        ];
        return response()->json($response, 500);
    }
}
