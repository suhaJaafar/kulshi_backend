<?php

namespace App\Http\Controllers\v1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Category;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

/**
 * @OA\Server(
 *   url="/v1"
 * )
 */
class CategoryController extends Controller
{
    /**
     * @OA\Get(
     *   path="/categories",
     *   summary="Get all categories",
     *   tags={"Category"},
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(
     *       type="array",
     *       @OA\Items(ref="#/components/schemas/Category")
     *     )
     *   ),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function getAll()
    {
        $response = [];
        try {
            $data = Category::paginate(10);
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
     *   path="/categories/{id}",
     *   summary="Get category by id",
     *   tags={"Category"},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of category that needs to be fetched",
     *     required=true,
     *   ),
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(ref="#/components/schemas/Category")
     *   ),
     *   @OA\Response(
     *     response="404",
     *     description="Data not found."
     *   ),
     * )
     */
    public function getById($id)
    {
        $data = Category::where('id', $id)->first();

        // Data not found
        if (is_null($data)) {
            $response = [
                'message' => 'resource_not_found'
            ];
            return response()->json($response, 404);
        }

        // Success
        return response()->json($data, 200);
    }

    /**
     * @OA\Put(
     *   path="/categories",
     *   summary="Create category",
     *   tags={"Category"},
     *   security={{"jwt":{}}},
     *   @OA\RequestBody(
     *     description="Create category",
     *     required=true,
     *     @OA\JsonContent(ref="#/components/schemas/Category")
     *   ),
     *   @OA\Response(
     *     response=201,
     *     description="Success",
     *     @OA\JsonContent(ref="#/components/schemas/Category")
     *   ),
     *   @OA\Response(response="400",description="Validation Error"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function create(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required',
            'cover' => 'required',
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
        $data = Category::create($request->all());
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
     *   path="/categories/{id}",
     *   summary="Update category by id",
     *   tags={"Category"},
     *   security={{"jwt":{}}},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of category that needs to be updated",
     *     required=true,
     *   ),
     *   @OA\RequestBody(
     *     description="Update category",
     *     required=true,
     *     @OA\JsonContent(ref="#/components/schemas/Category")
     *   ),
     *   @OA\Response(
     *     response=200,
     *     description="successful operation",
     *     @OA\JsonContent(ref="#/components/schemas/Category")
     *   ),
     *   @OA\Response(response="404",description="Data not found"),
     *   @OA\Response(response="400",description="Validation Error"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function update(Request $request, $id)
    {
        $data = Category::find($id);
        // Data not found
        if (is_null($data)) {
            $response = [
                'message' => 'resource_not_found'
            ];
            return response()->json($response, 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'string',
            'cover' => 'string',
            'extra_field' => 'string',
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
     *   path="/categories/{id}",
     *   summary="Delete category by id",
     *   tags={"Category"},
     *   security={{"jwt":{}}},
     *   @OA\Parameter(
     *     name="id",
     *     in="path",
     *     description="id of category that needs to be deleted",
     *     required=true,
     *   ),
     *   @OA\Response(response=204,description="successful operation"),
     *   @OA\Response(response="404",description="Data not found"),
     *   @OA\Response(response="500",description="Internal server error"),
     * )
     */
    public function delete($id)
    {
        $data = Category::find($id);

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