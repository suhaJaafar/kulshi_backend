<?php

namespace App\Http\Controllers\v1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ServicesProvider;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
/**
 * @OA\ServicesProvider(
 *   url="/v1"
 * )
 */
class ServicesProviderController extends Controller
{
     /**
     * @OA\Get(
     *   path="/services_provider",
     *   summary="Get all services provider",
     *   tags={"ServicesProvider"},
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(
     *       type="array",
     *       @OA\Items(ref="#/components/schemas/ServicesProvider")
     *     )
     *   ),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */

    //  public function getAll(){
    //     $response = [];

    //     try {
    //     $data = ServicesProvider::all();
    //     if (!is_null($data)) {
    //         $response = $data;
    //     }
    //     } catch (\Exception $e) {
    //         Log::channel('database')->error('Error message: ' . $e->getMessage());
    //     }
    //     return response()->json($response, 200);
    // }
    public function getAll($user_id = null){
        $query = ServicesProvider::query();

        if (!is_null($user_id)) {
            $query->where('user_id', $user_id)->limit(1);
        }

        $data = $query->get();

        if ($data->isEmpty()) {
            $response = [
                'message' => 'resource_not_found',
            ];
            return response()->json($response, 404);
        }

        return response()->json($data, 200);}

    /**
     * @OA\Get(
     *   path="/services_provider/{id}",
     *   summary="Get services provider by id",
     *   tags={"ServicesProvider"},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of services provider that needs to be fetched",
     *     required=true,
     *   ),
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(ref="#/components/schemas/ServicesProvider")
     *   ),
     *   @OA\Response(
     *     response="404",
     *     description="Data not found."
     *   ),
     * )
     */
     public function getById($id){

        $data = ServicesProvider::where('id', $id)->get();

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
     *   path="/services_provider",
     *   summary="Create services provider",
     *   tags={"ServicesProvider"},
     *   security={{"jwt":{}}},
     *   @OA\RequestBody(
     *     description="Create services provider",
     *     required=true,
     *     @OA\JsonContent(ref="#/components/schemas/ServicesProvider")
     *   ),
     *   @OA\Response(
     *     response=201,
     *     description="Success",
     *     @OA\JsonContent(ref="#/components/schemas/ServicesProvider")
     *   ),
     *   @OA\Response(response="400",description="Validation Error"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function create(Request $request){
        $validator = Validator::make($request->all(), [
            'name' => 'required',
        ]);
    
        // Validation error
        if ($validator->fails()) {
            $response = [            'message' => 'validation_error', $validator->errors(),            'reason' => $validator->errors(),        ];
            return response()->json($response, 400);
        }
    
        $user_id = auth()->user()->id;
    
        // Check if user already has a services provider
        $existingProvider = ServicesProvider::where('user_id', $user_id)->first();
        if ($existingProvider) {
            $response = [            'message' => 'user_already_has_services_provider',        ];
            return response()->json($response, 400);
        }
    
        $data = ServicesProvider::create($request->all());
        $data->user_id = $user_id; // Set the user ID to the current user
        $isSaved = $data->save();
    
        // Internal error
        if (!$isSaved) {
            $response = [            'message' => 'internal_server_error'        ];
            return response()->json($response, 500);
        }
    
        // Success
        return response()->json($data, 201);
    }
    

    /**
     * @OA\Post(
     *   path="/services_provider/{id}",
     *   summary="Update services provider by id",
     *   tags={"ServicesProvider"},
     *   security={{"jwt":{}}},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of services provider that needs to be updated",
     *     required=true,
     *   ),
     *   @OA\RequestBody(
     *     description="Update services provider",
     *     required=true,
     *     @OA\JsonContent(ref="#/components/schemas/ServicesProvider")
     *   ),
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(ref="#/components/schemas/ServicesProvider")
     *   ),
     *   @OA\Response(response="404",description="Data not found"),
     *   @OA\Response(response="400",description="Validation Error"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function update(Request $request, $id){

        $data = ServicesProvider::find($id);

        // Data not found
        if (is_null($data)) {
            $response = [
                'message' => 'resource_not_found'
            ];
            return response()->json($response, 404);
        }
        $validator = Validator::make($request->all(), [
            'name' => 'string',
            'bio' => 'string',
            'description' => 'string',
            'urls' => 'string',
            'emails' => 'string',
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
     *   path="/services_provider/{id}",
     *   summary="Delete services provider by id",
     *   tags={"ServicesProvider"},
     *   security={{"jwt":{}}},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of services provider that needs to be deleted",
     *     required=true,
     *   ),
     *   @OA\Response(response=204,description="successful operation"),
     *   @OA\Response(response="404",description="Data not found"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function delete($id){
        $data = ServicesProvider::find($id);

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
