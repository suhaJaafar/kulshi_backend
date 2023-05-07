<?php

namespace App\Http\Controllers\v1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Services;
use App\Models\Category;
use App\Models\Cities;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * @OA\Services(
 *   url="/v1"
 * )
 */


class ServicesController extends Controller
{
    /**
     * @OA\Get(
     *   path="/services",
     *   summary="Get all Services",
     *   tags={"Service"},
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(
     *       type="array",
     *       @OA\Items(ref="#/components/schemas/Services")
     *     )
     *   ),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */

     public function getAll(){
        $response = [];

        try {
        $data = Services::all();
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
     *   path="/services/{id}",
     *   summary="Get services by id",
     *   tags={"Services"},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of service that needs to be fetched",
     *     required=true,
     *   ),
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(ref="#/components/schemas/Services")
     *   ),
     *   @OA\Response(
     *     response="404",
     *     description="Data not found."
     *   ),
     * )
     */
     public function getById($id){

        $data = Services::where('id', $id)->get();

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
     *   path="/services",
     *   summary="Create service",
     *   tags={"Services"},
     *   security={{"jwt":{}}},
     *   @OA\RequestBody(
     *     description="Create service",
     *     required=true,
     *     @OA\JsonContent(ref="#/components/schemas/Services")
     *   ),
     *   @OA\Response(
     *     response=201,
     *     description="Success",
     *     @OA\JsonContent(ref="#/components/schemas/Services")
     *   ),
     *   @OA\Response(response="400",description="Validation Error"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function create(Request $request){
        $validator = Validator::make($request->all(), [
            'uid' => 'required',
            'cate_id' => 'required',
            'off' => 'required',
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
        $data = Services::create($request->all());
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
     *   path="/services/{id}",
     *   summary="Update service by id",
     *   tags={"Service"},
     *   security={{"jwt":{}}},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of service that needs to be updated",
     *     required=true,
     *   ),
     *   @OA\RequestBody(
     *     description="Update service",
     *     required=true,
     *     @OA\JsonContent(ref="#/components/schemas/Services")
     *   ),
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(ref="#/components/schemas/Services")
     *   ),
     *   @OA\Response(response="404",description="Data not found"),
     *   @OA\Response(response="400",description="Validation Error"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function update(Request $request, $id){

        $data = Services::find($id);

        // Data not found
        if (is_null($data)) {
            $response = [
                'message' => 'resource_not_found'
            ];
            return response()->json($response, 404);
        }
        $validator = Validator::make($request->all(), [
            'name' => 'string',
            'cate_id' => 'string',
            'duration' => 'string',
            'price' => 'string',
            'off' => 'string',
            'discount' => 'string',
            'images' => 'string',
            'cover' => 'string',
            'extra_field' => 'string',
            'status' => 'string',
            'descriptions'=>'string'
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
     *   path="/services/{id}",
     *   summary="Delete service by id",
     *   tags={"Service"},
     *   security={{"jwt":{}}},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of service that needs to be deleted",
     *     required=true,
     *   ),
     *   @OA\Response(response=204,description="successful operation"),
     *   @OA\Response(response="404",description="Data not found"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function delete($id){
        $data = Services::find($id);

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
